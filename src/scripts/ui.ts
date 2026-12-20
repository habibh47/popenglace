// Comportements d'interface d'Agent A : barre de commande mobile, boutons du récit, fermeture du menu.

// 1. Barre mobile : masquée quand le hero ou le composeur sont visibles (DESIGN_SPEC 2.12).
const bar = document.querySelector<HTMLElement>('[data-sticky-bar]');
const watched = [document.querySelector('[data-hero]'), document.querySelector('[data-composer]')].filter(
  (el): el is Element => !!el
);
if (bar && watched.length && 'IntersectionObserver' in window) {
  const visible = new Set<Element>();
  const io = new IntersectionObserver(
    (entries) => {
      for (const e of entries) e.isIntersecting ? visible.add(e.target) : visible.delete(e.target);
      bar.classList.toggle('is-hidden', visible.size > 0);
    },
    { threshold: 0, rootMargin: '0px 0px -64px 0px' }
  );
  watched.forEach((el) => io.observe(el));
}

// 2. Récit : boutons Précédent / Suivant (scrollBy sur la piste native).
document.querySelectorAll<HTMLElement>('[data-hscroll]').forEach((section) => {
  const track = section.querySelector<HTMLElement>('[data-hscroll-track]');
  if (!track) return;
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const step = () => {
    const panel = track.querySelector<HTMLElement>('[data-hscroll-panel]');
    const gap = parseFloat(getComputedStyle(track).columnGap || '0') || 0;
    return (panel?.offsetWidth ?? track.clientWidth * 0.8) + gap;
  };
  const prev = section.querySelector<HTMLButtonElement>('[data-hscroll-prev]');
  const next = section.querySelector<HTMLButtonElement>('[data-hscroll-next]');
  const sync = () => {
    const max = track.scrollWidth - track.clientWidth - 2;
    if (prev) prev.disabled = track.scrollLeft <= 2;
    if (next) next.disabled = track.scrollLeft >= max;
  };
  prev?.addEventListener('click', () => track.scrollBy({ left: -step(), behavior: reduced ? 'auto' : 'smooth' }));
  next?.addEventListener('click', () => track.scrollBy({ left: step(), behavior: reduced ? 'auto' : 'smooth' }));
  track.addEventListener('scroll', sync, { passive: true });
  sync();
});

// 3. Menu mobile : fermer le popover après un clic sur un lien d'ancre.
const menu = document.getElementById('menu') as (HTMLElement & { hidePopover?: () => void }) | null;
menu?.querySelectorAll('[data-menu-link]').forEach((a) =>
  a.addEventListener('click', () => {
    try { menu.hidePopover?.(); } catch { /* popover déjà fermé */ }
  })
);
