// Tout le motion du site (cahier 2 et 4.7) : GSAP + ScrollTrigger, chargé à l'inactivité.
// Uniquement transform et opacity. Le contenu et la commande fonctionnent sans ce module.
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

type El = HTMLElement;
const qs = <T extends Element = El>(sel: string, root: ParentNode = document) => root.querySelector<T>(sel);
const qsa = <T extends Element = El>(sel: string, root: ParentNode = document) => Array.from(root.querySelectorAll<T>(sel));
const inView = (el: Element) => el.getBoundingClientRect().top < window.innerHeight;
const RM_QUERY = '(prefers-reduced-motion: reduce)';
const isReduced = () => window.matchMedia(RM_QUERY).matches;

let started = false;
const afterIntro: (() => void)[] = [];

export function initMotion({ reduced }: { reduced: boolean }): void {
  if (started) return;
  started = true;
  const html = document.documentElement;
  // L'intro ne se joue que si le masquage anti-flash est encore actif (sinon le visiteur a déjà vu l'état final).
  const playIntro = !reduced && html.classList.contains('motion-pending');
  gsap.registerPlugin(ScrollTrigger);

  const mm = gsap.matchMedia();
  const intro = prepareIntro(playIntro);
  html.classList.remove('motion-pending');
  html.classList.add('motion-ready');

  // Comportements actifs aussi en reduced motion (sans mouvement).
  showcaseBackground();
  composerMotion();
  sheetMotion();

  mm.add('(prefers-reduced-motion: no-preference)', () => {
    intro?.play();
    breathing(intro);
    headerHide();
    heroScroll();
    strata();
    drips();
    reveals();
    parallax();
    showcaseCards();
  });
  mm.add('(min-width: 64rem) and (prefers-reduced-motion: no-preference)', () => storyScroll());
  mm.add('(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference) and (not (forced-colors: active))', () =>
    spoonCursor(),
  );

  if (document.fonts?.ready) document.fonts.ready.then(() => ScrollTrigger.refresh());
}

// ------------------------------------------------------------------ Intro (tableau 6)
function prepareIntro(play: boolean): gsap.core.Timeline | null {
  const fan = qs('.cone-fan[data-intro]');
  if (!fan) return null;
  if (!play) {
    gsap.set(fan, { opacity: 1 });
    return null;
  }
  const cones = qsa<SVGGElement>('[data-intro-cone]', fan).sort(
    (a, b) => Math.abs(Number(a.dataset.angle)) - Math.abs(Number(b.dataset.angle)),
  );
  const tl = gsap.timeline({ paused: true, defaults: { overwrite: 'auto' } });
  cones.forEach((cone, i) => {
    const angle = Number(cone.dataset.angle) || 0;
    cone.removeAttribute('transform');
    const at = Math.floor((i + 1) / 2) * 0.06; // centre d'abord, puis les paires vers l'extérieur
    tl.fromTo(
      cone,
      { rotation: 0, scale: 0.6, opacity: 0, svgOrigin: '0 40' },
      { rotation: angle, scale: 1, opacity: 1, svgOrigin: '0 40', duration: 0.9, ease: 'back.out(1.6)' },
      at,
    );
    const scoop = qs<SVGGElement>('[data-intro-scoop]', cone);
    if (scoop) tl.fromTo(scoop, { scale: 0.4, transformOrigin: '50% 50%' }, { scale: 1, duration: 0.7, ease: 'elastic.out(1, 0.5)' }, at + 0.2);
  });
  const diamond = qs<SVGRectElement>('[data-intro-diamond]', fan);
  if (diamond) {
    diamond.removeAttribute('transform');
    tl.fromTo(diamond, { scale: 0, rotation: 0, svgOrigin: '0 40' }, { scale: 1, rotation: 45, svgOrigin: '0 40', duration: 0.4, ease: 'back.out(2)' }, 0.9);
  }
  const word = qs('[data-intro-word]', fan);
  if (word) tl.fromTo(word, { y: 24, opacity: 0 }, { y: 0, opacity: 1, duration: 0.5, ease: 'expo.out' }, 0.95);
  gsap.set(fan, { opacity: 1 });
  tl.progress(0);

  // Toute première interaction termine l'intro immédiatement.
  const evts = ['pointerdown', 'keydown', 'wheel', 'touchstart'];
  let done = false;
  const finish = () => {
    if (done) return;
    done = true;
    evts.forEach((t) => removeEventListener(t, skip));
    afterIntro.splice(0).forEach((f) => f());
  };
  const skip = () => {
    tl.progress(1);
    finish();
  };
  evts.forEach((t) => addEventListener(t, skip, { passive: true }));
  tl.eventCallback('onComplete', finish);
  return tl;
}

