// Test du message WhatsApp (cahier 4.6). Lancer : npm run test:message
// (node --experimental-strip-types scripts/test-order-message.mjs)
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { buildOrderMessage, orderUrl, clean, undeliverable } from '../src/scripts/order-message.ts';

const root = new URL('../src/data/', import.meta.url);
const order = JSON.parse(readFileSync(fileURLToPath(new URL('order.json', root)), 'utf8'));
const flavors = JSON.parse(readFileSync(fileURLToPath(new URL('flavors.json', root)), 'utf8')).flavors;
const data = { order, flavors };

const state = {
  pots: [
    { format: 'pot', scoops: ['bissap', 'baobab'], toppings: ['caramel'] },
    { format: 'pot', scoops: ['tigg-digge', 'tigg-digge', 'cafe-touba'], toppings: [] },
  ],
  current: { format: 'pot', scoops: [], toppings: [] },
  fulfillment: 'livraison',
  address: '  Ndayane, près\nde la poste ',
  day: '2026-12-26',
  name: ' Awa ',
  note: '',
};

// Référence FR : gabarit 4.6 adapté aux décisions de la cliente du 20/12/2026
// (cornet 2 500 F, pot 3 000 F, livraison Popenguine et alentours 1 000 F, toppings sans prix).
const expectedFr = [
  'Bonjour Popenglace ! 🍦',
  'Je suis Awa, je voudrais précommander :',
  '',
  '1. Pot (2 boules), 3\u202f000 F CFA',
  '• Parfums : bissap, baobab',
  '• Toppings : caramel',
  '',
  '2. Pot (3 boules), 3\u202f000 F CFA',
  '• Parfums : tigg digge x2, Café touba',
  '• Toppings : aucun',
  '',
  'Frais de livraison : 1\u202f000 F CFA',
  'Total estimé : 7\u202f000 F CFA (hors toppings)',
  '',
  'Remise : Livraison Popenguine et alentours',
  'Lieu de livraison : Ndayane, près de la poste',
  'Jour souhaité : samedi 26 décembre, entre 14 h et 18 h',
  '',
  'Pouvez-vous me confirmer ma commande, le prix des toppings et la disponibilité des parfums ? Jërëjëf !',
].join('\n');

const expectedEn = [
  'Hello Popenglace! 🍦',
  "I'm Awa, I'd like to pre-order:",
  '',
  '1. Tub (2 scoops), 3,000 F CFA',
  '• Flavors: Bissap (hibiscus), Baobab',
  '• Toppings: caramel',
  '',
  '2. Tub (3 scoops), 3,000 F CFA',
  '• Flavors: Tigg digge (peanut) x2, Café Touba',
  '• Toppings: none',
  '',
  'Delivery fee: 1,000 F CFA',
  'Estimated total: 7,000 F CFA (toppings not included)',
  '',
  'Pick up / delivery: Delivery in Popenguine and nearby',
  'Delivery place: Ndayane, près de la poste',
  'Preferred day: Saturday 26 December, between 2 pm and 6 pm',
  '',
  'Could you confirm my order, the topping price and flavor availability? Jërëjëf!',
].join('\n');

let passed = 0;
function check(name, fn) {
  fn();
  passed++;
  console.log(`ok ${passed} : ${name}`);
}

check('exemple FR de référence (caractère par caractère)', () => {
  assert.equal(buildOrderMessage(state, 'fr', data), expectedFr);
});

check('exemple EN équivalent', () => {
  assert.equal(buildOrderMessage(state, 'en', data), expectedEn);
});

check('cornet en retrait, pot courant inclus, note, sans topping', () => {
  const s = {
    pots: [],
    current: { format: 'cornet', scoops: ['kola'], toppings: [] },
    fulfillment: 'retrait',
    address: 'ignoré',
    day: '2026-12-27',
    name: 'Moussa',
    note: 'Sans cuillère',
  };
  assert.equal(
    buildOrderMessage(s, 'fr', data),
    [
      'Bonjour Popenglace ! 🍦',
      'Je suis Moussa, je voudrais précommander :',
      '',
      '1. Cornet (1 boule), 2\u202f500 F CFA',
      '• Parfums : kola',
      '• Toppings : aucun',
      '',
      'Total estimé : 2\u202f500 F CFA',
      '',
      'Remise : Retrait au Bougainvillier, Popenguine',
      'Jour souhaité : dimanche 27 décembre, entre 14 h et 18 h',
      'Précision : Sans cuillère',
      '',
      'Pouvez-vous me confirmer ma commande et la disponibilité des parfums ? Jërëjëf !',
    ].join('\n'),
  );
  const en = buildOrderMessage(s, 'en', data);
  assert.ok(en.includes('Pick up / delivery: Pick up at Le Bougainvillier, Popenguine'));
  assert.ok(en.includes('Estimated total: 2,500 F CFA\n'));
  assert.ok(en.endsWith('Could you confirm my order and flavor availability? Jërëjëf!'));
  assert.ok(!en.includes('Delivery place') && !en.includes('Delivery fee'));
});

check('sans prix de format : pas de total, on demande le prix', () => {
  const noPrice = structuredClone(order);
  noPrice.formats.forEach((f) => (f.price = null));
  const msg = buildOrderMessage(state, 'fr', { order: noPrice, flavors });
  assert.ok(!msg.includes('Total estimé'));
  assert.ok(msg.includes('Frais de livraison : 1\u202f000 F CFA'));
  assert.ok(msg.endsWith('Pouvez-vous me confirmer le prix total, les frais de livraison et la disponibilité des parfums ? Jërëjëf !'));
});

check('toppings avec prix : inclus dans le total, sans mention hors toppings', () => {
  const priced = structuredClone(order);
  priced.toppings.forEach((t) => (t.price = 250));
  const msg = buildOrderMessage(state, 'fr', { order: priced, flavors });
  // 3 000 + 250 + 3 000 + 1 000 = 7 250
  assert.ok(msg.includes('Total estimé : 7\u202f250 F CFA\n'), msg);
  assert.ok(msg.includes('confirmer ma commande et la disponibilité'));
});

check('cornet non livrable détecté', () => {
  const pots = [{ format: 'cornet', scoops: ['bissap'], toppings: [] }, { format: 'pot', scoops: ['kola'], toppings: [] }];
  assert.equal(undeliverable(pots, 'livraison', order).length, 1);
  assert.equal(undeliverable(pots, 'retrait', order).length, 0);
});

check('URL wa.me et encodage intact (accents, emoji, retours à la ligne)', () => {
  const msg = buildOrderMessage(state, 'fr', data);
  const url = orderUrl(msg);
  assert.ok(url.startsWith('https://wa.me/221771916346?text='));
  assert.equal(decodeURIComponent(url.split('?text=')[1]), msg);
  assert.ok(url.includes('%0A') && url.includes('%F0%9F%8D%A6'));
});

check('nettoyage des saisies et longueurs maximales', () => {
  assert.equal(clean('  Awa\nDiop  ', 40), 'Awa Diop');
  assert.equal(clean('x'.repeat(80), 40).length, 40);
  const long = buildOrderMessage({ ...state, name: 'N'.repeat(60) }, 'fr', data);
  assert.ok(long.includes(`Je suis ${'N'.repeat(40)},`));
});

check('aucun tiret cadratin ni demi-cadratin', () => {
  for (const l of ['fr', 'en']) assert.ok(!/[\u2013\u2014]/.test(buildOrderMessage(state, l, data)));
});

console.log(`\n${passed} tests réussis.`);
