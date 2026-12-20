// Construction pure du message WhatsApp de précommande (cahier 4.6).
// Aucune dépendance au DOM : testable avec `node --experimental-strip-types`.

export type Lang = 'fr' | 'en';
type L10n = { fr: string; en: string };

export interface Pot {
  format: string;
  scoops: string[];
  toppings: string[];
}

export interface OrderState {
  pots: Pot[];
  current: Pot;
  fulfillment: string;
  address: string;
  day: string; // yyyy-mm-dd
  name: string;
  note: string;
}

export interface OrderJson {
  whatsappNumber: string;
  currency: string;
  maxPots: number;
  formats: { id: string; scoops: number; deliverable?: boolean; label: L10n; price: number | null }[];
  defaultFormat: string;
  toppings: { id: string; label: L10n; color: string; price: number | null; allergens: string[] }[];
  fulfillment: { id: string; label: L10n; towns: string[]; fee: number | null }[];
  days: string[];
  daysOffered: number;
  slot: { from: string; to: string };
}

export interface FlavorLite {
  id: string;
  name: L10n;
}

export interface MessageData {
  order: OrderJson;
  flavors: FlavorLite[];
}

export const LIMITS = { name: 40, address: 120, note: 200 } as const;

/** Nettoyage des saisies : trim, retours à la ligne en espaces (sauf note), longueur maximale. */
export function clean(value: string, max: number, singleLine = true): string {
  let v = String(value ?? '');
  if (singleLine) v = v.replace(/[\r\n]+/g, ' ');
  v = v.replace(/[ \t]{2,}/g, ' ').trim();
  return v.slice(0, max).trim();
}

/** Libellé long d'un jour ISO, à l'heure de Dakar (« samedi 26 décembre »). */
export function dayLabel(iso: string, lang: Lang): string {
  const [y, m, d] = iso.split('-').map(Number);
  if (!y || !m || !d) return iso;
  const date = new Date(Date.UTC(y, m - 1, d, 12));
  return new Intl.DateTimeFormat(lang === 'fr' ? 'fr-FR' : 'en-GB', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    timeZone: 'Africa/Dakar',
  }).format(date);
}

/** « 14:00 » devient « 14 h » (fr) ou « 2 pm » (en). */
export function hourLabel(hhmm: string, lang: Lang): string {
  const [hs, ms] = hhmm.split(':');
  const h = Number(hs);
  const m = Number(ms || 0);
  if (lang === 'fr') return m ? `${h} h ${String(m).padStart(2, '0')}` : `${h} h`;
  const h12 = h % 12 === 0 ? 12 : h % 12;
  const suffix = h < 12 ? 'am' : 'pm';
  return m ? `${h12}:${String(m).padStart(2, '0')} ${suffix}` : `${h12} ${suffix}`;
}

export function flavorDisplayName(f: FlavorLite | undefined, id: string, lang: Lang): string {
  if (!f) return id;
  const n = f.name[lang];
  if (lang === 'fr' && f.id !== 'cafe-touba') return n.toLowerCase();
  return n;
}

/** Regroupe les boules par parfum, dans l'ordre de première apparition : « bissap x2, baobab ». */
export function groupFlavors(ids: string[], lang: Lang, flavors: FlavorLite[]): string {
  const counts = new Map<string, number>();
  for (const id of ids) counts.set(id, (counts.get(id) ?? 0) + 1);
  return [...counts.entries()]
    .map(([id, n]) => {
      const label = flavorDisplayName(flavors.find((f) => f.id === id), id, lang);
      return n > 1 ? `${label} x${n}` : label;
    })
    .join(', ');
}

export function formatAmount(n: number, lang: Lang, currency: string): string {
  return `${new Intl.NumberFormat(lang === 'fr' ? 'fr-FR' : 'en-US').format(n)} ${currency}`;
}

/** Pots effectivement commandés : pots validés + pot courant s'il a au moins une boule. */
export function potsToSend(state: OrderState): Pot[] {
  const list = state.pots.filter((p) => p.scoops.length > 0);
  if (state.current && state.current.scoops.length > 0) list.push(state.current);
  return list;
}

export interface Estimate {
  /** Frais de remise (0 en retrait), null si inconnus. */
  fee: number | null;
  /** Total estimé, null si un format ou les frais de livraison n'ont pas de prix. */
  total: number | null;
  /** Vrai si un topping choisi n'a pas encore de prix : il est exclu du total. */
  toppingsUnpriced: boolean;
}

/** Prix d'un pot (format + toppings dont le prix est connu), null si le format n'a pas de prix. */
export function potPrice(p: Pot, order: OrderJson): number | null {
  const fmt = order.formats.find((f) => f.id === p.format);
  if (!fmt || fmt.price == null) return null;
  let n = fmt.price;
  for (const tid of p.toppings) n += order.toppings.find((t) => t.id === tid)?.price ?? 0;
  return n;
}