function breathing(intro: gsap.core.Timeline | null): void {
  const hero = qs('[data-hero]');
  const scoops = qsa('[data-intro-scoop]');
  if (!hero || !scoops.length) return;
  const start = () => {
    const tw = gsap.fromTo(
      scoops,
      { scale: 1 },
      { scale: 1.03, duration: 2.4, ease: 'sine.inOut', yoyo: true, repeat: -1, stagger: 0.4, transformOrigin: '50% 50%', paused: true },
    );
    ScrollTrigger.create({ trigger: hero, start: 'top bottom', end: 'bottom top', toggleActions: 'play pause resume pause', animation: tw });
  };
  if (intro && intro.progress() < 1) afterIntro.push(start);
  else start();
}

// ------------------------------------------------------------------ Header (2.2)
function headerHide(): () => void {
  const header = qs('[data-header]');
  if (!header) return () => {};
  let hidden = false;
  const set = (hide: boolean) => {
    if (hide === hidden) return;
    hidden = hide;
    gsap.to(header, { yPercent: hide ? -100 : 0, duration: 0.32, ease: hide ? 'power2.inOut' : 'expo.out', overwrite: true });
  };
  const locked = () => header.contains(document.activeElement) || !!qs('[popover]:popover-open', header) || !!qs('#menu:popover-open');
  const st = ScrollTrigger.create({
    start: 0,
    end: 'max',
    onUpdate: (self) => {
      if (self.scroll() < 120 || locked()) return set(false);
      set(self.direction === 1);
    },
  });
  const onFocus = () => set(false);
  header.addEventListener('focusin', onFocus);
  return () => {
    st.kill();
    header.removeEventListener('focusin', onFocus);
    gsap.set(header, { clearProps: 'transform' });
  };
}

// ------------------------------------------------------------------ Hero au défilement
function heroScroll(): void {
  const hero = qs('[data-hero]');
  if (!hero) return;
  const desktop = window.matchMedia('(min-width: 64rem)').matches;
  const photo = qs('[data-hero-photo]', hero);
  const mega = qs('[data-hero-mega]', hero);
  // La rotation de repos est portée par la propriété CSS `rotate` : on la compense jusqu'à 0.
  const st = { trigger: hero, start: 'top top', end: 'bottom top', scrub: 0.6 };
  if (photo) gsap.fromTo(photo, { yPercent: 0, rotation: 0 }, { yPercent: -8, rotation: desktop ? -2 : 2, ease: 'none', scrollTrigger: st });
  if (mega) gsap.fromTo(mega, { xPercent: 0 }, { xPercent: -10, ease: 'none', scrollTrigger: { ...st } });
}

function strata(): void {
  qsa('.strata').forEach((s) => {
    qsa<SVGGElement>('[data-strata-layer]', s).forEach((layer) => {
      const n = Number(layer.dataset.strataLayer) || 1;
      gsap.fromTo(layer, { y: 0 }, { y: -8 * n, ease: 'none', scrollTrigger: { trigger: s, start: 'top bottom', end: 'bottom top', scrub: 0.8 } });
    });
  });
}

// ------------------------------------------------------------------ Coulures
function drips(): void {
  qsa('.drip-divider, .strata').forEach((box) => {
    const items = qsa<SVGGElement>('[data-drip]', box);
    const drops = qsa<SVGCircleElement>('[data-drop]', box);
    if (!items.length) return;
    if (inView(box)) {
      return;
    }
    gsap.set(items, { scaleY: 0, transformOrigin: '50% 0%' });
    ScrollTrigger.create({
      trigger: box,
      start: 'top 85%',
      once: true,
      onEnter: () => {
        items.forEach((d, i) => {
          gsap.to(d, { scaleY: 1, duration: 0.9, ease: 'power3.in', delay: ((i * 97) % 240) / 1000 });
        });
        drops.forEach((drop, i) => {
          gsap.fromTo(drop, { y: 0, opacity: 1 }, { y: 36, opacity: 0, duration: 0.6, ease: 'power3.in', delay: 0.9 + i * 0.12 });
        });
      },
    });
  });
}

