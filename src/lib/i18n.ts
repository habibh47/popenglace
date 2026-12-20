import { ui } from '../i18n/ui';

export type Lang = 'fr' | 'en';
export const LANGS: Lang[] = ['fr', 'en'];

/** Texte d'Agent A. Clé inconnue : renvoie la clé (visible en recette). */
export function t(lang: Lang, key: string): string {
  const dict = ui[lang] as Record<string, string>;
  const fallback = ui.fr as Record<string, string>;
  return dict[key] ?? fallback[key] ?? key;
}

/** Remplace {nom} par la valeur fournie. */
export function fill(text: string, vars: Record<string, string | number>): string {
  return text.replace(/\{(\w+)\}/g, (m, k) => (k in vars ? String(vars[k]) : m));
}

/** Découpe une liste « a ; b ; c » (FR) ou « a; b; c » (EN). */
export function splitList(text: string): string[] {
  return text.split(';').map((s) => s.trim()).filter(Boolean);
}

/** Racine de la langue, slash final. */
export function localeHref(lang: Lang): string {
  return lang === 'fr' ? '/' : '/en/';
}

export function otherLang(lang: Lang): Lang {
  return lang === 'fr' ? 'en' : 'fr';
}

export interface SectionIds {
  parfums: string;
  commander: string;
  histoire: string;
  evenements: string;
  venir: string;
}

export function sectionIds(lang: Lang): SectionIds {
  return lang === 'fr'
    ? { parfums: 'parfums', commander: 'commander', histoire: 'histoire', evenements: 'evenements', venir: 'venir' }
    : { parfums: 'flavors', commander: 'order', histoire: 'story', evenements: 'events', venir: 'visit' };
}
