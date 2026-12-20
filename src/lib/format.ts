import type { Lang } from './i18n';

/** Rend « 60 000 F CFA » (espace fine insécable U+202F) ou « 60,000 F CFA ». */
export function formatPrice(n: number, lang: Lang): string {
  const num = new Intl.NumberFormat(lang === 'fr' ? 'fr-FR' : 'en-US', { maximumFractionDigits: 0 }).format(n);
  return `${num} F CFA`;
}