// ------------------------------------------------------------------ Apparitions (tableau 15)
function reveals(): void {
  const fromFor = (el: Element) =>
    (el as El).dataset.reveal === 'pop' ? { scale: 0, rotation: -30, opacity: 0 } : { y: 32, opacity: 0 };
  const toFor = (el: Element) =>
    (el as El).dataset.reveal === 'pop'
      ? { scale: 1, rotation: 0, opacity: 1, duration: 0.4, ease: 'back.out(2)' }
      : { y: 0, opacity: 1, duration: 0.7, ease: 'expo.out' };

  qsa('[data-reveal]').forEach((el) => {
    if (el.hasAttribute('data-reveal-stagger') || el.parentElement?.hasAttribute('data-reveal-stagger')) return;
    if (inView(el)) return;
    gsap.set(el, fromFor(el));
    ScrollTrigger.create({ trigger: el, start: 'top 85%', once: true, onEnter: () => gsap.to(el, toFor(el)) });
  });

  qsa('[data-reveal-stagger]').forEach((parent) => {
    if (inView(parent)) return;
    let kids = Array.from(parent.children) as El[];
    // Étoiles : le composant Stars est un enfant unique, on anime ses étoiles.
    if (kids.length === 1 && kids[0].classList.contains('stars')) kids = Array.from(kids[0].children) as El[];
    const pop = parent.dataset.reveal === 'pop' || parent.classList.contains('stars');
    const isEvents = !!parent.closest('.events');
    const from = pop ? { scale: 0, rotation: -30, opacity: 0 } : { y: isEvents ? 40 : 32, opacity: 0 };
    const to = pop
      ? { scale: 1, rotation: 0, opacity: 1, duration: 0.4, ease: 'back.out(2)', stagger: 0.08 }
      : { y: 0, opacity: 1, duration: isEvents ? 0.56 : 0.7, ease: 'expo.out', stagger: isEvents ? 0.1 : 0.08 };
    gsap.set(kids, from);
    ScrollTrigger.create({ trigger: parent, start: isEvents ? 'top 80%' : 'top 85%', once: true, onEnter: () => gsap.to(kids, to) });
  });
}

function parallax(): void {
  qsa('[data-parallax]').forEach((el) => {
    if (el.closest('[data-hscroll-track]')) return; // géré par le récit horizontal
    const v = Number(el.dataset.parallax) || 0.1;
    const isWax = el.classList.contains('wax-layer');
    const target = isWax ? qs('.wax-layer__fill', el) ?? el : el;
    const dist = isWax ? 40 : v * 100;
    const trigger = isWax ? el.parentElement ?? el : el;
    gsap.fromTo(target, { y: 0 }, { y: -dist, ease: 'none', scrollTrigger: { trigger, start: 'top bottom', end: 'bottom top', scrub: 0.6 } });
  });
}

// ------------------------------------------------------------------ Récit horizontal (tableau 10)
function storyScroll(): () => void {
  const section = qs('[data-hscroll]');
  const track = section && qs('[data-hscroll-track]', section);
  if (!section || !track) return () => {};
  section.classList.add('is-pinned');
  track.scrollLeft = 0;
  const dist = () => Math.max(0, track.scrollWidth - window.innerWidth);
  const tween = gsap.to(track, {
    x: () => -dist(),
    ease: 'none',
    scrollTrigger: {
      trigger: section,
      pin: true,
      start: 'top top',
      end: () => '+=' + dist(),
      scrub: 1,
      invalidateOnRefresh: true,
    },
  });
  qsa('[data-parallax]', track).forEach((el) => {
    const v = Number(el.dataset.parallax) || 0.15;
    gsap.fromTo(el, { x: 0 }, {
      x: -(v * 200),
      ease: 'none',
      scrollTrigger: { trigger: el, containerAnimation: tween, start: 'left right', end: 'right left', scrub: true },
    });
  });
  qsa('[data-hscroll-panel]', track).forEach((panel) => {
    gsap.fromTo(
      panel,
      { rotation: 4, y: 30, opacity: 0.4 },
      {
        rotation: 0,
        y: 0,
        opacity: 1,
        duration: 0.56,
        ease: 'expo.out',
        scrollTrigger: { trigger: panel, containerAnimation: tween, start: 'left 85%', toggleActions: 'play none none none' },
      },
    );
  });
  ScrollTrigger.refresh();
  return () => {
    section.classList.remove('is-pinned');
    gsap.set(track, { clearProps: 'transform' });
  };
}

