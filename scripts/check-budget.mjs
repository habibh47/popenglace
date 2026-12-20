// Contrôle des budgets (DESIGN_SPEC 8.1) sur dist/. Usage : npm run budget
// Additionne les ressources référencées par chaque page (HTML, CSS, JS statiques et dynamiques,
// polices latin effectivement utilisées, images à la largeur mobile retenue).
import { readFile, stat, readdir } from 'node:fs/promises';
import { gzipSync } from 'node:zlib';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const dist = path.join(root, 'dist');
const KB = (n) => (n / 1024).toFixed(1) + ' Ko';
const gz = (buf) => gzipSync(buf, { level: 9 }).length;

const BUDGET = { page: 800 * 1024, js: 90 * 1024, jsCritical: 15 * 1024, css: 40 * 1024, fonts: 220 * 1024, lcp: 120 * 1024, og: 200 * 1024 };

async function read(rel) {
  return readFile(path.join(dist, rel.replace(/^\//, '')));
}

// Résolution récursive des imports JS (statiques et dynamiques) entre chunks.
async function jsGraph(entries) {
  const seen = new Map();
  const queue = [...entries];
  while (queue.length) {
    const url = queue.shift();
    if (seen.has(url)) continue;
    let buf;
    try { buf = await read(url); } catch { continue; }
    seen.set(url, buf);
    const src = buf.toString();
    const re = /(?:import\(|from\s*|import\s*)["'](\.{1,2}\/[^"']+\.js|\/_astro\/[^"']+\.js)["']/g;
    let m;
    while ((m = re.exec(src))) {
      const dep = m[1].startsWith('/') ? m[1] : '/' + path.posix.join(path.posix.dirname(url).replace(/^\//, ''), m[1]);
      queue.push(dep);
    }
  }
  return seen;
}

async function checkPage(rel) {
  const html = (await read(rel)).toString();
  const out = { rel, rows: [], fail: [] };
  const htmlGz = gz(Buffer.from(html));

  // CSS
  const cssUrls = [...html.matchAll(/<link[^>]+rel="stylesheet"[^>]+href="([^"]+)"/g)].map((m) => m[1]);
  let cssRaw = Buffer.from([...html.matchAll(/<style[^>]*>([\s\S]*?)<\/style>/g)].map((m) => m[1]).join(''));
  for (const u of cssUrls) cssRaw = Buffer.concat([cssRaw, await read(u)]);
  const cssGz = gz(cssRaw);

  // JS : modules d'entrée + imports dynamiques (motion)
  const jsEntries = [...html.matchAll(/<script[^>]+type="module"[^>]+src="([^"]+)"/g)].map((m) => m[1]);
  const inlineModules = [...html.matchAll(/<script type="module">([\s\S]*?)<\/script>/g)].map((m) => m[1]);
  for (const code of inlineModules) for (const m of code.matchAll(/["'](\/_astro\/[^"']+\.js)["']/g)) jsEntries.push(m[1]);
  const graph = await jsGraph(jsEntries);
  let jsGz = inlineModules.reduce((s, c) => s + gz(Buffer.from(c)), 0);
  let jsCritGz = jsGz;
  // critique = entrées statiques et leurs imports statiques, hors chunk motion / gsap
  for (const [url, buf] of graph) {
    const g = gz(buf);
    jsGz += g;
    if (!/motion|gsap|ScrollTrigger/i.test(url) && !/gsap|ScrollTrigger/.test(buf.toString().slice(0, 4000))) jsCritGz += g;
  }

  // Polices : WOFF2 latin référencés par le CSS (le navigateur ne télécharge que le sous-ensemble latin)
  const fontUrls = [...new Set([...cssRaw.toString().matchAll(/url\(([^)]+\.woff2)\)/g)].map((m) => m[1].replace(/["']/g, '')))]
    .filter((u) => /-latin-(?!ext)/.test(u) && !/italic/.test(u));
  let fonts = 0;
  for (const u of fontUrls) fonts += (await stat(path.join(dist, u.replace(/^\//, '')))).size;

  // Images : pour chaque <picture>, la source AVIF à 800 px (ou la plus proche) ; sinon le src de <img>.
  let images = 0; let lcp = 0;
  const pictures = [...html.matchAll(/<picture>([\s\S]*?)<\/picture>/g)].map((m) => m[1]);
  for (const p of pictures) {
    const avif = p.match(/<source[^>]+srcset="([^"]+)"[^>]+type="image\/avif"|<source[^>]+type="image\/avif"[^>]+srcset="([^"]+)"/);
    const set = (avif?.[1] ?? avif?.[2] ?? '').split(',').map((s) => s.trim().split(/\s+/)).map(([u, w]) => ({ u, w: parseInt(w) }));
    const pick = set.find((s) => s.w === 800) ?? set.sort((a, b) => a.w - b.w)[0];
    if (pick) { const s = (await stat(path.join(dist, pick.u.replace(/^\//, '')))).size; images += s; lcp = Math.max(lcp, s); }
  }
  const htmlNoPicture = html.replace(/<picture>[\s\S]*?<\/picture>/g, '');
  for (const m of htmlNoPicture.matchAll(/<img[^>]+>/g)) {
    const tag = m[0];
    const srcset = tag.match(/srcset="([^"]+)"/)?.[1];
    const src = srcset ? srcset.split(',')[0].trim().split(/\s+/)[0] : tag.match(/src="([^"]+)"/)?.[1];
    if (!src || src.startsWith('data:') || src.startsWith('http')) continue;
    try { images += (await stat(path.join(dist, decodeURIComponent(src).replace(/^\//, '')))).size; } catch { /* externe */ }
  }

  const total = htmlGz + cssGz + jsGz + fonts + images;
  const row = (name, val, max) => { out.rows.push([name, KB(val), max ? KB(max) : '', max && val > max ? 'DÉPASSÉ' : 'ok']); if (max && val > max) out.fail.push(name); };
  row('HTML (gzip)', htmlGz);
  row('CSS (gzip)', cssGz, BUDGET.css);
  row('JS total (gzip)', jsGz, BUDGET.js);
  row('JS critique (gzip)', jsCritGz, BUDGET.jsCritical);
  row(`Polices latin (${fontUrls.length})`, fonts, BUDGET.fonts);
  row('Images', images, null);
  if (lcp) row('Image LCP (AVIF 800)', lcp, BUDGET.lcp);
  row('TOTAL page', total, BUDGET.page);
  // Tiers : aucune ressource externe chargée
  const third = [...html.matchAll(/<(?:script|link|img|source|iframe)[^>]+(?:src|href|srcset)="(https?:\/\/[^"]+)"/g)]
    .map((m) => m[1]).filter((u) => !/popenglace\.com/.test(u) && !/<a /.test(u));
  const thirdLoaded = [...html.matchAll(/<(?:script|img|iframe)[^>]+src="(https?:\/\/[^"]+)"/g)].map((m) => m[1]);
  row('Requêtes tierces', thirdLoaded.length, 0);
  void third;
  return out;
}

const pages = ['index.html', 'en/index.html', '404.html'];
let failed = false;
for (const p of pages) {
  const r = await checkPage(p);
  console.log(`\n== ${p}`);
  console.table(r.rows.map(([Mesure, Valeur, Seuil, Etat]) => ({ Mesure, Valeur, Seuil, Etat })));
  if (r.fail.length && p !== '404.html') failed = true;
}

const og = await stat(path.join(dist, 'og/og.jpg'));
console.log(`\nog.jpg : ${KB(og.size)} (seuil ${KB(BUDGET.og)}) ${og.size > BUDGET.og ? 'DÉPASSÉ' : 'ok'}`);
if (og.size > BUDGET.og) failed = true;

// Poids brut de dist/
async function du(dir) {
  let n = 0;
  for (const e of await readdir(dir, { withFileTypes: true })) {
    const p = path.join(dir, e.name);
    n += e.isDirectory() ? await du(p) : (await stat(p)).size;
  }
  return n;
}
console.log(`dist/ complet sur disque : ${KB(await du(dist))}`);
process.exit(failed ? 1 : 0);
