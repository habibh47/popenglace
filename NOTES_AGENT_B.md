# Notes Agent B (interactions)

## Décisions de la cliente intégrées (20/12/2026)
- Deux formats : Cornet 2 500 F CFA (1 à 2 boules, non livrable) et Pot 3 000 F CFA (1 à 3 boules). Défaut : Pot.
- Remise : retrait au Bougainvillier, Popenguine (frais 0) ou livraison Popenguine et alentours (1 000 F CFA). Zone 2 supprimée.
- En livraison, le cornet est désactivé ; le cornet en cours devient un pot (annonce aria-live) ; un cornet déjà ajouté bloque l'envoi avec un message d'erreur.
- Total estimé affiché en direct dans le récapitulatif et ajouté au message WhatsApp. Toppings sans prix : exclus du total, mention « hors toppings » et question sur leur prix.

## Écarts au cahier
- Gabarit 4.6 adapté : lignes d'article « 1. Pot (2 boules), 3 000 F CFA » (au lieu de « Pot 1 : Pot moyen »), bloc « Frais de livraison » et « Total estimé », question finale « confirmer ma commande ». L'exemple de référence du cahier n'est donc plus reproduit ; le test compare un nouvel exemple FR et EN caractère par caractère.
- `{n} boules` dans le message = nombre de boules choisies (pas la capacité du format).
- Textes : « Cornet ou pot ? », « Article {n} », « Ajouter un autre cornet ou pot », « Retirer cet article ».
- Strates du hero : les 7 coulures appartiennent à la strate rose (crème sur crème serait invisible).
- `DripDivider direction="up"` : la couleur `to` remonte dans `from`.
- Motif wax : parallaxe de -40 px appliquée au rectangle interne du calque (pas de vide en bas).
- « Pot ajouté à la liste » : pas de vol du pot vers la liste (le pot est déjà réinitialisé quand l'évènement arrive) ; nouvelle carte et nouveau pot animés.
- `Pot` accepte en plus `interactive`, `ghost` et `vessel` ('pot' | 'cone' | 'both').

## Demandes à A
- Aucune bloquante.