// ------------------------------------------------------------------ Vitrine (tableau 8)
function showcaseBackground(): void {
  const section = qs('[data-flavor-showcase]');
  if (!section) return;
  const layers = qsa('.flavor-bg__layer', section);
  if (layers.length < 2) return;
  let active = 0;
  let current: string | null = null;
  const paint = (id: string | null) => {
    if (id === current) return;
    current = id;
    const next = layers[1 - active];
    const prev = layers[active];
    next.style.setProperty('--layer-color', id ? `var(--flavor-${id}-tint)` : 'var(--pg-cream)');
    const d = isReduced() ? 0 : 0.56;
    gsap.to(next, { opacity: 1, duration: d, ease: 'power2.inOut', overwrite: true });
    gsap.to(prev, { opacity: 0, duration: d, ease: 'power2.inOut', overwrite: true });
    active = 1 - active;
  };
  section.addEventListener('pg:flavor-focus', (e) => paint((e as CustomEvent<{ id: string | null }>).detail?.id ?? null));
  ScrollTrigger.create({ trigger: section, start: 'top bottom', end: 'bottom top', onLeave: () => paint(null), onLeaveBack: () => paint(null) });
}

function showcaseCards(): () => void {
  const section = qs('[data-flavor-showcase]');
  if (!section) return () => {};
  const cards = qsa('.flavor-card', section);
  const hidden = cards.filter((c) => !inView(c));
  gsap.set(hidden, { y: 40, opacity: 0, rotation: -3 });
  ScrollTrigger.batch(hidden, {
    start: 'top 80%',
    once: true,
    onEnter: (batch) => gsap.to(batch, { y: 0, opacity: 1, rotation: 0, duration: 0.56, ease: 'expo.out', stagger: 0.06, overwrite: 'auto' }),
  });

  const hover = window.matchMedia('(hover: hover) and (pointer: fine)');
  const offs: (() => void)[] = [];
  cards.forEach((card) => {
    const scoop = qs<SVGGElement>('[data-tub-scoop]', card);
    const up = () => {
      if (!hover.matches) return;
      gsap.to(card, { y: -6, duration: 0.32, ease: 'back.out(1.7)', overwrite: 'auto' });
      if (scoop) gsap.fromTo(scoop, { y: 12, scale: 0.6, opacity: 1, transformOrigin: '50% 100%' }, { y: -18, scale: 1, opacity: 1, duration: 0.32, ease: 'back.out(1.7)', overwrite: true });
    };
    const down = () => {
      gsap.to(card, { y: 0, duration: 0.32, ease: 'expo.out', overwrite: 'auto' });
      if (scoop) gsap.to(scoop, { y: 12, scale: 0.6, opacity: 0, duration: 0.2, ease: 'power2.in', overwrite: true });
    };
    const press = () => gsap.to(card, { scale: 0.96, duration: 0.12, ease: 'power2.out', overwrite: 'auto' });
    const release = () => gsap.to(card, { scale: 1, duration: 0.32, ease: 'back.out(2.6)', overwrite: 'auto' });
    const focus = () => card.matches(':focus-visible') && up();
    const handlers: [string, EventListener][] = [
      ['pointerenter', up], ['pointerleave', down], ['focus', focus], ['blur', down],
      ['pointerdown', press], ['pointerup', release], ['pointercancel', release], ['pointerleave', release],
    ];
    handlers.forEach(([t, h]) => card.addEventListener(t, h));
    offs.push(() => handlers.forEach(([t, h]) => card.removeEventListener(t, h)));
  });
  return () => offs.forEach((f) => f());
}