export function estimate(pots: Pot[], fulfillmentId: string, order: OrderJson): Estimate {
  const ful = order.fulfillment.find((f) => f.id === fulfillmentId);
  const fee = ful ? (ful.fee ?? (fulfillmentId === 'retrait' ? 0 : null)) : null;
  let total: number | null = fee;
  let toppingsUnpriced = false;
  for (const p of pots) {
    const price = potPrice(p, order);
    if (price == null) total = null;
    else if (total != null) total += price;
    if (p.toppings.some((tid) => order.toppings.find((t) => t.id === tid)?.price == null)) toppingsUnpriced = true;
  }
  if (!pots.length) total = null;
  return { fee, total, toppingsUnpriced };
}

/** Pots dont le format n'est pas livrable alors que la livraison est choisie (cornet). */
export function undeliverable(pots: Pot[], fulfillmentId: string, order: OrderJson): Pot[] {
  if (fulfillmentId === 'retrait') return [];
  return pots.filter((p) => order.formats.find((f) => f.id === p.format)?.deliverable === false);
}

export function buildOrderMessage(state: OrderState, lang: Lang, data: MessageData): string {
  const { order, flavors } = data;
  const fr = lang === 'fr';
  const name = clean(state.name, LIMITS.name);
  const address = clean(state.address, LIMITS.address);
  const note = clean(state.note, LIMITS.note, false);
  const isDelivery = state.fulfillment !== 'retrait';
  const pots = potsToSend(state);

  const blocks: string[][] = [];
  blocks.push(
    fr
      ? ['Bonjour Popenglace ! 🍦', `Je suis ${name}, je voudrais précommander :`]
      : ['Hello Popenglace! 🍦', `I'm ${name}, I'd like to pre-order:`],
  );

  pots.forEach((p, i) => {
    const fmt = order.formats.find((f) => f.id === p.format);
    const fmtLabel = fmt ? fmt.label[lang] : p.format;
    const n = p.scoops.length;
    const unit = fr ? (n > 1 ? 'boules' : 'boule') : n > 1 ? 'scoops' : 'scoop';
    const price = fmt && fmt.price != null ? `, ${formatAmount(fmt.price, lang, order.currency)}` : '';
    const tops = p.toppings
      .map((id) => order.toppings.find((t) => t.id === id))
      .filter(Boolean)
      .map((t) => t!.label[lang].toLowerCase())
      .join(', ');
    blocks.push(
      fr
        ? [
            `${i + 1}. ${fmtLabel} (${n} ${unit})${price}`,
            `• Parfums : ${groupFlavors(p.scoops, lang, flavors)}`,
            `• Toppings : ${tops || 'aucun'}`,
          ]
        : [
            `${i + 1}. ${fmtLabel} (${n} ${unit})${price}`,
            `• Flavors: ${groupFlavors(p.scoops, lang, flavors)}`,
            `• Toppings: ${tops || 'none'}`,
          ],
    );
  });

  const est = estimate(pots, state.fulfillment, order);
  const money: string[] = [];
  if (isDelivery && est.fee != null) {
    const fee = formatAmount(est.fee, lang, order.currency);
    money.push(fr ? `Frais de livraison : ${fee}` : `Delivery fee: ${fee}`);
  }
  if (est.total != null) {
    const amount = formatAmount(est.total, lang, order.currency);
    const extra = est.toppingsUnpriced ? (fr ? ' (hors toppings)' : ' (toppings not included)') : '';
    money.push(fr ? `Total estimé : ${amount}${extra}` : `Estimated total: ${amount}${extra}`);
  }
  if (money.length) blocks.push(money);

  const ful = order.fulfillment.find((f) => f.id === state.fulfillment);
  const fulLabel = ful ? ful.label[lang] + (ful.towns.length ? ` (${ful.towns.join(', ')})` : '') : state.fulfillment;
  const from = hourLabel(order.slot.from, lang);
  const to = hourLabel(order.slot.to, lang);
  const day = dayLabel(state.day, lang);
  const logistics: string[] = [];
  if (fr) {
    logistics.push(`Remise : ${fulLabel}`);
    if (isDelivery) logistics.push(`Lieu de livraison : ${address}`);
    logistics.push(`Jour souhaité : ${day}, entre ${from} et ${to}`);
    if (note) logistics.push(`Précision : ${note}`);
  } else {
    logistics.push(`Pick up / delivery: ${fulLabel}`);
    if (isDelivery) logistics.push(`Delivery place: ${address}`);
    logistics.push(`Preferred day: ${day}, between ${from} and ${to}`);
    if (note) logistics.push(`Note: ${note}`);
  }
  blocks.push(logistics);

  const unknownTotal = est.total == null;
  const askFr = unknownTotal
    ? `le prix total${isDelivery ? ', les frais de livraison' : ''}`
    : `ma commande${est.toppingsUnpriced ? ', le prix des toppings' : ''}`;
  const askEn = unknownTotal
    ? `the total price${isDelivery ? ', the delivery fee' : ''}`
    : `my order${est.toppingsUnpriced ? ', the topping price' : ''}`;
  blocks.push([
    fr
      ? `Pouvez-vous me confirmer ${askFr} et la disponibilité des parfums ? Jërëjëf !`
      : `Could you confirm ${askEn} and flavor availability? Jërëjëf!`,
  ]);

  return blocks.map((b) => b.join('\n')).join('\n\n');
}

export function orderUrl(message: string, number = '221771916346'): string {
  return `https://wa.me/${number}?text=${encodeURIComponent(message)}`;
}
