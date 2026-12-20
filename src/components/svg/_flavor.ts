// Utilitaires partagés des illustrations (Agent B).
import data from '../../data/flavors.json';

export interface Flavor {
  id: string;
  order: number;
  name: { fr: string; en: string };
  kind: 'permanent' | 'seasonal' | 'event' | 'special';
  menus: string[];
  orderable: boolean;
  color: string;
  deep: string;
  tint: string;
  glyph: string;
  description: { fr: string; en: string };
  allergens: string[];
  allergensConfirmed: boolean;
}

export const FLAVORS: Flavor[] = (data.flavors as Flavor[]).slice().sort((a, b) => a.order - b.order);

export function getFlavor(id: string): Flavor | undefined {
  return FLAVORS.find((f) => f.id === id);
}

/** Variables CSS d'un parfum, injectées sur la racine d'une illustration. Parfum inconnu : rose. */
export function flavorStyle(id: string | undefined): string {
  if (!id || id === 'inherit') return '';
  if (!getFlavor(id)) return '--scoop: var(--pg-rose); --scoop-deep: var(--pg-rose-600); --scoop-tint: var(--pg-rose-100);';
  return `--scoop: var(--flavor-${id}); --scoop-deep: var(--flavor-${id}-deep); --scoop-tint: var(--flavor-${id}-tint);`;
}

export const SPECKLED = ['tigg-digge', 'cafe-touba', 'riz-toaste', 'choco-bouye'];

let n = 0;
/** Identifiant unique et déterministe pour clipPath et pattern. */
export function uid(prefix: string): string {
  n = (n + 1) % 1e6;
  return `${prefix}${n.toString(36)}`;
}