function sheetMotion(): void {
  const desktop = window.matchMedia('(min-width: 64rem)');
  qsa('[data-flavor-sheet]').forEach((sheet) => {
    sheet.addEventListener('toggle', (e) => {
      if ((e as ToggleEvent).newState !== 'open' || isReduced()) return;
      const art = qs('[data-sheet-art] .scoop', sheet);
      const content = qs('[data-sheet-content]', sheet);
      if (desktop.matches) {
        gsap.fromTo(sheet, { scale: 0.94, opacity: 0 }, { scale: 1, opacity: 1, duration: 0.32, ease: 'back.out(1.7)', clearProps: 'transform,opacity' });
      } else {
        gsap.fromTo(sheet, { yPercent: 100 }, { yPercent: 0, duration: 0.45, ease: 'expo.out', clearProps: 'transform' });
        if (content) gsap.fromTo(content.children, { opacity: 0, y: 16 }, { opacity: 1, y: 0, duration: 0.45, ease: 'expo.out', stagger: 0.06, delay: 0.08, clearProps: 'transform,opacity' });
      }
      if (art) gsap.fromTo(art, { scale: 0, y: 40, rotation: -12, transformOrigin: '50% 90%' }, { scale: 1, y: 0, rotation: 0, duration: 0.7, ease: 'back.out(1.7)' });
    });
  });
}

