// Génère les images dérivées (DESIGN_SPEC 6.2 et 7.5). Lancé en prebuild.
// Sources : src/assets/*.png|jpg (copies de assets-src). Aucun téléchargement.
import sharp from 'sharp';
import { mkdir, writeFile, stat } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const src = (f) => path.join(root, 'src/assets', f);
const gen = (f) => path.join(root, 'src/assets/generated', f);
const pub = (f) => path.join(root, 'public', f);

const INK = { r: 0x1f, g: 0x0e, b: 0x08 };
const CREAM = { r: 0xff, g: 0xf6, b: 0xe6 };

await mkdir(path.join(root, 'src/assets/generated'), { recursive: true });
await mkdir(path.join(root, 'public/og'), { recursive: true });

const log = async (file) => {
  const s = await stat(file);
  console.log(`[images] ${path.relative(root, file)} ${(s.size / 1024).toFixed(1)} Ko`);
};

// 1. Mot-symbole : extraction du mot POPENGLACE, conversion en masque alpha.
async function wordmark() {
  const W = 430, H = 86;
  // Aplatir sur blanc (le logo a un fond transparent hors du disque), niveaux de gris, négatif.
  const mask = await sharp(src('logo_round.png'))
    .flatten({ background: '#ffffff' })
    .extract({ left: 52, top: 300, width: W, height: H })
    .greyscale()
    .negate()
    // seuil doux : tout ce qui est sous 40 devient transparent, au dessus de 200 opaque
    .linear(255 / 160, -40 * (255 / 160))
    .raw()
    .toBuffer();
  for (const [name, c] of [['wordmark-ink.png', INK], ['wordmark-cream.png', CREAM]]) {
    const out = gen(name);
    await sharp({ create: { width: W, height: H, channels: 3, background: c } })
      .joinChannel(mask, { raw: { width: W, height: H, channels: 1 } })
      .png({ compressionLevel: 9 })
      .toFile(out);
    await log(out);
  }
}

// 2. Image Open Graph 1200 x 630 avec le logo rond en haut à droite.
async function og() {
  const logo = await sharp(src('logo_round.png')).resize(170, 170).png().toBuffer();
  const out = pub('og/og.jpg');
  const base = await sharp(src('waffle.jpg'))
    .resize(1200, 630, { fit: 'cover', position: 'centre' })
    .toBuffer();
  await sharp(base)
    .composite([{ input: logo, top: 18, left: 1012 }])
    .jpeg({ quality: 82, mozjpeg: true })
    .toFile(out);
  await log(out);
}

// 3. Logo 512, apple-touch-icon 180 (fond crème), favicon.ico 32 px (PNG encapsulé).
async function icons() {
  const l512 = pub('logo-512.png');
  await sharp(src('logo_round.png')).resize(512, 512).png({ compressionLevel: 9 }).toFile(l512);
  await log(l512);

  const apple = pub('apple-touch-icon.png');
  const logo160 = await sharp(src('logo_round.png')).resize(164, 164).png().toBuffer();
  await sharp({ create: { width: 180, height: 180, channels: 4, background: { ...CREAM, alpha: 1 } } })
    .composite([{ input: logo160, top: 8, left: 8 }])
    .png({ compressionLevel: 9 })
    .toFile(apple);
  await log(apple);

  // favicon.ico : même dessin que favicon.svg (losange encre sur rond rose), PNG 32 px dans un conteneur ICO.
  const svg = Buffer.from(
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32"><circle cx="16" cy="16" r="15" fill="#FF3366" stroke="#1F0E08" stroke-width="2"/><rect x="10" y="10" width="12" height="12" fill="#1F0E08" transform="rotate(45 16 16)"/></svg>'
  );
  const png = await sharp(svg).resize(32, 32).png().toBuffer();
  const header = Buffer.alloc(6);
  header.writeUInt16LE(0, 0); header.writeUInt16LE(1, 2); header.writeUInt16LE(1, 4);
  const entry = Buffer.alloc(16);
  entry.writeUInt8(32, 0); entry.writeUInt8(32, 1); entry.writeUInt8(0, 2); entry.writeUInt8(0, 3);
  entry.writeUInt16LE(1, 4); entry.writeUInt16LE(32, 6);
  entry.writeUInt32LE(png.length, 8); entry.writeUInt32LE(22, 12);
  const ico = pub('favicon.ico');
  await writeFile(ico, Buffer.concat([header, entry, png]));
  await log(ico);
}

// 4. Cornets au trait en crème pour le motif du footer (pas de filter: invert en CSS).
async function conesCream() {
  const { data, info } = await sharp(src('cones_line.png')).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
  // alpha = opacité du trait (pixels sombres) ; couleur crème partout
  const out = Buffer.alloc(info.width * info.height * 4);
  for (let i = 0; i < info.width * info.height; i++) {
    const r = data[i * 4], g = data[i * 4 + 1], b = data[i * 4 + 2], a = data[i * 4 + 3];
    const dark = 255 - (r + g + b) / 3;
    out[i * 4] = CREAM.r; out[i * 4 + 1] = CREAM.g; out[i * 4 + 2] = CREAM.b;
    out[i * 4 + 3] = Math.round((a * Math.min(255, dark * 1.4)) / 255);
  }
  const file = gen('cones-line-cream.png');
  await sharp(out, { raw: { width: info.width, height: info.height, channels: 4 } }).png({ compressionLevel: 9 }).toFile(file);
  await log(file);
}

await Promise.all([wordmark(), og(), icons(), conesCream()]);
console.log('[images] ok');
