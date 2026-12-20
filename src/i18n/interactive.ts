// Textes des parties interactives (Agent B) : vitrine (tableau 7), composeur (tableau 16), allergènes.
export type Lang = 'fr' | 'en';

type Dict = Record<string, { fr: string; en: string }>;

export const interactiveText: Dict = {
  // Vitrine des parfums (tableau 7)
  'flavors.kicker': { fr: 'Parfums maison', en: 'Homemade flavors' },
  'flavors.title': { fr: 'Les bacs du moment', en: "What's in the tubs" },
  'flavors.lead': {
    fr: 'Touche un bac, on te sert une boule. Les parfums viennent d\'ici : fleurs, fruits, feuilles et graines de la Petite Côte et d\'ailleurs au Sénégal. La sélection du week-end est confirmée sur WhatsApp.',
    en: "Tap a tub and we'll serve you a scoop. Our flavors come from here: flowers, fruit, leaves and seeds from the Petite Côte and across Senegal. The weekend selection is confirmed on WhatsApp.",
  },
  'flavors.tag.permanent': { fr: "Toute l'année", en: 'Year-round' },
  'flavors.tag.seasonal': { fr: 'De saison', en: 'Seasonal' },
  'flavors.tag.event': { fr: 'Carte événement', en: 'Event menu' },
  'flavors.tag.special': { fr: 'Édition spéciale', en: 'Special edition' },
  'flavors.sheet.allergens': { fr: 'Allergènes (à confirmer)', en: 'Allergens (to be confirmed)' },
  'flavors.sheet.allergensConfirmed': { fr: 'Allergènes', en: 'Allergens' },
  'flavors.sheet.noAllergen': {
    fr: 'Aucun allergène majeur identifié (à confirmer)',
    en: 'No major allergen identified (to be confirmed)',
  },
  'flavors.sheet.add': { fr: 'Ajouter à mon pot', en: 'Add to my tub' },
  'flavors.sheet.close': { fr: 'Fermer la fiche', en: 'Close' },
  'flavors.sheet.eventOnly': {
    fr: "Servi lors de nos événements. Demande-nous s'il est au menu du week-end.",
    en: "Served at our events. Ask us if it's on this weekend's menu.",
  },
  'flavors.sheet.added': { fr: 'Ajouté à ton pot !', en: 'Added to your tub!' },

  // Composeur (tableau 16)
  'order.kicker': { fr: 'Précommande WhatsApp', en: 'WhatsApp pre-order' },
  'order.title': { fr: 'Compose ton pot', en: 'Build your tub' },
  'order.lead': {
    fr: "Choisis cornet ou pot, tes parfums et ton topping : on prépare ton message WhatsApp, tu n'as plus qu'à appuyer sur Envoyer.",
    en: "Pick a cone or a tub, your flavors and topping: we'll write your WhatsApp message, all you have to do is hit Send.",
  },
  'order.step1': {
    fr: "Cornet ou pot ?",
    en: "Cone or tub?",
  },
  'order.scoops.one': { fr: '1 boule', en: '1 scoop' },
  'order.scoops.many': { fr: '{n} boules', en: '{n} scoops' },
  'order.step2': { fr: 'Tes parfums', en: 'Your flavors' },
  'order.step2.help': {
    fr: "Touche un parfum pour ajouter une boule, jusqu'à {max}.",
    en: 'Tap a flavor to add a scoop, up to {max}.',
  },
  'order.edit': { fr: 'Modifier', en: 'Edit' },
  'order.step4': { fr: 'Retrait ou livraison', en: 'Pick up or delivery' },
  'order.address': { fr: 'Lieu de livraison (quartier, repère)', en: 'Delivery place (area, landmark)' },
  'order.day': { fr: 'Quel jour ?', en: 'Which day?' },
  'order.slot': {
    fr: 'Créneau de 14 h à 18 h, confirmé sur WhatsApp.',
    en: 'Between 2 pm and 6 pm, confirmed on WhatsApp.',
  },
  'order.total.label': { fr: 'Total estimé', en: 'Estimated total' },
  'order.step2.full': {
    fr: 'Ton pot est plein ! Retire une boule ou choisis une plus grande taille.',
    en: 'Your tub is full! Remove a scoop or pick a bigger size.',
  },
  'order.remove': { fr: 'Retirer la boule {flavor}', en: 'Remove the {flavor} scoop' },
  'order.step3': { fr: 'Un topping ?', en: 'Any topping?' },
  'order.step3.help': { fr: 'Facultatif, autant que tu veux.', en: 'Optional, as many as you like.' },
  'order.addPot': {
    fr: "Ajouter un autre cornet ou pot",
    en: "Add another cone or tub",
  },
  'order.step5': { fr: 'Ton prénom', en: 'Your first name' },
  'order.note': { fr: 'Une précision ? (facultatif)', en: 'Anything else? (optional)' },
  'order.counter': { fr: '{n}/{max} boules', en: '{n}/{max} scoops' },
  'order.price': { fr: 'Ton total s\'affiche ici', en: 'Your total shows here' },
  'order.price.short': { fr: 'Prix sur WhatsApp', en: 'Price on WhatsApp' },
  'order.send': { fr: 'Envoyer ma commande sur WhatsApp', en: 'Send my order on WhatsApp' },
  'order.send.short': { fr: 'Envoyer sur WhatsApp', en: 'Send on WhatsApp' },
  'order.reassure': {
    fr: "Rien n'est payé ici : Popenglace te confirme la commande, le créneau et la disponibilité des parfums sur WhatsApp.",
    en: "Nothing is paid here: Popenglace confirms your order, time slot and flavor availability on WhatsApp.",
  },
  'order.err.scoops': { fr: 'Ajoute au moins une boule.', en: 'Add at least one scoop.' },
  'order.err.address': { fr: 'Indique le lieu de livraison.', en: 'Tell us where to deliver.' },
  'order.err.name': { fr: 'Dis-nous ton prénom.', en: 'Tell us your first name.' },
  'order.err.day': { fr: 'Choisis un jour.', en: 'Pick a day.' },
  'order.err.maxPots': {
    fr: '6 pots maximum par message. Pour plus, écris-nous directement.',
    en: '6 tubs max per message. For more, message us directly.',
  },
  'order.noscript': {
    fr: 'Notre formulaire a besoin de JavaScript. Pas de souci : écris-nous directement sur WhatsApp.',
    en: 'Our form needs JavaScript. No worries: message us directly on WhatsApp.',
  },
  'order.noscript.cta': { fr: 'Écrire sur WhatsApp', en: 'Message us on WhatsApp' },
  'order.opened': {
    fr: 'WhatsApp s\'ouvre avec ton message. Jërëjëf !',
    en: 'WhatsApp is opening with your message. Jërëjëf (thank you)!',
  },
  'order.scoops.upTo': {
    fr: "1 à {n} boules",
    en: "1 to {n} scoops",
  },
  'order.potN': {
    fr: "Article {n}",
    en: "Item {n}",
  },
  'order.delete': {
    fr: "Retirer cet article",
    en: "Remove this item",
  },
  'order.total': {
    fr: "Total estimé : {amount}",
    en: "Estimated total: {amount}",
  },
  'order.total.noToppings': {
    fr: "Toppings en plus, prix confirmé sur WhatsApp.",
    en: "Toppings extra, price confirmed on WhatsApp.",
  },
  'order.fee': {
    fr: "Frais de livraison : {amount}",
    en: "Delivery fee: {amount}",
  },
  'order.pickupHint': {
    fr: "Samedi et dimanche, de 14 h à 18 h",
    en: "Saturday and Sunday, 2 pm to 6 pm",
  },
  'order.cornet.noDelivery': {
    fr: "Le cornet ne voyage pas : en livraison, seul le pot est proposé.",
    en: "Cones don't travel: only tubs can be delivered.",
  },
  'order.err.cornet': {
    fr: "Le cornet n'est pas livrable. Choisis le retrait ou remplace tes cornets par des pots.",
    en: "Cones can't be delivered. Choose pick up or swap your cones for tubs.",
  },
  'order.switched': {
    fr: "Livraison choisie : ton cornet devient un pot.",
    en: "Delivery chosen: your cone becomes a tub.",
  },
  // Annonces complémentaires (aria-live), formulées à partir des textes du cahier
  'order.added': { fr: 'Boule {flavor} ajoutée.', en: '{flavor} scoop added.' },
  'order.removed': { fr: 'Boule {flavor} retirée.', en: '{flavor} scoop removed.' },
  'order.trimmed': {
    fr: 'Taille réduite : boule {flavor} retirée.',
    en: 'Smaller size: {flavor} scoop removed.',
  },
  'order.saved': { fr: 'Pot {n} ajouté à ta commande.', en: 'Tub {n} added to your order.' },
  'order.potsCount': { fr: '{n} pots', en: '{n} tubs' },
  'order.empty': { fr: 'Ton pot est vide.', en: 'Your tub is empty.' },
  'order.newTab': { fr: '(nouvel onglet)', en: '(opens in a new tab)' },
};

export const allergenLabels: Record<string, { fr: string; en: string }> = {
  milk: { fr: 'lait', en: 'milk' },
  egg: { fr: 'œuf', en: 'egg' },
  peanut: { fr: 'arachide', en: 'peanut' },
  gluten: { fr: 'gluten (blé)', en: 'gluten (wheat)' },
  soy: { fr: 'soja', en: 'soy' },
};

export function ti(lang: Lang, key: string, vars?: Record<string, string | number>): string {
  const entry = interactiveText[key];
  let s = entry ? entry[lang] : key;
  if (vars) for (const k of Object.keys(vars)) s = s.split(`{${k}}`).join(String(vars[k]));
  return s;
}

export function allergenList(lang: Lang, codes: string[]): string {
  return codes.map((c) => allergenLabels[c]?.[lang] ?? c).join(', ');
}