// ------------------------------------------------------------------ Composeur (tableau 17)
function composerMotion(): void {
  const root = qs('[data-composer]');
  if (!root) return;
  const preview = qs('[data-pot-preview]', root);
  const art = preview && qs('.pot-preview__art', preview);
  const pot = preview && qs<SVGSVGElement>('.pot', preview);
  const counter = qs('[data-counter]', root);
  const slots = [0, 1, 2].map((i) => preview?.querySelector<SVGGElement>(`[data-slot="${i}"]`) ?? null);
  const on = (name: string, fn: (d: any) => void) => root.addEventListener(name, (e) => fn((e as CustomEvent).detail ?? {}));

  const bounceCounter = () => {
    if (!counter || isReduced()) return;
    gsap.fromTo(counter, { scale: 1, rotation: 0 }, {
      keyframes: [{ scale: 1.35, rotation: -6, duration: 0.15 }, { scale: 1, rotation: 0, duration: 0.45, ease: 'elastic.out(1, 0.45)' }],
      overwrite: true,
    });
  };

  on('pg:scoop-added', ({ slot, el }) => {
    bounceCounter();
    if (!el || isReduced()) return;
    gsap.set(el, { transformOrigin: '50% 100%', opacity: 1 });
    const tl = gsap.timeline();
    tl.fromTo(el, { y: -140, scaleX: 0.9, scaleY: 1.1 }, { y: 0, scaleX: 1, scaleY: 1, duration: 0.52, ease: 'power2.in' })
      .to(el, { scaleY: 0.82, scaleX: 1.14, duration: 0.1, ease: 'power2.out' })
      .to(el, { scaleY: 1, scaleX: 1, duration: 0.38, ease: 'back.out(2.6)' });
    const below = slots.slice(0, slot).filter(Boolean) as SVGGElement[];
    if (below.length) tl.fromTo(below, { y: 0 }, { keyframes: [{ y: 4, duration: 0.1 }, { y: 0, duration: 0.2, ease: 'back.out(2.6)' }] }, 0.42);
  });

  on('pg:scoop-removed', ({ slot, el, resolve }) => {
    bounceCounter();
    if (!el || isReduced()) return resolve?.();
    gsap.to(el, {
      scale: 0, rotation: 25, opacity: 0, transformOrigin: '50% 90%', duration: 0.3, ease: 'back.in(1.7)', overwrite: true,
      onComplete: () => {
        gsap.set(el, { clearProps: 'transform,opacity' });
        resolve?.();
        requestAnimationFrame(() => {
          const shifted = slots.slice(slot).filter((s) => s && !s.hasAttribute('hidden')) as SVGGElement[];
          if (shifted.length) gsap.fromTo(shifted, { y: -40 }, { y: 0, duration: 0.4, ease: 'back.out(1.7)' });
        });
      },
    });
  });

  on('pg:topping-changed', ({ el, checked }) => {
    if (!el || !checked || isReduced()) return;
    gsap.fromTo(el, { opacity: 0, scaleY: 0, transformOrigin: '50% 0%' }, { opacity: 1, scaleY: 1, duration: 0.45, ease: 'power3.in' });
    const grains = qsa('[data-grain]', el);
    if (grains.length) gsap.fromTo(grains, { y: -30 }, { y: 0, duration: 0.45, ease: 'back.out(2)', stagger: 0.03 });
  });

  const scaleFor: Record<string, number> = { cornet: 0.92, pot: 1 };
  on('pg:format-changed', ({ format, silent }) => {
    if (!pot) return;
    const s = scaleFor[format] ?? 1;
    if (silent || isReduced()) gsap.set(pot, { scale: s, transformOrigin: '50% 100%' });
    else {
      gsap.to(pot, { scale: s, transformOrigin: '50% 100%', duration: 0.45, ease: 'back.out(1.7)', overwrite: 'auto' });
      bounceCounter();
    }
  });

  on('pg:pot-full', () => {
    if (!art || isReduced()) return;
    gsap.fromTo(art, { rotation: 0 }, { keyframes: { rotation: [0, -6, 6, -3, 0] }, duration: 0.4, ease: 'power1.inOut', overwrite: true });
  });

  on('pg:pot-saved', () => {
    bounceCounter();
    if (isReduced()) return;
    if (art) gsap.fromTo(art, { scale: 0.6, opacity: 0.4 }, { scale: 1, opacity: 1, duration: 0.5, ease: 'back.out(1.7)', clearProps: 'opacity' });
    qsa('[data-pot-list]', root).forEach((list) => {
      const last = list.lastElementChild;
      if (last) gsap.fromTo(last, { y: 20, opacity: 0 }, { y: 0, opacity: 1, duration: 0.5, ease: 'expo.out' });
    });
  });

  on('pg:invalid', ({ field }) => {
    if (!field || isReduced()) return;
    const target = (field as El).closest('.chip, .field, .chips') ?? field;
    gsap.fromTo(target, { x: 0 }, { keyframes: { x: [0, -8, 8, -4, 0] }, duration: 0.3, ease: 'power1.inOut', clearProps: 'transform' });
  });

  on('pg:order-sent', ({ flavors }) => {
    if (isReduced()) return;
    const btn = qs('[data-send]', root);
    if (!btn) return;
    gsap.fromTo(btn, { scale: 1 }, { keyframes: [{ scale: 0.94, duration: 0.12 }, { scale: 1, duration: 0.3, ease: 'back.out(2.6)' }] });
    const r = btn.getBoundingClientRect();
    const list: string[] = flavors?.length ? flavors : ['bissap'];
    for (let i = 0; i < 6; i++) {
      const c = document.createElement('span');
      c.className = 'scoop-confetti';
      c.setAttribute('aria-hidden', 'true');
      c.style.cssText = `position:fixed;left:${r.left + r.width / 2 - 8}px;top:${r.top + r.height / 2 - 8}px;width:16px;height:16px;border:2px solid var(--pg-ink);border-radius:var(--r-scoop);background:var(--flavor-${list[i % list.length]});pointer-events:none;z-index:var(--z-cursor);`;
      document.body.append(c);
      const a = (-150 + i * 24) * (Math.PI / 180);
      gsap.to(c, {
        x: Math.cos(a) * 110,
        y: Math.sin(a) * 110,
        rotation: 180 + i * 40,
        opacity: 0,
        duration: 0.7,
        ease: 'expo.out',
        onComplete: () => c.remove(),
      });
    }
  });

  // Puce touchée : appui puis boule fantôme qui vole vers le pot.
  root.addEventListener('pointerdown', (e) => {
    const chip = (e.target as Element).closest<El>('.flavor-chip');
    if (!chip || isReduced()) return;
    gsap.fromTo(chip, { scale: 1 }, { keyframes: [{ scale: 0.92, duration: 0.12, ease: 'power2.out' }, { scale: 1, duration: 0.2 }], overwrite: true });
    if (root.hasAttribute('data-full') || !art) return;
    const dot = qs('.chip__dot', chip);
    if (!dot) return;
    const from = dot.getBoundingClientRect();
    const to = art.getBoundingClientRect();
    if (to.bottom < 0 || to.top > window.innerHeight) return;
    const ghost = document.createElement('span');
    ghost.setAttribute('aria-hidden', 'true');
    ghost.style.cssText = `position:fixed;left:${from.left}px;top:${from.top}px;width:24px;height:24px;border:2px solid var(--pg-ink);border-radius:var(--r-scoop);background:var(--flavor-${chip.dataset.flavor});pointer-events:none;z-index:var(--z-cursor);`;
    document.body.append(ghost);
    gsap.to(ghost, {
      x: to.left + to.width / 2 - from.left - 12,
      y: to.top + to.height / 3 - from.top - 12,
      scale: 0.5,
      opacity: 0,
      duration: 0.5,
      ease: 'power2.in',
      onComplete: () => ghost.remove(),
    });
  });
}

