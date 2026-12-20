# Brief de refonte Popenglace (issu de l'audit du 20/12/2026)

Audit complet (lecture humaine) : https://claude.ai/artifact/TSxWrZj76fPwoxeRyzCySk

## Client
Popenglace, glacier artisanal "small batch" à Popenguine (Petite Côte, Sénégal), ouvert le 16 mai 2021. Fondatrice : Ayesha Harruna Attah, romancière ghanéenne ; son livre "Bitter Sweet: The Story of West Africa Through the Kola Nut" (Hurst, déc. 2026) se termine sur un épilogue "Mma Shetu's Kola Ice-cream". Fiche Google 5,0 sur 16 avis : parfums originaux, pas trop sucrés, jardin sous un grand arbre avec des singes, accueil chaleureux. Entreprise dirigée par une femme.

## Contenus réels (à reprendre, ne rien inventer de factuel)
- Accroche EN : "We're a small batch ice-cream company with a simple mission: to make delicious ice-cream with locally-sourced, flavorful ingredients." FR : "Nos glaces sont faites maison avec un simple objectif : le partage de savoureux goûts locaux." Signature : "Fait à Popenguine avec passion / Made in Popenguine with love".
- Parfums permanents : konkoron, kenkeliba, café touba, bissap, baobab, tigg digge (pâte d'arachide), gingembre, + parfums de saison. Carte événement : konkoron, riz toasté, choco-bouye, café, tigg digge, sorbet de fruit (selon saison). Toppings : sirop de chocolat, croustillant au millet, caramel. Parfum kola (lié au livre, offert en dégustation le 19/12/2026).
- Formules événementielles : Simple 60 000 F (2 saveurs, 20 cornets maison, ~30 pers.) ; Complète 120 000 F (4 saveurs, 40 cornets, ~60 pers.) ; Gourmande 140 000 F (4 saveurs, 40 cornets, 2 toppings). Toutes : 3 h de service, calebasses, cuillères et serviettes fournies, transport inclus sur la Petite Côte, accès à l'électricité nécessaire.
- Contact : +221 77 191 63 46 (WhatsApp : wa.me/221771916346), popenglace@gmail.com, instagram.com/popenglace, facebook.com/Popenglace. Lieu : Popenguine (Google Maps : https://www.google.com/maps/place/Popenglace/@14.5505564,-17.108303,17z ; adresse à trancher par la cliente, afficher "Popenguine, Petite Côte"). Horaires : samedi et dimanche, 14 h à 18 h.
- PRIX AU CORNET / AU POT : INCONNUS. Ne pas inventer de prix : afficher "Prix confirmé sur WhatsApp" ou des champs faciles à remplir dans un fichier de données (marqués TODO).

## Visuels disponibles (/home/claude/popenglace/assets-src)
- logo_round.png : logo couleur rond détouré (5 cornets : gingembre, kenkeliba, bissap/hibiscus, café, arachide + mot POPENGLACE), ~528 px.
- cones_line.png : les 5 cornets au trait noir sur fond transparent (sans le mot).
- waffle.jpg : photo phare, 6 boules sur plateau de bois devant deux personnages illustrés en wax (fond jaune vif, tissus rouge/orange/brun), ~1190x920.
Pas d'autres photos : compléter avec des illustrations SVG originales (bacs de glace, boules, coulures, ingrédients stylisés). Aucun personnage ou marque protégés.

## Objectifs (ordre de dépendance)
1. Mobile d'abord et rapide (réseaux 3G/4G sénégalais). 2. Précommande réelle via WhatsApp (message prérempli), retrait sam/dim ou livraison par zone. 3. Visibilité locale : FR par défaut + /en/, JSON-LD IceCreamShop, Open Graph. 4. Image de marque, motion "gourmand et expressif".

## Direction créative retenue
"Falaise fondante" (falaises de Popenguine = strates de glace) + énergie du wax illustré de la photo phare + une couleur par parfum. Rose Popenglace #FF3366 = couleur d'action (texte sur clair : #D61F52). Jaune soleil #FFC21A, rouge wax #C8361B, cacao #4A2A1E, crème vanille #FFF6E6, latérite #C2502A. Titres : display ronde et généreuse (Fraunces, axe SOFT), texte : Bricolage Grotesque (Google Fonts, à auto-héberger en WOFF2 via @fontsource si possible).

## Signatures motion
Chargement : les 5 cornets s'ouvrent en éventail avec rebond puis le mot se pose (< 1,8 s, passable). Coulures de sirop SVG entre sections ; fond qui change de couleur selon le parfum. Vitrine de bacs : au toucher, une boule se forme, une fiche s'ouvre. Commande "Compose ton pot" : les boules s'empilent dans un pot illustré, compteur qui rebondit. Récit "small batch" : défilement horizontal piloté par le scroll vertical (desktop), simple carrousel snap sur mobile. Micro-interactions : boutons qui "fondent", curseur cuillère sur desktop, badge "Ouvert maintenant / Ouvre samedi à 14 h" calculé à l'heure de Dakar (UTC+0).

## Contraintes techniques
Astro (statique) + GSAP/ScrollTrigger (npm), pas de framework UI lourd. Budgets mobile : accueil <= 800 Ko, JS <= 90 Ko gzip, image LCP <= 120 Ko, LCP <= 2,5 s, CLS <= 0,05. Animations uniquement sur transform/opacity, GSAP initialisé après le premier affichage, prefers-reduced-motion respecté, contenu et commande fonctionnels sans JS d'animation. Images en AVIF/WebP (sharp / astro:assets). HTML sémantique, contrastes AA, cibles tactiles >= 44 px, liens tel: et wa.me. Rédaction : jamais de tiret cadratin ni demi-cadratin.

## Mise en ligne
Recette via tunnel rapide cloudflared (trycloudflare) lancé depuis le PC Windows du client à partir du dossier dist/ : prévoir un site 100 % statique servi depuis la racine (chemins relatifs ou base "/"), aucune dépendance serveur.
