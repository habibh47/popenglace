// Comportements fonctionnels de la vitrine (indépendants de GSAP) :
// focus de la fiche, ajout au pot (pg:add-flavor), signal de couleur de fond (pg:flavor-focus).

function init(): void {
  const showcase = document.querySelector<HTMLElement>('[data-flavor-showcase]');
  if (!showcase) return;
  const hoverMq = window.matchMedia('(hover: hover) and (pointer: fine)');
  const reduced = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const focusFlavor = (id: string | null) =>
    showcase.dispatchEvent(new CustomEvent('pg:flavor-focus', { bubbles: true, detail: { id } }));

  let openId: string | null = null;

  showcase.querySelectorAll<HTMLElement>('[data-flavor-sheet]').forEach((sheet) => {
    sheet.addEventListener('toggle', (e) => {
      const state = (e as ToggleEvent).newState;
      const id = sheet.dataset.flavorSheet ?? null;
      if (state === 'open') {
        openId = id;
        focusFlavor(id);
        sheet.querySelector<HTMLElement>('h3')?.focus({ preventScroll: true });
      } else if (openId === id) {
        openId = null;
        focusFlavor(null);
      }
    });
  });

  const cards = showcase.querySelectorAll<HTMLElement>('.flavor-card');
  cards.forEach((card) => {
    const id = card.dataset.flavor ?? null;
    card.addEventListener('pointerenter', () => {
      if (hoverMq.matches && !openId) focusFlavor(id);
    });
    card.addEventListener('focus', () => {
      if (!openId && card.matches(':focus-visible')) focusFlavor(id);
    });
  });
  const grid = showcase.querySelector('.flavors__grid');
  grid?.addEventListener('pointerleave', () => {
    if (hoverMq.matches && !openId) focusFlavor(null);
  });

  showcase.addEventListener('click', (e) => {
    const btn = (e.target as Element).closest<HTMLElement>('[data-add-flavor]');
    if (!btn) return;
    e.preventDefault();
    const id = btn.dataset.addFlavor!;
    const sheet = btn.closest<HTMLElement>('[popover]');
    document.dispatchEvent(new CustomEvent('pg:add-flavor', { bubbles: true, detail: { id, source: 'showcase' } }));
    try {
      sheet?.hidePopover();
    } catch {
      /* popover non géré */
    }
    const composer = document.querySelector<HTMLElement>('[data-composer]');
    if (composer) {
      composer.scrollIntoView({ behavior: reduced() ? 'auto' : 'smooth', block: 'start' });
      // Le focus suit le défilement vers le composeur, sans saut supplémentaire.
      const target = composer.querySelector<HTMLElement>('[data-pot-preview]') ?? composer;
      if (!target.hasAttribute('tabindex')) target.setAttribute('tabindex', '-1');
      target.focus({ preventScroll: true });
    }
  });
}

if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init, { once: true });
else init();