// ------------------------------------------------------------------ Curseur cuillère (2.14)
const SPOON_SVG =
  '<svg viewBox="0 0 48 48" width="40" height="40" focusable="false">' +
  '<path d="M19 19 L42 42" stroke="#1F0E08" stroke-width="7" stroke-linecap="round"/>' +
  '<path d="M19 19 L42 42" stroke="#D9B27C" stroke-width="5" stroke-linecap="round"/>' +
  '<ellipse cx="13" cy="13" rx="10" ry="7.5" transform="rotate(45 13 13)" fill="#D9B27C" stroke="#1F0E08" stroke-width="2"/>' +
  '<circle data-spoon-scoop cx="12" cy="12" r="7" stroke="#1F0E08" stroke-width="2"/>' +
  '</svg>';

function spoonCursor(): () => void {
  const html = document.documentElement;
  const el = document.createElement('div');
  el.className = 'spoon-cursor';
  el.setAttribute('aria-hidden', 'true');
  el.innerHTML = SPOON_SVG;
  document.body.append(el);
  const svg = el.querySelector('svg')!;
  const ball = el.querySelector<SVGCircleElement>('[data-spoon-scoop]')!;
  html.classList.add('has-spoon');
  gsap.set(ball, { scale: 0, transformOrigin: '50% 50%' });
  const xTo = gsap.quickTo(el, 'x', { duration: 0.25, ease: 'power3' });
  const yTo = gsap.quickTo(el, 'y', { duration: 0.25, ease: 'power3' });
  let shown = false;
  let over: Element | null = null;

  const move = (e: PointerEvent) => {
    if (e.pointerType !== 'mouse') return;
    if (!shown) {
      gsap.set(el, { x: e.clientX, y: e.clientY });
      gsap.to(el, { opacity: 1, duration: 0.2 });
      shown = true;
    }
    xTo(e.clientX);
    yTo(e.clientY);
  };
  const overFn = (e: PointerEvent) => {
    const target = (e.target as Element).closest('[data-cursor="scoop"]');
    if (target === over) return;
    over = target;
    if (target) {
      const id = (target as El).dataset.flavor || target.closest<El>('[data-flavor]')?.dataset.flavor;
      el.style.setProperty('--cursor-flavor', id ? `var(--flavor-${id})` : 'var(--pg-rose)');
      gsap.fromTo(svg, { rotation: -35 }, { scale: 1.35, rotation: -15, duration: 0.32, ease: 'back.out(1.7)', transformOrigin: '6px 6px', overwrite: 'auto' });
      gsap.to(ball, { scale: 1, duration: 0.32, ease: 'back.out(1.7)', overwrite: true });
    } else {
      gsap.to(svg, { scale: 1, rotation: 0, duration: 0.32, ease: 'back.out(1.7)', transformOrigin: '6px 6px', overwrite: 'auto' });
      gsap.to(ball, { scale: 0, duration: 0.2, overwrite: true });
    }
  };
  const down = () => gsap.to(svg, { rotation: '+=12', duration: 0.12, overwrite: 'auto' });
  const up = () => gsap.to(svg, { rotation: over ? -15 : 0, duration: 0.2, overwrite: 'auto' });
  const leave = (e: MouseEvent) => {
    if (!e.relatedTarget) {
      gsap.to(el, { opacity: 0, duration: 0.2 });
      shown = false;
    }
  };
  addEventListener('pointermove', move, { passive: true });
  addEventListener('pointerover', overFn, { passive: true });
  addEventListener('pointerdown', down, { passive: true });
  addEventListener('pointerup', up, { passive: true });
  document.addEventListener('mouseout', leave);
  return () => {
    removeEventListener('pointermove', move);
    removeEventListener('pointerover', overFn);
    removeEventListener('pointerdown', down);
    removeEventListener('pointerup', up);
    document.removeEventListener('mouseout', leave);
    html.classList.remove('has-spoon');
    el.remove();
  };
}
