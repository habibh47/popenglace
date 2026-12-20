# Popenglace : cahier de refonte (DESIGN_SPEC)

Version 1.0 du 20/12/2026. Source : BRIEF.md (audit validé). Destinataires : Agent A (fondations et sections) et Agent B (interactions). Ce document fait foi : en cas de doute, appliquer la lettre de ce cahier, puis le brief. Aucune question ne doit être nécessaire ; si un point reste ambigu, choisir l'option la plus simple et la plus légère, et la consigner dans `site/NOTES_AGENT_A.md` ou `site/NOTES_AGENT_B.md`.

Règle de rédaction absolue (cahier, code, commentaires, textes du site, messages WhatsApp) : aucun tiret cadratin (U+2014) ni demi-cadratin (U+2013). Pour les intervalles, écrire « à » (« 14 h à 18 h »). Le trait d'union simple reste permis dans les identifiants (`tigg-digge`) et les mots composés.

---

## 0. Intention de design

Le site doit donner faim en trois secondes sur un téléphone d'entrée de gamme en 3G. La direction « Falaise fondante » s'appuie sur trois matériaux :

1. **Les strates** : les falaises de Popenguine deviennent des couches de glace aux couleurs des parfums, qui coulent d'une section à l'autre (coulures SVG).
2. **Le trait illustré** : le dessin au trait noir des 5 cornets (`cones_line.png`) donne la grammaire graphique : contour encre `#1F0E08` épais, aplats francs, ombres portées dures décalées (effet « sticker »). Toutes les illustrations SVG originales suivent ce style.
3. **Le wax de la photo phare** : fond jaune soleil, rouge wax, cacao, motifs de pois et de fleurs. Utilisé en motifs SVG légers, jamais en image bitmap.

Le motion est gourmand et expressif mais toujours utile : il confirme une action (boule qui tombe dans le pot), guide le regard (coulure vers la section suivante) ou installe la marque (éventail des cornets). Uniquement `transform` et `opacity`.

---

## 1. Design tokens

Fichier : `src/styles/tokens.css` (propriété Agent A). Contenu exact à copier :

```css
@layer reset, tokens, base, layout, components, interactive, motion, utilities;

@layer tokens {
  :root {
    /* Couleurs de marque */
    --pg-rose: #FF3366;          /* couleur d'action décorative, focus, grandes formes */
    --pg-rose-600: #D61F52;      /* texte rose sur clair, fond des boutons primaires */
    --pg-rose-100: #FFE0E8;
    --pg-sun: #FFC21A;           /* fond hero, jaune de la photo */
    --pg-sun-100: #FFF1C2;
    --pg-wax: #C8361B;           /* rouge wax */
    --pg-laterite: #C2502A;      /* décor et grands titres seulement (contraste 4,4:1 sur crème) */
    --pg-cacao: #4A2A1E;
    --pg-ink: #1F0E08;           /* encre des illustrations et du texte courant */
    --pg-cream: #FFF6E6;         /* fond principal */
    --pg-cream-200: #F7E6C8;
    --pg-wafer: #F2C27B;         /* cornet, gaufre */
    --pg-wood: #D9B27C;          /* cuillère en bois, plateau */
    --pg-steel: #D9D4CC;         /* bac inox vu de dessus */
    --pg-steel-600: #A9A197;
    --pg-white: #FFFFFF;

    /* Couleurs sémantiques */
    --color-bg: var(--pg-cream);
    --color-surface: var(--pg-white);
    --color-text: var(--pg-ink);
    --color-text-soft: var(--pg-cacao);
    --color-action-bg: var(--pg-rose-600);
    --color-action-text: var(--pg-cream);
    --color-action-bg-hover: var(--pg-wax);
    --color-link: var(--pg-rose-600);       /* sur fond crème ou blanc uniquement */
    --color-link-on-sun: var(--pg-ink);     /* sur fond jaune : jamais de rose */
    --color-focus-inner: var(--pg-ink);
    --color-focus-outer: var(--pg-rose);
    --color-success: #2E6B2F;
    --color-error: #B3122E;

    /* Une couleur par parfum : color = aplat de la boule, deep = texte et ombre (>= 4,5:1 sur tint), tint = fond de section */
    --flavor-konkoron: #E9A84C;     --flavor-konkoron-deep: #7A4A12;     --flavor-konkoron-tint: #FCEBD0;
    --flavor-kenkeliba: #A8C46A;    --flavor-kenkeliba-deep: #3F5A1C;    --flavor-kenkeliba-tint: #EEF4DC;
    --flavor-cafe-touba: #8A5A3B;   --flavor-cafe-touba-deep: #4A2A1E;   --flavor-cafe-touba-tint: #F1E2D6;
    --flavor-bissap: #C8193C;       --flavor-bissap-deep: #8E0F2B;       --flavor-bissap-tint: #FBDDE3;
    --flavor-baobab: #EADBC0;       --flavor-baobab-deep: #6B5A3A;       --flavor-baobab-tint: #F7F0E3;
    --flavor-tigg-digge: #C98A55;   --flavor-tigg-digge-deep: #6E3F1C;   --flavor-tigg-digge-tint: #F6E4D2;
    --flavor-gingembre: #F2CF6B;    --flavor-gingembre-deep: #7A5A00;    --flavor-gingembre-tint: #FDF3D3;
    --flavor-riz-toaste: #E8D3A8;   --flavor-riz-toaste-deep: #6F5528;   --flavor-riz-toaste-tint: #F8EFDD;
    --flavor-choco-bouye: #5A3324;  --flavor-choco-bouye-deep: #3A1F15;  --flavor-choco-bouye-tint: #EBDDD5;
    --flavor-sorbet-saison: #FF8A4C;--flavor-sorbet-saison-deep: #9A3A0B;--flavor-sorbet-saison-tint: #FFE5D6;
    --flavor-kola: #B5562A;         --flavor-kola-deep: #6B2A10;         --flavor-kola-tint: #F6DCCD;

    /* Typographies */
    --font-display: "Fraunces Variable", "Fraunces Fallback", Georgia, "Times New Roman", serif;
    --font-body: "Bricolage Grotesque Variable", "Bricolage Fallback", system-ui, -apple-system, "Segoe UI", Roboto, sans-serif;
    --font-display-settings: "SOFT" 100, "WONK" 0, "opsz" 72;
    --font-display-settings-wonk: "SOFT" 100, "WONK" 1, "opsz" 144;

    /* Échelle fluide, interpolée de 390 px à 1440 px de viewport */
    --fs-xs:   clamp(0.8125rem, 0.789rem + 0.095vw, 0.875rem);  /* 13 à 14 px */
    --fs-sm:   clamp(0.9375rem, 0.914rem + 0.095vw, 1rem);      /* 15 à 16 px */
    --fs-base: clamp(1.0625rem, 1.016rem + 0.19vw, 1.1875rem);  /* 17 à 19 px */
    --fs-lg:   clamp(1.25rem, 1.157rem + 0.381vw, 1.5rem);      /* 20 à 24 px */
    --fs-xl:   clamp(1.625rem, 1.393rem + 0.952vw, 2.25rem);    /* 26 à 36 px */
    --fs-2xl:  clamp(2.125rem, 1.614rem + 2.095vw, 3.5rem);     /* 34 à 56 px, titres de section */
    --fs-3xl:  clamp(2.875rem, 1.529rem + 5.524vw, 6.5rem);     /* 46 à 104 px, H1 */
    --fs-mega: clamp(4rem, 1.307rem + 11.048vw, 11.25rem);      /* 64 à 180 px, mots géants décoratifs */

    --lh-tight: 0.95;   /* H1, mega */
    --lh-title: 1.08;   /* H2, H3 */
    --lh-snug: 1.3;     /* chapeaux, cartes */
    --lh-body: 1.55;    /* texte courant */
    --tracking-display: -0.02em;
    --tracking-caps: 0.08em; /* surtitres en capitales */
    --fw-body: 400;
    --fw-body-strong: 650;
    --fw-display: 760;
    --fw-display-black: 900;
    --measure: 62ch;

    /* Espacements (base 4 px) */
    --sp-1: 0.25rem;  /* 4 */
    --sp-2: 0.5rem;   /* 8 */
    --sp-3: 0.75rem;  /* 12 */
    --sp-4: 1rem;     /* 16 */
    --sp-5: 1.5rem;   /* 24 */
    --sp-6: 2rem;     /* 32 */
    --sp-7: 3rem;     /* 48 */
    --sp-8: 4rem;     /* 64 */
    --sp-9: 6rem;     /* 96 */
    --sp-10: 8rem;    /* 128 */
    --gutter: clamp(1.25rem, 0.6rem + 2.667vw, 3rem);         /* 20 à 48 px */
    --space-section: clamp(3.5rem, 1.829rem + 6.857vw, 8rem); /* 56 à 128 px */
    --container: 75rem;       /* 1200 px */
    --container-wide: 85rem;  /* 1360 px */
    --header-h: 4rem;         /* 64 px mobile, 80 px desktop via media query dans global.css */
    --tap: 2.75rem;           /* 44 px, cible tactile minimale */

    /* Rayons */
    --r-sm: 0.5rem;
    --r-md: 1rem;
    --r-lg: 1.75rem;
    --r-pill: 999px;
    --r-scoop: 46% 54% 52% 48% / 55% 50% 50% 45%;  /* forme molle de boule */

    /* Traits et ombres (style sticker illustré) */
    --bw: 3px;
    --bw-thin: 2px;
    --shadow-hard-sm: 2px 3px 0 0 var(--pg-ink);
    --shadow-hard-md: 4px 6px 0 0 var(--pg-ink);
    --shadow-hard-lg: 8px 10px 0 0 var(--pg-ink);
    --shadow-soft: 0 12px 32px rgb(74 42 30 / 0.18);
    --shadow-sheet: 0 -12px 40px rgb(31 14 8 / 0.25);

    /* Motion : easings nommés (équivalents GSAP en commentaire) */
    --ease-out: cubic-bezier(0.16, 1, 0.3, 1);        /* GSAP "expo.out" : entrées */
    --ease-inout: cubic-bezier(0.65, 0, 0.35, 1);     /* GSAP "power2.inOut" : déplacements, fondus croisés */
    --ease-scoop: cubic-bezier(0.34, 1.56, 0.64, 1);  /* GSAP "back.out(1.7)" : boules, pop */
    --ease-melt: cubic-bezier(0.5, 0, 0.75, 0);       /* GSAP "power3.in" : coulure qui accélère */
    --ease-squish: cubic-bezier(0.25, 1.8, 0.5, 1);   /* GSAP "back.out(2.6)" : écrasement au contact */
    /* GSAP uniquement : "elastic.out(1, 0.45)" = rebond du compteur ; "sine.inOut" = respiration idle */

    /* Motion : durées nommées */
    --dur-xs: 120ms;    /* retour d'appui */
    --dur-s: 200ms;     /* survol, couleur de focus */
    --dur-m: 320ms;     /* fonte des boutons, puces */
    --dur-l: 560ms;     /* apparition de section, fiche parfum */
    --dur-xl: 900ms;    /* coulure, boule qui tombe */
    --dur-intro: 1600ms;/* intro complète, plafond absolu 1800 ms */
    --stagger: 60ms;

    /* Plans */
    --z-base: 1;
    --z-sticky-bar: 40;
    --z-header: 50;
    --z-cursor: 100;
  }

  @media (min-width: 64rem) {
    :root { --header-h: 5rem; }
  }

  @media (prefers-reduced-motion: reduce) {
    :root {
      --dur-xs: 0ms; --dur-s: 0ms; --dur-m: 0ms; --dur-l: 0ms; --dur-xl: 0ms; --dur-intro: 0ms; --stagger: 0ms;
    }
  }
}
```

Points d'arrêt (pas de variables CSS dans les media queries, utiliser ces valeurs littérales) :

Tableau 1 : points d'arrêt

| Nom | Requête | Usage |
|---|---|---|
| mobile | défaut (conception à 390 px) | 1 colonne, grille parfums 2 colonnes |
| tablette | `(min-width: 48rem)` 768 px | grille parfums 3 colonnes |
| desktop | `(min-width: 64rem)` 1024 px | 12 colonnes, défilement horizontal du récit, curseur cuillère si `(hover: hover) and (pointer: fine)` |
| large | `(min-width: 90rem)` 1440 px | conception desktop de référence |

Contrastes vérifiés (à revérifier en recette avec axe) : crème sur `--pg-rose-600` 4,7:1 ; encre sur `--pg-sun` 13:1 ; cacao sur crème 11,8:1 ; crème sur `--pg-wax` 4,9:1 ; chaque `-deep` sur son `-tint` au moins 5,5:1. Interdits : texte blanc ou crème sur `--pg-rose` (3,5:1) ; texte rose sur jaune ; texte courant en latérite.

Polices : `@fontsource-variable/fraunces` (fichier `full.css`, pour disposer de l'axe SOFT) et `@fontsource-variable/bricolage-grotesque` (`index.css`). Les `unicode-range` de Fontsource font que seul le sous-ensemble latin est téléchargé (couvre é, è, ê, à, ç, œ, ë, ñ du wolof). Précharger uniquement le WOFF2 latin de Fraunces utilisé par le H1. Déclarer deux polices de repli métriquement ajustées dans `global.css` :

```css
@font-face { font-family: "Fraunces Fallback"; src: local("Georgia"); size-adjust: 104%; ascent-override: 92%; descent-override: 24%; line-gap-override: 0%; }
@font-face { font-family: "Bricolage Fallback"; src: local("Arial"); size-adjust: 101%; ascent-override: 96%; descent-override: 26%; line-gap-override: 0%; }
```

Agent A ajuste ces pourcentages si le CLS mesuré dépasse 0,03 sur le hero. Si le poids total des polices téléchargées par l'accueil dépasse 220 Ko, remplacer `full.css` par `index.css` (axe wght seul) et retirer `"SOFT" 100` des réglages ; consigner le choix dans les notes.

Styles de base imposés (dans `global.css`, Agent A) :

- `h1` : `--font-display`, `--fs-3xl`, `--fw-display-black`, `--lh-tight`, `--tracking-display`, `font-variation-settings: var(--font-display-settings-wonk)`, `text-wrap: balance`.
- `h2` : `--font-display`, `--fs-2xl`, `--fw-display`, `--lh-title`, `text-wrap: balance`.
- `h3` : `--font-display`, `--fs-xl`, `--fw-display`, `--lh-title`.
- `.kicker` (surtitre) : `--font-body`, `--fs-sm`, `--fw-body-strong`, capitales, `--tracking-caps`, couleur `--color-text-soft`.
- `body` : `--font-body`, `--fs-base`, `--lh-body`, `--color-text` sur `--color-bg`, `text-wrap: pretty` sur `p`.
- Focus : `:focus-visible { outline: 3px solid var(--color-focus-inner); outline-offset: 3px; box-shadow: 0 0 0 7px var(--color-focus-outer); border-radius: inherit; }`.

---

## 2. Arborescence, contenus et animations

### 2.1 Pages

Tableau 2 : pages générées

| Route | Fichier | Langue | Notes |
|---|---|---|---|
| `/` | `src/pages/index.astro` | fr | page unique, langue par défaut |
| `/en/` | `src/pages/en/index.astro` | en | même structure, textes anglais |
| `/404.html` | `src/pages/404.astro` | fr + lien EN | page simple avec une boule renversée (composant `Scoop` tourné de 160 degrés) |

Les deux pages d'accueil rendent exactement le même composant `src/components/HomePage.astro` avec la prop `lang`. Ordre des sections :

1. Header (sticky)
2. Hero « Falaise fondante » + strates
3. Vitrine des parfums
4. Coulure de transition
5. Compose ton pot
6. Coulure de transition
7. Notre histoire (récit small batch)
8. Événements
9. Coulure de transition
10. Venir à Popenguine (avec avis)
11. Footer
12. Barre de commande mobile fixe

Identifiants d'ancre par langue (prop `id` passée aux sections) :

Tableau 3 : ancres

| Section | FR | EN |
|---|---|---|
| Parfums | `parfums` | `flavors` |
| Compose ton pot | `commander` | `order` |
| Histoire | `histoire` | `story` |
| Événements | `evenements` | `events` |
| Venir | `venir` | `visit` |

Mise en page générale : conteneur `max-width: var(--container)`, marges `--gutter`, sections espacées de `--space-section`. Desktop : grille 12 colonnes, gouttière 24 px.

### 2.2 Header

**Objectif** : marque visible, accès en un geste à la commande, choix de langue.

**Mobile (390 px)** : hauteur 64 px, fond crème à 92 % d'opacité avec `backdrop-filter: blur(8px)` (sans `backdrop-filter` si non supporté, fond crème plein). À gauche le logo rond 44 px (lien vers `/` ou `/en/`). À droite : bouton pilule « Commander » (WhatsApp, 44 px de haut) puis bouton menu 44 x 44 (icône trois traits arrondis encre). Le menu est un `<nav id="menu" popover>` ouvert par `<button popovertarget="menu">`, plein écran, fond `--pg-sun`, liens en `--fs-xl` Fraunces, sélecteur de langue en bas. Fonctionne sans JS (API Popover). Dans les navigateurs sans Popover, le `<nav>` s'affiche en ligne sous le header (acceptable).

**Desktop (1440 px)** : hauteur 80 px. Logo 56 px à gauche, navigation centrée (5 liens `--fs-sm`, graisse 650), à droite sélecteur FR/EN puis bouton « Commander ».

**Textes** :

Tableau 4 : textes du header

| Clé | FR | EN |
|---|---|---|
| nav.parfums | Parfums | Flavors |
| nav.commander | Compose ton pot | Build your tub |
| nav.histoire | Notre histoire | Our story |
| nav.evenements | Événements | Events |
| nav.venir | Venir | Visit |
| cta.order | Commander | Order |
| menu.open | Ouvrir le menu | Open menu |
| menu.close | Fermer | Close |
| lang.switch | English | Français |
| logo.alt | Popenglace, accueil | Popenglace, home |

Lien « Commander » : `waLink(t('wa.generic'))` (voir 4.6), `target="_blank" rel="noopener"`.

**Animation** (motion.ts, attribut `data-header` sur `<header>`) : au défilement vers le bas au delà de 120 px, `yPercent: 0 → -100`, 320 ms, `power2.inOut` ; réapparition au défilement vers le haut, même durée, `expo.out`. Ne jamais masquer quand le menu est ouvert ou qu'un élément du header a le focus. Reduced motion : header toujours visible, aucune animation.

### 2.3 Hero « Falaise fondante »

**Objectif** : donner faim, dire où et quand, pousser vers la commande. L'image LCP est la photo `waffle.jpg`.

**Mobile (390 px)** : fond `--pg-sun`. De haut en bas, sous le header :
1. `ConeFan` (éventail des 5 cornets SVG, largeur 280 px, hauteur 150 px, centré) avec le mot-symbole POPENGLACE (image `wordmark-ink.png` 220 x 44 px) posé dessous. Le tout est un `<div aria-hidden="true">` décoratif ; le H1 porte le sens.
2. Surtitre (kicker), H1 sur 3 lignes maximum, chapeau.
3. Badge d'ouverture (`OpenBadge`).
4. Deux boutons pleine largeur empilés (52 px de haut, écart 12 px) : primaire « Compose ton pot », secondaire « Voir les parfums ».
5. Photo `waffle.jpg` en 4:3, largeur 100 %, `border: var(--bw) solid var(--pg-ink)`, `border-radius: var(--r-lg)`, `box-shadow: var(--shadow-hard-lg)`, rotation `-2deg`.
6. Signature manuscrite « Fait à Popenguine avec passion » en Fraunces italique `--fs-lg`, alignée à droite, sous la photo.
7. `StrataDrip variant="hero"` : 4 strates ondulées pleine largeur (120 px de haut au total), qui coulent sur la section suivante.

**Desktop (1440 px)** : hauteur `min(100svh, 56rem)`, grille 12 colonnes. Colonnes 1 à 6 : ConeFan (360 px) aligné à gauche, kicker, H1 (2 lignes), chapeau (`--measure`), badge, boutons côte à côte. Colonnes 7 à 12 : photo 4:3 (largeur 640 px environ) rotation `2deg`, signature sous la photo. Mot géant décoratif « NEEX NA » en `--fs-mega`, couleur `--pg-wax` à 12 % d'opacité, derrière la photo (`aria-hidden`).

**Textes** :

Tableau 5 : textes du hero

| Clé | FR | EN |
|---|---|---|
| hero.kicker | Dalal ak jàmm à Popenguine | Dalal ak jàmm (welcome) to Popenguine |
| hero.title | Des glaces qui ont le goût d'ici. | Ice cream that tastes like here. |
| hero.lead | Nos glaces sont faites maison avec un simple objectif : le partage de savoureux goûts locaux. Bissap, baobab, café touba, tigg digge : en petites séries, pas trop sucrées. | We're a small batch ice-cream company with a simple mission: to make delicious ice-cream with locally-sourced, flavorful ingredients. Bissap, baobab, café touba, tigg digge: in small batches, never too sweet. |
| hero.cta.primary | Compose ton pot | Build your tub |
| hero.cta.secondary | Voir les parfums | See the flavors |
| hero.signature | Fait à Popenguine avec passion | Made in Popenguine with love |
| hero.photo.alt | Six boules de glace maison nappées de sirop de chocolat sur un plateau en bois, devant une illustration en wax jaune et rouge. | Six scoops of homemade ice cream drizzled with chocolate syrup on a wooden tray, in front of a yellow and red wax print illustration. |
| hero.mega | NEEX NA | NEEX NA |

**Interactifs** : 2 boutons, badge (non interactif, `role="status"` non requis, simple `<p>`).

**Animations** :

Tableau 6 : animations du hero

| Élément | Déclencheur | Propriétés | Durée | Easing | Reduced motion |
|---|---|---|---|---|---|
| Intro : 5 cornets `[data-intro-cone]` | `initMotion()` (après premier affichage) | `rotation` de 0 à l'angle final (`data-angle` : -68, -34, 0, 34, 68) autour du pivot `svgOrigin: "0 40"`, `scale` 0,6 à 1, `opacity` 0 à 1 | 900 ms chacun, décalage 60 ms, départ du centre vers l'extérieur | `back.out(1.6)` | état final affiché d'emblée |
| Intro : boules `[data-intro-scoop]` | même timeline, +200 ms | `scale` 0,4 à 1 (origine centre de la boule) | 700 ms | `elastic.out(1, 0.5)` | état final |
| Intro : losange `[data-intro-diamond]` | +900 ms | `scale` 0 à 1, `rotation` 0 à 45 | 400 ms | `back.out(2)` | état final |
| Intro : mot-symbole `[data-intro-word]` | +950 ms | `y` 24 à 0, `opacity` 0 à 1 | 500 ms | `expo.out` | état final |
| Fin d'intro | total 1,6 s, plafond 1,8 s | | | | |
| Passer l'intro | premier `pointerdown`, `keydown`, `wheel` ou `touchstart` | `timeline.progress(1)` | immédiat | | sans objet |
| Respiration des boules | après l'intro, tant que le hero est visible (ScrollTrigger `toggleActions: "play pause resume pause"`) | `scale` 1 à 1,03 en yoyo, décalage 0,4 s par boule | 2,4 s par demi-cycle | `sine.inOut` | aucune |
| Photo | scroll, scrub 0,6, de `top top` à `bottom top` | `yPercent` 0 à -8, `rotation` 2 à 0 (desktop) ou -2 à 0 (mobile) | liée au scroll | `none` | statique |
| Mot géant | même déclencheur | `xPercent` 0 à -10 | scroll | `none` | statique |
| Strates `[data-strata-layer]` | scroll, scrub 0,8, du bas du hero à l'entrée de la vitrine | `y` de 0 à -8, -16, -24, -32 px selon la couche (parallaxe) | scroll | `none` | statique |
| Coulures des strates `[data-drip]` | ScrollTrigger `start: "top 85%"`, une fois | `scaleY` 0 à 1 (origine haut), décalage aléatoire déterministe 0 à 240 ms ; puis goutte `[data-drop]` `y` 0 à 36 et `opacity` 1 à 0 | 900 ms, goutte 600 ms | `power3.in` | coulures affichées pleines, gouttes masquées |

Règle anti-flash : seuls les éléments `[data-intro]` sont masqués avant l'intro, via la classe `motion-pending` posée sur `<html>` par le script inline du `<head>` (voir 7.4). Le H1, le chapeau, les boutons et la photo ne sont jamais masqués.

### 2.4 Vitrine des parfums (Agent B)

**Objectif** : faire choisir. Chaque parfum a sa couleur, son bac, sa fiche ; le fond de la section prend la couleur du parfum survolé ou ouvert.

**Mobile (390 px)** : kicker, H2, intro, puis grille 2 colonnes (écart 12 px). Chaque carte : bouton plein (`<button popovertarget="fiche-{id}">`), contenant le `Tub` SVG (ratio 4:3), le nom (`--fs-lg` Fraunces) et l'étiquette de catégorie (pilule `--fs-xs`, fond `-tint`, texte `-deep`). Hauteur minimale de carte 168 px. La fiche s'ouvre en feuille basse (bottom sheet) : `position: fixed; inset: auto 0 0 0; max-height: 85svh`, coins supérieurs `--r-lg`, fond `-tint` du parfum, ombre `--shadow-sheet`.

**Desktop (1440 px)** : en-tête sur colonnes 1 à 7, grille 4 colonnes (écart 24 px) sur 12 colonnes. Au survol ou au focus d'une carte : la carte monte de 6 px et une boule sort du bac. La fiche est une carte centrée de 560 px de large, fond `-tint`, bordure encre 3 px, `--shadow-hard-lg`, avec un fond d'écran voilé (`::backdrop` encre à 40 %).

**Textes** :

Tableau 7 : textes de la vitrine

| Clé | FR | EN |
|---|---|---|
| flavors.kicker | Parfums maison | Homemade flavors |
| flavors.title | Les bacs du moment | What's in the tubs |
| flavors.lead | Touche un bac, on te sert une boule. Les parfums viennent d'ici : fleurs, fruits, feuilles et graines de la Petite Côte et d'ailleurs au Sénégal. La sélection du week-end est confirmée sur WhatsApp. | Tap a tub and we'll serve you a scoop. Our flavors come from here: flowers, fruit, leaves and seeds from the Petite Côte and across Senegal. The weekend selection is confirmed on WhatsApp. |
| flavors.tag.permanent | Toute l'année | Year-round |
| flavors.tag.seasonal | De saison | Seasonal |
| flavors.tag.event | Carte événement | Event menu |
| flavors.tag.special | Édition spéciale | Special edition |
| flavors.sheet.allergens | Allergènes (à confirmer) | Allergens (to be confirmed) |
| flavors.sheet.add | Ajouter à mon pot | Add to my tub |
| flavors.sheet.close | Fermer la fiche | Close |
| flavors.sheet.eventOnly | Servi lors de nos événements. Demande-nous s'il est au menu du week-end. | Served at our events. Ask us if it's on this weekend's menu. |
| flavors.sheet.added | Ajouté à ton pot ! | Added to your tub! |

Note : la phrase « fleurs, fruits, feuilles et graines » décrit les ingrédients listés dans le brief (hibiscus, baobab, kinkéliba, arachide, gingembre, café) ; ne pas l'enrichir.

**Données** : `src/data/flavors.json` (section 3). Ordre d'affichage par `order`. Les parfums à `orderable: false` affichent `flavors.sheet.eventOnly` à la place du bouton « Ajouter ».

**Interactifs** :
- Carte = `<button type="button" popovertarget="fiche-{id}" data-flavor="{id}" data-cursor="scoop">`.
- Fiche = `<div id="fiche-{id}" popover class="flavor-sheet" data-flavor-sheet="{id}" role="dialog" aria-labelledby="fiche-{id}-title">` contenant : grande `Scoop` (160 px), H3 nom, description, allergènes, bouton « Ajouter à mon pot » (`data-add-flavor="{id}"`), bouton fermer (`popovertarget="fiche-{id}" popovertargetaction="hide"`, 44 x 44, en haut à droite).
- « Ajouter à mon pot » : émet `pg:add-flavor` (voir 7.6), ferme la fiche, fait défiler en douceur vers `#commander` (`scrollIntoView({behavior: reduced ? 'auto' : 'smooth'})`), affiche le message `flavors.sheet.added` dans une région `aria-live="polite"` du composeur.
- Sans JS : la fiche s'ouvre et se ferme via Popover natif ; le bouton « Ajouter » est un lien `href="#commander"`.

**Animations** :

Tableau 8 : animations de la vitrine

| Élément | Déclencheur | Propriétés | Durée | Easing | Reduced motion |
|---|---|---|---|---|---|
| Fond de section | `pointerenter` ou `focus` d'une carte (desktop), ouverture de fiche (tous) ; retour au crème à la sortie de section | fondu croisé de deux calques `.flavor-bg__layer` : on peint la couleur `-tint` sur le calque caché puis `opacity` 0 à 1 sur lui et 1 à 0 sur l'autre | 560 ms | `power2.inOut` | changement instantané de couleur (sans fondu) |
| Entrée des cartes | ScrollTrigger `start: "top 80%"`, une fois, par rangée (`ScrollTrigger.batch`) | `y` 40 à 0, `opacity` 0 à 1, `rotation` -3 à 0 | 560 ms, décalage 60 ms | `expo.out` | visibles d'emblée |
| Survol carte (desktop) | `pointerenter` | carte `y` 0 à -6 ; boule `[data-tub-scoop]` `y` 12 à -18 et `scale` 0,6 à 1 | 320 ms | `back.out(1.7)` | aucune |
| Toucher carte | `pointerdown` | carte `scale` 1 à 0,96 puis retour | 120 ms aller, 320 ms retour | `power2.out` puis `back.out(2.6)` | aucune |
| Boule qui se forme | évènement `toggle` de la fiche (`newState === "open"`) | `Scoop` de la fiche : `scale` 0 à 1, `y` 40 à 0, `rotation` -12 à 0 | 700 ms | `back.out(1.7)` | visible d'emblée |
| Ouverture fiche mobile | `toggle` open | feuille `yPercent` 100 à 0 ; contenu `opacity` 0 à 1, `y` 16 à 0, décalage 60 ms | 450 ms | `expo.out` | apparition immédiate |
| Ouverture fiche desktop | `toggle` open | `scale` 0,94 à 1, `opacity` 0 à 1 | 320 ms | `back.out(1.7)` | immédiate |
| Fermeture | `beforetoggle` closed (animation de sortie jouée sur un clone ou acceptée sans animation) | `opacity` 1 à 0 | 200 ms | `power2.in` | immédiate |

Note d'implémentation : l'animation de fermeture d'un popover n'est pas interceptable proprement ; jouer la sortie via CSS `@starting-style` et `transition-behavior: allow-discrete` (opacity et transform uniquement) dans `interactive.css`, et réserver GSAP à l'ouverture. Dans les navigateurs qui ne gèrent pas `allow-discrete`, la fermeture est simplement instantanée.

### 2.5 Compose ton pot (Agent B)

Spécification complète en section 4. Textes et animations y figurent.

### 2.6 Coulures de transition (Agent B fournit, Agent A place)

`<DripDivider from="cream" to="sun" seed={2} />` entre les sections indiquées en 2.1. Le haut de la coulure a la couleur de la section du dessus, la bande déborde de 64 px (mobile) à 96 px (desktop) sur la section du dessous. Animation : identique aux coulures des strates (tableau 6, ligne « Coulures »).

### 2.7 Notre histoire (Agent A, motion Agent B)

**Objectif** : la désirabilité. Raconter small batch, le lieu, la fondatrice et le kola, sans rien inventer.

**Mobile (390 px)** : fond `--pg-cream-200`. Kicker, H2, puis carrousel horizontal natif : `display: flex; overflow-x: auto; scroll-snap-type: x mandatory; gap: 16px; padding-inline: var(--gutter)`. Chaque panneau : largeur 85vw, `scroll-snap-align: start`, carte crème, bordure encre 3 px, `--r-lg`, `--shadow-hard-md`, contenant une petite illustration (en-tête 120 px), un titre H3 et un paragraphe. Indication sous le carrousel : « Glisse pour lire la suite » avec une flèche. Points de pagination non requis.

**Desktop (1440 px)** : la section est épinglée et le défilement vertical fait avancer horizontalement la piste de 5 panneaux (chacun 520 px de large, 560 px de haut, écart 48 px), précédés d'un panneau titre de 480 px avec H2 en `--fs-2xl`. Sans JS ou en reduced motion : la piste reste un défilement horizontal natif avec scroll-snap (comme sur mobile, panneaux de 520 px), avec deux boutons « Précédent » et « Suivant » (44 px) qui appellent `scrollBy` (script `ui.ts` d'Agent A ; sans JS, ces boutons sont masqués via `.js` absent).

**Textes** :

Tableau 9 : textes du récit

| Clé | FR | EN |
|---|---|---|
| story.kicker | Notre histoire | Our story |
| story.title | Small batch, grand cœur | Small batch, big heart |
| story.hint | Glisse pour lire la suite | Swipe to keep reading |
| story.p1.title | Mai 2021 | May 2021 |
| story.p1.text | Le 16 mai 2021, Popenglace ouvre à Popenguine, sur la Petite Côte. L'idée est simple : faire de la glace avec des ingrédients locaux pleins de goût. | On 16 May 2021, Popenglace opened in Popenguine, on Senegal's Petite Côte. The idea was simple: make ice cream with local ingredients full of flavor. |
| story.p2.title | En petites séries | In small batches |
| story.p2.text | On prépare nos glaces en petites quantités, parfum par parfum. Résultat : des goûts francs, originaux, et des glaces pas trop sucrées. | We make our ice cream in small quantities, one flavor at a time. The result: bold, original flavors and ice cream that's never too sweet. |
| story.p3.title | Sous le grand arbre | Under the big tree |
| story.p3.text | On vous accueille dans notre jardin, à l'ombre d'un grand arbre. Les singes du quartier passent parfois jeter un œil à votre cornet. Neex na ! | We welcome you in our garden, in the shade of a big tree. The local monkeys sometimes drop by to check out your cone. Neex na! (it's delicious!) |
| story.p4.title | Une histoire de kola | A kola story |
| story.p4.text | Popenglace a été fondée par Ayesha Harruna Attah, romancière ghanéenne. Son livre Bitter Sweet: The Story of West Africa Through the Kola Nut (Hurst, décembre 2026) se termine sur un épilogue gourmand : « Mma Shetu's Kola Ice-cream ». Notre parfum kola en est le clin d'œil : demande-nous s'il est au menu. | Popenglace was founded by Ghanaian novelist Ayesha Harruna Attah. Her book Bitter Sweet: The Story of West Africa Through the Kola Nut (Hurst, December 2026) ends with a delicious epilogue: "Mma Shetu's Kola Ice-cream". Our kola flavor is a nod to it: ask us if it's on the menu. |
| story.p5.title | Fait ici, avec passion | Made here, with love |
| story.p5.text | Une maison fondée et dirigée par une femme, qui fait tout sur place à Popenguine. Fait à Popenguine avec passion. | A woman-founded, woman-led ice cream house that makes everything on site in Popenguine. Made in Popenguine with love. |
| story.prev | Précédent | Previous |
| story.next | Suivant | Next |

Le titre du livre est en `<cite>` dans les deux langues.

Illustrations des panneaux (composants d'Agent B, placés par A) : p1 `ConeFan` réduit (sans intro), p2 `Tub flavor="bissap"`, p3 `Scoop flavor="kenkeliba"` + 3 feuilles du sprite, p4 `Scoop flavor="kola"`, p5 `Pot` avec deux boules (`scoops={["baobab","tigg-digge"]}`).

**Attributs contractuels** : `<section data-hscroll>` ; piste `<div data-hscroll-track>` ; panneaux `<article data-hscroll-panel>` ; illustration de panneau `<div data-parallax="0.15">`.

**Animations** (motion.ts, uniquement si `gsap.matchMedia("(min-width: 64rem) and (prefers-reduced-motion: no-preference)")`) :

Tableau 10 : animations du récit

| Élément | Déclencheur | Propriétés | Durée | Easing | Reduced motion |
|---|---|---|---|---|---|
| Piste | ScrollTrigger `pin: true`, `start: "top top"`, `end: () => "+=" + (track.scrollWidth - innerWidth)`, `scrub: 1`, `invalidateOnRefresh: true` ; passer `overflow-x: visible` et désactiver le scroll-snap pendant l'épinglage (classe `is-pinned`) | `x` de 0 à `-(scrollWidth - innerWidth)` | liée au scroll | `none` | carrousel natif, aucun épinglage |
| Illustrations `[data-parallax]` | `containerAnimation` de la piste | `x` de 0 à `-(valeur x 200)` px | scroll | `none` | statique |
| Panneaux | `containerAnimation`, `start: "left 85%"`, une fois | `rotation` 4 à 0, `y` 30 à 0, `opacity` 0,4 à 1 | 560 ms | `expo.out` | statiques |
| Mobile | aucune animation pilotée par le scroll ; entrée de section via `data-reveal` | | | | |

### 2.8 Événements (Agent A)

**Objectif** : vendre les 3 formules, avec un bouton WhatsApp prérempli par formule.

**Mobile (390 px)** : fond `--pg-wax` avec motif `WaxPattern variant="dots"` à 14 % d'opacité, texte crème. Kicker, H2, intro. Trois cartes empilées (fond crème, texte encre, bordure encre 3 px, `--r-lg`, `--shadow-hard-md`). Chaque carte : nom de formule (H3), prix en Fraunces `--fs-xl`, liste de 3 à 4 points, bouton WhatsApp pleine largeur. La carte « Gourmande » porte une pastille « La plus gourmande » en `--pg-sun`. Sous les cartes : bloc « Compris dans toutes les formules » (liste) et bloc « La carte événement » (liste de parfums en puces colorées, couleur du parfum en pastille de 14 px).

**Desktop (1440 px)** : en-tête colonnes 1 à 6, 3 cartes côte à côte (4 colonnes chacune), carte Gourmande légèrement plus haute (`translateY(-16px)` statique). Les deux blocs d'information côte à côte sous les cartes (6 colonnes chacun).

**Textes** :

Tableau 11 : textes des événements

| Clé | FR | EN |
|---|---|---|
| events.kicker | Événements | Events |
| events.title | Popenglace s'invite à ta fête | Popenglace comes to your party |
| events.lead | Mariage, baptême, anniversaire ou séminaire : on arrive avec nos bacs, nos cornets maison et nos parfums d'ici, et on sert pendant 3 heures. | Wedding, naming ceremony, birthday or company retreat: we bring our tubs, homemade cones and local flavors, and serve for 3 hours. |
| events.simple.name | Formule Simple | Simple package |
| events.simple.price | 60 000 F CFA | 60,000 F CFA |
| events.simple.points | 2 saveurs ; 20 cornets maison ; pour environ 30 personnes | 2 flavors; 20 homemade cones; for about 30 guests |
| events.complete.name | Formule Complète | Complete package |
| events.complete.price | 120 000 F CFA | 120,000 F CFA |
| events.complete.points | 4 saveurs ; 40 cornets maison ; pour environ 60 personnes | 4 flavors; 40 homemade cones; for about 60 guests |
| events.gourmet.name | Formule Gourmande | Gourmet package |
| events.gourmet.price | 140 000 F CFA | 140,000 F CFA |
| events.gourmet.points | 4 saveurs ; 40 cornets maison ; 2 toppings | 4 flavors; 40 homemade cones; 2 toppings |
| events.gourmet.badge | La plus gourmande | The most indulgent |
| events.cta | Réserver sur WhatsApp | Book on WhatsApp |
| events.included.title | Compris dans toutes les formules | Included in every package |
| events.included.points | 3 h de service ; calebasses, cuillères et serviettes fournies ; transport inclus sur la Petite Côte | 3 hours of service; calabashes, spoons and napkins provided; transport included on the Petite Côte |
| events.included.note | Un accès à l'électricité est nécessaire sur place. | Access to electricity is required on site. |
| events.menu.title | La carte événement | The event menu |
| events.menu.lead | Konkoron, riz toasté, choco-bouye, café, tigg digge et un sorbet de fruit selon la saison. Toppings : sirop de chocolat, croustillant au millet, caramel. | Konkoron, toasted rice, choco-bouye, coffee, tigg digge and a fruit sorbet depending on the season. Toppings: chocolate syrup, millet crunch, caramel. |

Les points (`;`) sont rendus en `<ul>`. Les prix sont tirés de `src/data/site.json` (`events[].price`, nombre entier) et formatés avec `Intl.NumberFormat('fr-FR')` (espace fine insécable U+202F) ou `en-US`, suivis de « F CFA ».

Message WhatsApp par formule (FR) :
```
Bonjour Popenglace ! Je voudrais réserver la {formule} ({prix}) pour un événement.
Date : 
Lieu : 
Nombre d'invités : 
Jërëjëf !
```
(EN) :
```
Hello Popenglace! I'd like to book the {package} ({price}) for an event.
Date: 
Place: 
Number of guests: 
Jërëjëf (thank you)!
```

**Animations** : cartes `data-reveal-stagger` (entrée `y` 40 à 0, `opacity` 0 à 1, 560 ms, décalage 100 ms, `expo.out`, `start: "top 80%"`). Survol desktop d'une carte : `y` -6 et `rotation` -1deg, 320 ms, `back.out(1.7)` (CSS, dans `global.css` d'Agent A, sous `@media (hover: hover) and (prefers-reduced-motion: no-preference)`). Motif wax : `y` 0 à -40 px en scrub (attribut `data-parallax="0.1"` sur le calque motif). Reduced motion : tout statique.

### 2.9 Venir à Popenguine (Agent A)

**Objectif** : convertir le touriste de la Petite Côte : où, quand, comment venir, preuve sociale.

**Mobile (390 px)** : fond crème. Kicker, H2, `OpenBadge` grand format, carte d'infos (adresse, horaires, contact), boutons empilés pleine largeur : « Itinéraire Google Maps » (primaire), « Appeler », « WhatsApp », « E-mail ». Puis le bloc avis : note « 5,0 » en Fraunces `--fs-2xl`, 5 étoiles SVG `--pg-sun` avec contour encre, « sur Google, 16 avis », et 4 étiquettes de thèmes. Liens Instagram et Facebook (icônes 44 px).

**Desktop (1440 px)** : 2 colonnes. Gauche (6 colonnes) : kicker, H2, badge, carte d'infos, boutons en grille 2 x 2. Droite (6 colonnes) : grande illustration `Scoop` triple sur un cornet stylisé ou `Pot` (composant B) posée sur un disque jaune soleil de 420 px, puis le bloc avis.

Pas d'iframe Google Maps (poids et vie privée) ; lien externe uniquement.

**Textes** :

Tableau 12 : textes de la section Venir

| Clé | FR | EN |
|---|---|---|
| visit.kicker | Le jardin | The garden |
| visit.title | Venir à Popenguine | Visit us in Popenguine |
| visit.lead | Une pause fraîche entre deux baignades : on vous attend dans notre jardin, sous le grand arbre. | A cool break between two swims: we're waiting for you in our garden, under the big tree. |
| visit.place.label | Où | Where |
| visit.place.value | Popenguine, Petite Côte, Sénégal | Popenguine, Petite Côte, Senegal |
| visit.hours.label | Quand | When |
| visit.hours.value | Samedi et dimanche, de 14 h à 18 h | Saturday and Sunday, 2 pm to 6 pm |
| visit.contact.label | Contact | Contact |
| visit.btn.map | Itinéraire Google Maps | Directions on Google Maps |
| visit.btn.call | Appeler le +221 77 191 63 46 | Call +221 77 191 63 46 |
| visit.btn.whatsapp | Écrire sur WhatsApp | Message us on WhatsApp |
| visit.btn.mail | popenglace@gmail.com | popenglace@gmail.com |
| visit.reviews.score | 5,0 | 5.0 |
| visit.reviews.count | sur Google, 16 avis | on Google, 16 reviews |
| visit.reviews.lead | Ce que vous dites de nous | What you say about us |
| visit.reviews.tags | Parfums originaux ; Pas trop sucré ; Accueil chaleureux ; Le jardin et ses singes | Original flavors; Not too sweet; Warm welcome; The garden and its monkeys |
| visit.social.instagram | Popenglace sur Instagram | Popenglace on Instagram |
| visit.social.facebook | Popenglace sur Facebook | Popenglace on Facebook |

Liens : carte `https://www.google.com/maps/place/Popenglace/@14.5505564,-17.108303,17z` ; appel `tel:+221771916346` ; WhatsApp `waLink(t('wa.generic'))` ; e-mail `mailto:popenglace@gmail.com` ; `https://instagram.com/popenglace` ; `https://facebook.com/Popenglace`. Liens externes : `target="_blank" rel="noopener"` et texte caché « (nouvel onglet) / (opens in a new tab) ».

La note et le nombre d'avis viennent de `site.json` (`reviews.rating`, `reviews.count`) pour mise à jour facile. Ne pas les publier en JSON-LD (avis auto-déclarés).

**Animations** : `data-reveal` sur les blocs ; étoiles `data-reveal-stagger` avec `scale` 0 à 1, `rotation` -30 à 0, 400 ms, décalage 80 ms, `back.out(2)` (motion.ts gère la variante via `data-reveal="pop"`). Point vert du badge ouvert : pulsation CSS (voir 2.11). Reduced motion : statique.

### 2.10 Footer (Agent A)

**Mobile** : fond `--pg-cacao`, texte crème. Logo rond 72 px, signature, phrase de clôture, liens (navigation, contact, réseaux), sélecteur de langue, mentions. Espace bas supplémentaire de 72 px + `env(safe-area-inset-bottom)` pour ne pas être masqué par la barre de commande mobile.
**Desktop** : 4 colonnes (marque, navigation, contact, réseaux et langue), ligne de mentions en bas.

Tableau 13 : textes du footer

| Clé | FR | EN |
|---|---|---|
| footer.signature | Fait à Popenguine avec passion | Made in Popenguine with love |
| footer.bye | Jërëjëf d'être passé ! Ba ci kanam. | Jërëjëf (thank you) for stopping by! Ba ci kanam (see you soon). |
| footer.nav | Le site | The site |
| footer.contact | Contact | Contact |
| footer.follow | Nous suivre | Follow us |
| footer.legal | © {année} Popenglace. Glaces artisanales à Popenguine, Sénégal. | © {year} Popenglace. Small batch ice cream in Popenguine, Senegal. |
| footer.top | Retour en haut | Back to top |

Haut du footer : `DripDivider from="cream" to="cacao"` inversé (la coulure monte), fourni par B (`direction="up"`).

### 2.11 Badge d'ouverture `OpenBadge` (Agent A)

Composant `<OpenBadge lang size="sm|lg" />` rendu en `<p class="open-badge" data-open-badge data-state="static">`. Rendu statique (sans JS) : « Sam. et dim., 14 h à 18 h » / « Sat & Sun, 2 to 6 pm ». Le script `src/scripts/open-status.ts` calcule l'état à l'heure de Dakar (`Africa/Dakar`, UTC+0, sans heure d'été) via `Intl.DateTimeFormat('en-GB', { timeZone: 'Africa/Dakar', weekday: 'short', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' })`, et met à jour toutes les 60 s.

Tableau 14 : états du badge

| Condition (heure de Dakar) | data-state | FR | EN |
|---|---|---|---|
| samedi ou dimanche, 14:00 <= t < 18:00 | open | Ouvert maintenant, jusqu'à 18 h | Open now, until 6 pm |
| samedi ou dimanche, t < 14:00 | today | Ouvre aujourd'hui à 14 h | Opens today at 2 pm |
| samedi, t >= 18:00 | tomorrow | Ouvre demain à 14 h | Opens tomorrow at 2 pm |
| dimanche t >= 18:00, ou lundi à vendredi | saturday | Ouvre samedi à 14 h | Opens Saturday at 2 pm |

Les textes des 4 états sont passés en `data-text-open`, `data-text-today`, `data-text-tomorrow`, `data-text-saturday`. Visuel : pilule `--r-pill`, bordure encre 2 px, fond crème, pastille ronde 10 px à gauche (verte `--color-success` si ouvert, `--pg-laterite` sinon). Si ouvert, la pastille pulse : pseudo-élément `::after` `scale` 1 à 2,2 et `opacity` 0,6 à 0, 1,6 s, infini, `--ease-out` ; désactivé en reduced motion. Le texte n'est jamais porté par la seule couleur.

### 2.12 Barre de commande mobile (Agent A)

`<StickyOrderBar lang />` : uniquement sous 64rem. `position: fixed; bottom: 0; inset-inline: 0`, hauteur 64 px + `env(safe-area-inset-bottom)`, fond encre, bouton rose pleine largeur « Composer mon pot » (ancre `#commander`) et icône WhatsApp 44 px (lien `waLink`). Masquée (classe `is-hidden`, `transform: translateY(100%)`, transition 320 ms `--ease-out`) quand le hero ou la section commande est visible (IntersectionObserver dans `src/scripts/ui.ts`). Sans JS : toujours visible. Textes : « Composer mon pot » / « Build my tub » ; libellé icône « Commander sur WhatsApp » / « Order on WhatsApp ».

### 2.13 Boutons qui fondent (contrat A et B)

Agent A fournit `<Button href variant="primary|secondary|ghost|whatsapp" size="md|lg" icon? external?>` rendant :

```html
<a class="btn btn--primary" data-melt data-cursor="scoop" href="...">
  <span class="btn__label">Compose ton pot</span>
  <span class="btn__drip" aria-hidden="true"></span>
</a>
```

Styles de base (A, `global.css`) : hauteur minimale 52 px (`size="lg"`) ou 44 px (`md`), padding 0 24 px, `--r-pill`, bordure encre 3 px, `--shadow-hard-sm`, police corps 650. `primary` : fond `--color-action-bg`, texte `--color-action-text`. `secondary` : fond crème, texte encre. `ghost` : transparent, texte courant. `whatsapp` : comme primary avec icône WhatsApp SVG 20 px. Appui (`:active`) : `transform: translate(2px, 3px)` et ombre nulle, 120 ms.

Effet de fonte (B, `motion.css`) : `.btn__drip` est positionné en bas du bouton (`position: absolute; inset: auto 12% -14px 12%; height: 18px`), dessiné en CSS par 3 gouttes (`radial-gradient` de la couleur de fond du bouton), `transform: scaleY(0); transform-origin: top`. Au survol ou au focus visible : `scaleY(1)`, 320 ms, `--ease-melt` ; retour 200 ms `--ease-out`. Sous `@media (hover: hover) and (prefers-reduced-motion: no-preference)` uniquement. La bordure et l'ombre ne bougent pas. Le bouton doit avoir `position: relative; overflow: visible`.

### 2.14 Curseur cuillère (Agent B)

Uniquement si `(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)` et pas `(forced-colors: active)`. motion.ts injecte `<div class="spoon-cursor" aria-hidden="true">` (SVG section 5.6) dans `<body>`, `position: fixed; top: 0; left: 0; pointer-events: none; z-index: var(--z-cursor)`. Suivi via `gsap.quickTo(el, "x", { duration: 0.25, ease: "power3" })` et idem pour `y`, point chaud = bout de la cuillère (décalage -6 px, -6 px). Classe `has-spoon` sur `<html>` : `cursor: none` sur `body`, mais `cursor: text` conservé sur `input, textarea, select` et `cursor: auto` sur `[contenteditable]`. Au survol de `[data-cursor="scoop"]` : cuillère `scale` 1 à 1,35 et `rotation` -35 à -15, la petite boule de la cuillère `[data-spoon-scoop]` `scale` 0 à 1 et prend la couleur `--cursor-flavor` (lue sur l'élément survolé via `data-flavor`, sinon `--pg-rose`) ; 320 ms, `back.out(1.7)`. `mousedown` : `rotation` +12, 120 ms. Masqué (`opacity` 0) quand la souris quitte la fenêtre.

### 2.15 Apparitions génériques (contrat A et B)

Agent A pose ces attributs dans ses sections, Agent B les anime dans motion.ts :

Tableau 15 : attributs d'apparition

| Attribut | Effet | Paramètres |
|---|---|---|
| `data-reveal` | `y` 32 à 0, `opacity` 0 à 1 | 700 ms, `expo.out`, `start: "top 85%"`, une fois |
| `data-reveal="pop"` | `scale` 0 à 1, `rotation` -30 à 0 | 400 ms, `back.out(2)` |
| `data-reveal-stagger` (sur le parent) | ses enfants directs comme `data-reveal`, décalés | 80 ms entre enfants |
| `data-parallax="0.15"` | `y` de 0 à `-(valeur x 100)` px en scrub (ou `x` dans le récit desktop) | scrub 0,6 |

Règle : à l'initialisation, un élément déjà dans le viewport (`getBoundingClientRect().top < innerHeight`) n'est pas masqué ni animé. Les éléments sont masqués par `gsap.set` au moment de l'init, jamais par CSS (le contenu reste visible sans JS).

---

## 3. Fiches parfums : `src/data/flavors.json` (Agent B)

Contenu exact. Les champs `_todo` signalent ce que la cliente doit confirmer. Les codes d'allergènes sont traduits par `src/i18n/interactive.ts` : `milk` lait / milk, `egg` œuf / egg, `peanut` arachide / peanut, `gluten` gluten (blé) / gluten (wheat), `soy` soja / soy.

```json
{
  "_todo": "Descriptions, catégories, disponibilités et allergènes à faire valider par Popenglace avant mise en production. Les couleurs reprennent les tokens --flavor-*.",
  "flavors": [
    {
      "id": "konkoron",
      "order": 1,
      "name": { "fr": "Konkoron", "en": "Konkoron" },
      "kind": "permanent",
      "menus": ["shop", "event"],
      "orderable": true,
      "color": "#E9A84C", "deep": "#7A4A12", "tint": "#FCEBD0",
      "glyph": "konkoron",
      "description": {
        "fr": "Le parfum signature de la maison, présent en boutique comme en événement. Laisse-toi surprendre, et demande-nous son secret.",
        "en": "Our house signature, served both in the garden and at events. Let it surprise you, then ask us for its secret."
      },
      "allergens": ["milk", "egg"],
      "allergensConfirmed": false,
      "_todo": "Ingrédient principal du konkoron à décrire par la cliente ; couleur à ajuster selon la vraie teinte."
    },
    {
      "id": "kenkeliba",
      "order": 2,
      "name": { "fr": "Kenkeliba", "en": "Kenkeliba" },
      "kind": "permanent",
      "menus": ["shop"],
      "orderable": true,
      "color": "#A8C46A", "deep": "#3F5A1C", "tint": "#EEF4DC",
      "glyph": "kenkeliba",
      "description": {
        "fr": "Les feuilles de kinkéliba, l'infusion du petit matin, version glacée : herbacée, douce, étonnante.",
        "en": "Kinkeliba leaves, Senegal's morning infusion, turned into ice cream: herbal, gentle and surprising."
      },
      "allergens": ["milk", "egg"],
      "allergensConfirmed": false
    },
    {
      "id": "cafe-touba",
      "order": 3,
      "name": { "fr": "Café touba", "en": "Café Touba" },
      "kind": "permanent",
      "menus": ["shop", "event"],
      "orderable": true,
      "color": "#8A5A3B", "deep": "#4A2A1E", "tint": "#F1E2D6",
      "glyph": "cafe",
      "description": {
        "fr": "Le café épicé au poivre de Guinée qu'on boit à chaque coin de rue, en boule bien serrée.",
        "en": "The Guinea pepper spiced coffee sold on every street corner, packed into a scoop."
      },
      "allergens": ["milk", "egg"],
      "allergensConfirmed": false,
      "_todo": "Vérifier si le « café » de la carte événement est bien le café touba."
    },
    {
      "id": "bissap",
      "order": 4,
      "name": { "fr": "Bissap", "en": "Bissap (hibiscus)" },
      "kind": "permanent",
      "menus": ["shop"],
      "orderable": true,
      "color": "#C8193C", "deep": "#8E0F2B", "tint": "#FBDDE3",
      "glyph": "bissap",
      "description": {
        "fr": "Fleurs d'hibiscus infusées : un rouge éclatant, une pointe acidulée, toute la fraîcheur du jus de bissap.",
        "en": "Steeped hibiscus flowers: a bright red, a tangy edge and all the freshness of bissap juice."
      },
      "allergens": ["milk", "egg"],
      "allergensConfirmed": false,
      "_todo": "Préciser s'il s'agit d'une glace ou d'un sorbet (allergènes différents)."
    },
    {
      "id": "baobab",
      "order": 5,
      "name": { "fr": "Baobab", "en": "Baobab" },
      "kind": "permanent",
      "menus": ["shop"],
      "orderable": true,
      "color": "#EADBC0", "deep": "#6B5A3A", "tint": "#F7F0E3",
      "glyph": "baobab",
      "description": {
        "fr": "La pulpe de bouye, le fruit du baobab : crémeuse, légèrement acidulée, comme un bon jus de bouye bien frais.",
        "en": "Bouye, the pulp of the baobab fruit: creamy, lightly tangy, like a glass of ice-cold bouye juice."
      },
      "allergens": ["milk", "egg"],
      "allergensConfirmed": false
    },
    {
      "id": "tigg-digge",
      "order": 6,
      "name": { "fr": "Tigg digge", "en": "Tigg digge (peanut)" },
      "kind": "permanent",
      "menus": ["shop", "event"],
      "orderable": true,
      "color": "#C98A55", "deep": "#6E3F1C", "tint": "#F6E4D2",
      "glyph": "arachide",
      "description": {
        "fr": "La pâte d'arachide du mafé passe au dessert : ronde, grillée, généreuse.",
        "en": "The peanut paste of mafé goes dessert: rich, roasted and generous."
      },
      "allergens": ["peanut", "milk", "egg"],
      "allergensConfirmed": false
    },
    {
      "id": "gingembre",
      "order": 7,
      "name": { "fr": "Gingembre", "en": "Ginger" },
      "kind": "permanent",
      "menus": ["shop"],
      "orderable": true,
      "color": "#F2CF6B", "deep": "#7A5A00", "tint": "#FDF3D3",
      "glyph": "gingembre",
      "description": {
        "fr": "Du gingembre qui pique juste ce qu'il faut, comme un bon jus de gingembre maison.",
        "en": "Ginger with just the right kick, like a good glass of homemade ginger juice."
      },
      "allergens": ["milk", "egg"],
      "allergensConfirmed": false
    },
    {
      "id": "riz-toaste",
      "order": 8,
      "name": { "fr": "Riz toasté", "en": "Toasted rice" },
      "kind": "event",
      "menus": ["event"],
      "orderable": false,
      "color": "#E8D3A8", "deep": "#6F5528", "tint": "#F8EFDD",
      "glyph": "riz",
      "description": {
        "fr": "Des grains de riz dorés à la poêle pour une glace aux notes de noisette, douce et réconfortante.",
        "en": "Pan-toasted rice grains for a nutty, mellow and comforting ice cream."
      },
      "allergens": ["milk", "egg"],
      "allergensConfirmed": false
    },
    {
      "id": "choco-bouye",
      "order": 9,
      "name": { "fr": "Choco-bouye", "en": "Choco-bouye" },
      "kind": "event",
      "menus": ["event"],
      "orderable": false,
      "color": "#5A3324", "deep": "#3A1F15", "tint": "#EBDDD5",
      "glyph": "chocolat",
      "description": {
        "fr": "Le chocolat rencontre la bouye : un duo fondant et acidulé qu'on ne trouve qu'ici.",
        "en": "Chocolate meets bouye (baobab pulp): a melting, tangy duo you'll only find here."
      },
      "allergens": ["milk", "egg", "soy"],
      "allergensConfirmed": false
    },
    {
      "id": "sorbet-saison",
      "order": 10,
      "name": { "fr": "Sorbet de saison", "en": "Seasonal sorbet" },
      "kind": "seasonal",
      "menus": ["shop", "event"],
      "orderable": true,
      "color": "#FF8A4C", "deep": "#9A3A0B", "tint": "#FFE5D6",
      "glyph": "fruit",
      "description": {
        "fr": "Le fruit du moment, choisi selon la saison. Demande-nous ce qui est au bac ce week-end.",
        "en": "The fruit of the moment, picked with the seasons. Ask us what's in the tub this weekend."
      },
      "allergens": [],
      "allergensConfirmed": false
    },
    {
      "id": "kola",
      "order": 11,
      "name": { "fr": "Kola", "en": "Kola" },
      "kind": "special",
      "menus": ["shop"],
      "orderable": true,
      "color": "#B5562A", "deep": "#6B2A10", "tint": "#F6DCCD",
      "glyph": "kola",
      "description": {
        "fr": "La noix de kola, amère puis douce, en clin d'œil au livre Bitter Sweet. Une édition spéciale : demande-nous si elle est au menu.",
        "en": "Kola nut, bitter then sweet, a nod to the book Bitter Sweet. A special edition: ask us if it's on the menu."
      },
      "allergens": ["milk", "egg"],
      "allergensConfirmed": false,
      "_todo": "Disponibilité réelle du parfum kola à confirmer (servi en dégustation le 19/12/2026)."
    }
  ]
}
```

Affichage des allergènes dans la fiche : « Allergènes (à confirmer) : lait, œuf ». Liste vide : « Aucun allergène majeur identifié (à confirmer) » / « No major allergen identified (to be confirmed) ». Quand `allergensConfirmed` passera à `true`, le libellé devient « Allergènes : » / « Allergens: ».

---

## 4. Module « Compose ton pot » (Agent B)

### 4.1 Principe

Le visiteur compose un ou plusieurs pots (jusqu'à 6), choisit le mode de remise et le jour, saisit son prénom, puis ouvre WhatsApp avec un message prérempli vers `https://wa.me/221771916346?text=...`. Rien n'est payé sur le site ; aucun prix n'est inventé. La logique fonctionnelle est dans `src/scripts/order.ts` (indépendant de motion.ts) ; le module reste entièrement utilisable si motion.ts ne se charge pas ou en reduced motion.

### 4.2 Données : `src/data/order.json` (Agent B)

```json
{
  "_todo": "Formats, contenances, prix des pots, prix des toppings, frais de livraison et jours de livraison à confirmer par Popenglace. Tant qu'un prix vaut null, le site affiche « Prix confirmé sur WhatsApp ».",
  "whatsappNumber": "221771916346",
  "currency": "F CFA",
  "maxPots": 6,
  "formats": [
    { "id": "petit", "scoops": 1, "label": { "fr": "Petit pot", "en": "Small tub" }, "price": null, "_todo": "prix et contenance" },
    { "id": "moyen", "scoops": 2, "label": { "fr": "Pot moyen", "en": "Medium tub" }, "price": null, "_todo": "prix et contenance" },
    { "id": "grand", "scoops": 3, "label": { "fr": "Grand pot", "en": "Large tub" }, "price": null, "_todo": "prix et contenance" }
  ],
  "defaultFormat": "moyen",
  "toppings": [
    { "id": "chocolat", "label": { "fr": "Sirop de chocolat", "en": "Chocolate syrup" }, "color": "#3A1F15", "price": null, "allergens": ["milk", "soy"] },
    { "id": "millet", "label": { "fr": "Croustillant au millet", "en": "Millet crunch" }, "color": "#E8C46A", "price": null, "allergens": ["gluten"] },
    { "id": "caramel", "label": { "fr": "Caramel", "en": "Caramel" }, "color": "#C9822B", "price": null, "allergens": ["milk"] }
  ],
  "fulfillment": [
    { "id": "retrait", "label": { "fr": "Retrait à Popenguine", "en": "Pick up in Popenguine" }, "towns": [], "fee": null },
    { "id": "zone1", "label": { "fr": "Livraison zone 1", "en": "Delivery zone 1" }, "towns": ["Popenguine", "Ndayane", "Guéréo", "Kirène"], "fee": null, "_todo": "frais zone 1" },
    { "id": "zone2", "label": { "fr": "Livraison zone 2", "en": "Delivery zone 2" }, "towns": ["Somone", "Ngaparou", "Saly", "Toubab Dialaw"], "fee": null, "_todo": "frais zone 2" }
  ],
  "days": ["sat", "sun"],
  "daysOffered": 4,
  "slot": { "from": "14:00", "to": "18:00" },
  "_todoDays": "Confirmer que les livraisons se font aussi le samedi et le dimanche, de 14 h à 18 h."
}
```

### 4.3 Structure et layout

Section `<section id={id} class="composer" data-composer>`, fond `--pg-rose-100`.

**Mobile (390 px)** : kicker, H2, intro. Puis un `<form class="composer__form" novalidate>` en 5 étapes empilées (`<fieldset>` + `<legend>` numérotée dans un rond encre 32 px) :

1. **Taille** : 3 radios stylés en cartes horizontales défilantes (chaque carte 140 x 120 px : mini `Pot` SVG avec 1, 2 ou 3 boules fantômes, libellé, « 1 boule », prix ou « Prix sur WhatsApp »). Défaut : `moyen`.
2. **Parfums** : liste des parfums `orderable: true` en puces (`<button type="button" data-flavor="{id}">`, sans `aria-pressed` puisqu'un toucher ajoute une boule à chaque fois) disposées en flex-wrap, chaque puce 44 px de haut minimum : pastille boule 24 px couleur du parfum + nom. Toucher une puce ajoute une boule de ce parfum ; une même saveur peut être ajoutée plusieurs fois. Sous la liste : rangée des boules choisies (chips supprimables « Bissap ✕ », bouton `aria-label="Retirer la boule bissap"`).
3. **Toppings** : 3 cases à cocher en puces (facultatif, 0 à 3).
4. **Remise** : 3 radios en cartes verticales (Retrait à Popenguine ; Livraison zone 1 avec la liste des villes en petit ; Livraison zone 2 idem). Si livraison : champ texte « Lieu de livraison » requis. Puis sélecteur du jour (radios en puces : les 4 prochains samedis et dimanches) et rappel « Créneau de 14 h à 18 h, confirmé sur WhatsApp ».
5. **Prénom** : champ texte requis (`autocomplete="given-name"`, 40 caractères max). Puis champ « Une précision ? » facultatif (`textarea`, 200 caractères max, 3 lignes).

Récapitulatif mobile : barre collante en bas de la section (`position: sticky; bottom: 0`, au dessus de la barre de commande globale qui est masquée pendant cette section) de 88 px : `PotPreview` 72 px à gauche, compteur « 2/3 boules », nombre de pots si plus d'un, bouton primaire « Envoyer sur WhatsApp ». Un bouton secondaire « Ajouter un autre pot » se trouve sous l'étape 3.

**Desktop (1440 px)** : grille 12 colonnes. Colonnes 1 à 7 : en-tête et formulaire. Colonnes 8 à 12 : panneau collant (`position: sticky; top: calc(var(--header-h) + 24px)`) : grand `PotPreview` 280 px, compteur, liste des pots déjà ajoutés (carte compacte par pot avec bouton « Modifier » et « Retirer »), mention prix, bouton « Envoyer ma commande sur WhatsApp », mention de réassurance.

### 4.4 Textes

Tableau 16 : textes du composeur

| Clé | FR | EN |
|---|---|---|
| order.kicker | Précommande WhatsApp | WhatsApp pre-order |
| order.title | Compose ton pot | Build your tub |
| order.lead | Choisis ta taille, tes parfums et ton topping : on prépare ton message WhatsApp, tu n'as plus qu'à appuyer sur Envoyer. | Pick your size, flavors and topping: we'll write your WhatsApp message, all you have to do is hit Send. |
| order.step1 | Ta taille | Your size |
| order.scoops.one | 1 boule | 1 scoop |
| order.scoops.many | {n} boules | {n} scoops |
| order.step2 | Tes parfums | Your flavors |
| order.step2.help | Touche un parfum pour ajouter une boule, jusqu'à {max}. | Tap a flavor to add a scoop, up to {max}. |
| order.step2.full | Ton pot est plein ! Retire une boule ou choisis une plus grande taille. | Your tub is full! Remove a scoop or pick a bigger size. |
| order.remove | Retirer la boule {parfum} | Remove the {flavor} scoop |
| order.step3 | Un topping ? | Any topping? |
| order.step3.help | Facultatif, autant que tu veux. | Optional, as many as you like. |
| order.addPot | Ajouter un autre pot | Add another tub |
| order.potN | Pot {n} | Tub {n} |
| order.edit | Modifier | Edit |
| order.delete | Retirer ce pot | Remove this tub |
| order.step4 | Retrait ou livraison | Pick up or delivery |
| order.zone.towns | {villes} | {towns} |
| order.address | Lieu de livraison (quartier, repère) | Delivery place (area, landmark) |
| order.day | Quel jour ? | Which day? |
| order.slot | Créneau de 14 h à 18 h, confirmé sur WhatsApp. | Between 2 pm and 6 pm, confirmed on WhatsApp. |
| order.step5 | Ton prénom | Your first name |
| order.note | Une précision ? (facultatif) | Anything else? (optional) |
| order.counter | {n}/{max} boules | {n}/{max} scoops |
| order.price | Prix confirmé sur WhatsApp | Price confirmed on WhatsApp |
| order.send | Envoyer ma commande sur WhatsApp | Send my order on WhatsApp |
| order.send.short | Envoyer sur WhatsApp | Send on WhatsApp |
| order.reassure | Rien n'est payé ici : Popenglace te confirme le prix, le créneau et la disponibilité des parfums sur WhatsApp. | Nothing is paid here: Popenglace confirms the price, time slot and flavor availability on WhatsApp. |
| order.err.scoops | Ajoute au moins une boule. | Add at least one scoop. |
| order.err.address | Indique le lieu de livraison. | Tell us where to deliver. |
| order.err.name | Dis-nous ton prénom. | Tell us your first name. |
| order.err.day | Choisis un jour. | Pick a day. |
| order.err.maxPots | 6 pots maximum par message. Pour plus, écris-nous directement. | 6 tubs max per message. For more, message us directly. |
| order.noscript | Notre formulaire a besoin de JavaScript. Pas de souci : écris-nous directement sur WhatsApp. | Our form needs JavaScript. No worries: message us directly on WhatsApp. |
| order.opened | WhatsApp s'ouvre avec ton message. Jërëjëf ! | WhatsApp is opening with your message. Jërëjëf (thank you)! |

Libellés de jour : `Intl.DateTimeFormat(lang === 'fr' ? 'fr-FR' : 'en-GB', { weekday: 'long', day: 'numeric', month: 'long', timeZone: 'Africa/Dakar' })`, par exemple « samedi 26 décembre » / « Saturday 26 December ». Calcul des 4 jours : à partir de la date du jour à Dakar ; inclure aujourd'hui s'il s'agit d'un samedi ou d'un dimanche et qu'il est avant 17:00 à Dakar.

### 4.5 Règles fonctionnelles

- État : `{ pots: Pot[], current: Pot, fulfillment: 'retrait'|'zone1'|'zone2', address: string, day: string (ISO yyyy-mm-dd), name: string, note: string }` avec `Pot = { format: 'petit'|'moyen'|'grand', scoops: string[] /* ids, ordre d'ajout */, toppings: string[] }`.
- Ajouter une boule quand `scoops.length === format.scoops` : refus, message `order.step2.full` dans la région `aria-live`, et animation « pot plein » (4.7).
- Réduire la taille sous le nombre de boules : retirer les boules en trop en partant de la dernière, annoncer la suppression.
- « Ajouter un autre pot » : valide le pot courant (au moins 1 boule), le pousse dans `pots`, réinitialise `current` au format par défaut. Désactivé à 6 pots (`order.err.maxPots`).
- Envoi : la commande = `pots` + `current` s'il contient au moins 1 boule. Validation dans l'ordre : boules, jour, lieu (si livraison), prénom. En cas d'erreur : focus sur le premier champ fautif, message d'erreur relié par `aria-describedby`, `aria-invalid="true"`.
- Nettoyage des saisies : `trim()`, remplacement des retours à la ligne par des espaces dans prénom et lieu, longueur maximale (40, 120, 200).
- Ouverture : `window.open(url, '_blank', 'noopener')` ; si bloqué (retour `null`), `location.href = url`.
- Persistance : `sessionStorage` clé `pg-order-v1` (restaure l'état après rechargement), effacée après envoi.
- Écoute de `pg:add-flavor` (depuis la vitrine) : ajoute une boule au pot courant, mêmes règles.
- Sans JS : le formulaire est masqué (`.js .composer__form` visible, sinon `hidden` via CSS `html:not(.js) .composer__form { display: none }`), et un bloc `<noscript>` affiche `order.noscript` + un bouton WhatsApp avec `wa.generic`.

### 4.6 Gabarit exact du message WhatsApp

Construction : `const url = 'https://wa.me/221771916346?text=' + encodeURIComponent(message)`. Lignes séparées par `\n`. Pas de lignes vides en trop : une ligne vide entre les blocs.

Gabarit FR :

```
Bonjour Popenglace ! 🍦
Je suis {prenom}, je voudrais précommander :

Pot {i} : {format} ({n} boule|boules)
• Parfums : {parfums}
• Toppings : {toppings|aucun}

Remise : {remise}
Lieu de livraison : {lieu}            (ligne présente seulement si livraison)
Jour souhaité : {jour}, entre 14 h et 18 h
Précision : {note}                    (ligne présente seulement si note non vide)

Pouvez-vous me confirmer le prix total{, les frais de livraison} et la disponibilité des parfums ? Jërëjëf !
```

Gabarit EN :

```
Hello Popenglace! 🍦
I'm {name}, I'd like to pre-order:

Tub {i}: {format} ({n} scoop|scoops)
• Flavors: {flavors}
• Toppings: {toppings|none}

Pick up / delivery: {fulfillment}
Delivery place: {address}             (only if delivery)
Preferred day: {day}, between 2 pm and 6 pm
Note: {note}                          (only if note)

Could you confirm the total price{, the delivery fee} and flavor availability? Jërëjëf!
```

Règles de remplissage :
- Le bloc « Pot » est répété pour chaque pot, séparé par une ligne vide.
- `{parfums}` : noms dans la langue de la page, en minuscules pour le FR sauf « Café touba », regroupés par parfum dans l'ordre de première apparition, avec multiplicateur si répété : `bissap x2, baobab`.
- `{toppings}` : libellés en minuscules séparés par des virgules (`caramel, croustillant au millet`), sinon `aucun` / `none`.
- `{remise}` : `Retrait à Popenguine` ; ou `Livraison zone 1 (Popenguine, Ndayane, Guéréo, Kirène)` ; ou `Livraison zone 2 (Somone, Ngaparou, Saly, Toubab Dialaw)`. EN : `Pick up in Popenguine`, `Delivery zone 1 (...)`, `Delivery zone 2 (...)`.
- `{, les frais de livraison}` / `{, the delivery fee}` : présent seulement en livraison.
- `{jour}` : libellé long du jour (4.4).
- Si un prix ou des frais deviennent connus (non `null`), ajouter après le dernier pot la ligne `Total indicatif : {montant} F CFA` / `Estimated total: {amount} F CFA` ; tant qu'un seul élément vaut `null`, ne rien afficher.

Exemple FR attendu (test unitaire de référence) :

```
Bonjour Popenglace ! 🍦
Je suis Awa, je voudrais précommander :

Pot 1 : Pot moyen (2 boules)
• Parfums : bissap, baobab
• Toppings : caramel

Pot 2 : Grand pot (3 boules)
• Parfums : tigg digge x2, Café touba
• Toppings : aucun

Remise : Livraison zone 2 (Somone, Ngaparou, Saly, Toubab Dialaw)
Lieu de livraison : Saly, près de la poste
Jour souhaité : samedi 26 décembre, entre 14 h et 18 h

Pouvez-vous me confirmer le prix total, les frais de livraison et la disponibilité des parfums ? Jërëjëf !
```

Message générique `wa.generic` (header, barre mobile, section Venir, noscript) : FR « Bonjour Popenglace ! Je voudrais passer une commande. Jërëjëf ! » ; EN « Hello Popenglace! I'd like to place an order. Jërëjëf (thank you)! ».

Fonction partagée (Agent A, `src/lib/whatsapp.ts`) :

```ts
export const WA_NUMBER = '221771916346';
export function waLink(text: string): string {
  return `https://wa.me/${WA_NUMBER}?text=${encodeURIComponent(text)}`;
}
```

Agent B construit le message dans `src/scripts/order-message.ts` (fonction pure `buildOrderMessage(state, lang, data): string`, testable avec Node) et appelle `waLink`.

### 4.7 Animations du composeur

Tableau 17 : animations du composeur

| Élément | Déclencheur | Propriétés | Durée | Easing | Reduced motion |
|---|---|---|---|---|---|
| Boule ajoutée dans `PotPreview` | évènement `pg:scoop-added` | boule du slot : `y` -140 à 0, `scaleX` 0,9 à 1, `scaleY` 1,1 à 1 ; à l'impact (dernier 20 %) écrasement `scaleY` 0,82 / `scaleX` 1,14 puis retour 1 | chute 520 ms `power2.in`, rebond 380 ms `back.out(2.6)` | | apparition immédiate (opacity 0 à 1 en 0 ms) |
| Boules du dessous | même évènement, à l'impact | `y` 0 à 4 à 0 | 300 ms | `back.out(2.6)` | aucune |
| Compteur `[data-counter]` | changement de valeur | `scale` 1 à 1,35 à 1, `rotation` 0 à -6 à 0 | 600 ms | `elastic.out(1, 0.45)` | texte mis à jour sans animation |
| Puce parfum touchée | `pointerdown` | `scale` 1 à 0,92 à 1 ; petite boule fantôme (clone 24 px) qui vole de la puce vers le `PotPreview` (`x`, `y` calculés, `scale` 1 à 0,5, `opacity` 1 à 0) | 120 ms + vol 500 ms | `power2.out` + `power2.in` | pas de vol |
| Retrait d'une boule | `pg:scoop-removed` | boule : `scale` 1 à 0, `rotation` 0 à 25, `opacity` 1 à 0 ; boules au dessus redescendent de un cran (`y`) | 300 ms, descente 400 ms | `back.in(1.7)` puis `back.out(1.7)` | immédiat |
| Topping coché | `pg:topping-changed` | calque topping `[data-topping="{id}"]` : `opacity` 0 à 1, `scaleY` 0 à 1 (origine haut) ; millet : grains `y` -30 à 0 avec décalage 30 ms | 450 ms | `power3.in` puis `back.out(2)` pour les grains | apparition immédiate |
| Changement de taille | `pg:format-changed` | pot `scale` 0,85 / 1 / 1,1 selon le format | 450 ms | `back.out(1.7)` | immédiat |
| Pot plein (refus) | ajout refusé | pot `rotation` 0, -6, 6, -3, 0 | 400 ms | `power1.inOut` | aucune, message seul |
| Pot ajouté à la liste | « Ajouter un autre pot » | `PotPreview` `scale` 1 à 0,4, `x` vers la liste, `opacity` 1 à 0 ; nouvelle carte de pot `y` 20 à 0, `opacity` 0 à 1 ; nouveau pot vide `scale` 0,6 à 1 | 500 ms | `power2.inOut`, `expo.out`, `back.out(1.7)` | immédiat |
| Envoi | clic « Envoyer » valide | bouton `scale` 1 à 0,94 à 1 ; 6 confettis boules (`Scoop` 16 px, couleurs des parfums choisis) `x`/`y` en éventail, `rotation`, `opacity` 1 à 0 | 700 ms | `expo.out` | aucun confetti |
| Erreur | validation échouée | champ fautif `x` 0, -8, 8, -4, 0 | 300 ms | `power1.inOut` | aucune |

Les évènements internes `pg:scoop-added` etc. sont émis par order.ts sur l'élément `[data-composer]` (voir 7.6), et motion.ts s'y abonne. Si motion.ts n'est pas chargé, order.ts affiche directement l'état final (les boules sont des éléments SVG dont `order.ts` met à jour `data-flavor`, `fill` via `style="--scoop: var(--flavor-x)"` et `hidden`).

---

## 5. Illustrations SVG originales (Agent B)

Style commun : contour `stroke: var(--pg-ink)` de 3 unités (2 pour les petits éléments), `stroke-linecap: round; stroke-linejoin: round`, aplats francs, une seule lumière (reflet blanc à 45 % d'opacité en haut à gauche), une ombre interne en couleur `-deep` à 25 % en bas à droite. Pas de dégradés complexes, pas de filtres SVG (coût de rendu). Toutes les illustrations sont des composants Astro produisant du SVG inline, `aria-hidden="true"` et `focusable="false"` sauf mention. La couleur d'un parfum est injectée par la propriété CSS `--scoop`, `--scoop-deep` sur l'élément racine (valeurs lues dans flavors.json).

### 5.1 Bac de glace vu de dessus : `Tub.astro`

Props : `flavor: string`, `withScoop?: boolean` (boule cachée pour l'effet de survol), `class?`.
- `viewBox="0 0 160 120"`.
- Bac inox : `rect x=4 y=4 width=152 height=112 rx=14`, `fill: var(--pg-steel)`, contour 3.
- Rebord intérieur : `rect x=12 y=12 width=136 height=96 rx=9`, `fill: var(--pg-steel-600)`, sans contour.
- Glace : chemin à bord ondulé inscrit dans le rebord (de x=16 à x=144, y=16 à y=104), bord supérieur en 5 ondulations douces (`Q` alternés de 4 unités d'amplitude), `fill: var(--scoop)`, contour 2.
- Sillons de cuillère : 3 arcs `path` (par exemple `M30 60 Q70 40 120 58`, `M28 78 Q74 62 128 80`, `M40 94 Q80 84 118 96`), `stroke: var(--scoop-deep)`, `stroke-width: 3`, `opacity: .35`, sans remplissage.
- Glyphe d'ingrédient (5.7) : `<use href="#ing-{glyph}">` en x=112 y=20, 28 x 28.
- Si `withScoop` : un `<g data-tub-scoop>` contenant une `Scoop` réduite (48 x 44) centrée en (80, 56), `opacity: 0` par défaut via CSS desktop survol (animée par motion.ts).

### 5.2 Boule : `Scoop.astro`

Props : `flavor: string`, `size?: number` (largeur en px, défaut 120), `texture?: 'none'|'specks'|'swirl'` (défaut d'après le parfum : `specks` pour tigg-digge, cafe-touba, riz-toaste, choco-bouye ; `swirl` si topping chocolat ; sinon `none`).
- `viewBox="0 0 120 110"`.
- Corps : `path` d'une sphère légèrement aplatie, centre (60, 52), rayon 44 en x et 40 en y, dont le bas est une collerette de 7 festons : de (16, 62) à (104, 62) une suite de 7 arcs `a 6.3 7 0 0 0 12.6 0` décalés en y de 0 à 6 alternativement, refermée par le haut par deux courbes `C` vers (60, 10). `fill: var(--scoop)`, contour 3.
- Ombre : croissant en bas à droite (`path` de (70, 86) à (100, 50), épaisseur max 10), `fill: var(--scoop-deep)`, `opacity: .25`.
- Reflet : `ellipse cx=42 cy=34 rx=13 ry=8 transform="rotate(-28 42 34)"`, `fill: #fff`, `opacity: .45`.
- Texture `specks` : 6 cercles r=1,8 à des positions fixes (30,46) (52,30) (74,40) (88,60) (46,64) (66,72), `fill: var(--scoop-deep)`, `opacity: .5`.
- Texture `swirl` : `path` `M24 40 C40 52 58 30 78 44 S100 46 98 58`, `stroke: #3A1F15`, `stroke-width: 6`, sans remplissage, puis une coulure (5.3, petite) qui part de (96, 58).
- Origine de transformation recommandée : `transform-box: fill-box; transform-origin: 50% 90%` (écrasement réaliste au contact).

### 5.3 Coulures : `DripDivider.astro` et `StrataDrip.astro`

`DripDivider` props : `from: 'cream'|'cream-200'|'sun'|'rose-100'|'wax'|'cacao'`, `to` (même liste, couleur de fond de l'élément porteur), `seed: number` (1 à 9, détermine le motif), `direction?: 'down'|'up'`.
- Élément racine `<div class="drip-divider" style="background: var(--to-color)">` contenant un SVG `viewBox="0 0 1440 120" preserveAspectRatio="xMidYMin slice"`, hauteur 64 px mobile, 96 px desktop. `direction="up"` applique `scale: 1 -1` sur le SVG.
- Bande supérieure : `rect x=0 y=0 width=1440 height=24` couleur `from`.
- Bord ondulé : `path` de (0,24) à (1440,24) en 12 ondulations (`Q` amplitude 8), même couleur.
- Coulures : 9 gouttes `<g data-drip>` à des x déterminés par une table fixe par `seed` (exemple seed 1 : 90, 260, 410, 600, 720, 880, 1010, 1190, 1330 ; décaler chaque table de `seed x 37` modulo 1440 pour les autres seeds), largeurs w de 18 à 34, longueurs h de 40 à 96 (table fixe, pas de `Math.random` au rendu). Chaque goutte : `M{x-w/2},20 L{x-w/2},{h-w/2} A{w/2},{w/2} 0 0 0 {x+w/2},{h-w/2} L{x+w/2},20 Z`, `transform-box: fill-box; transform-origin: 50% 0`.
- Gouttelette : `<circle data-drop cx={x} cy={h+10} r={w/4}>` sous 3 des 9 coulures, `opacity: 0` par défaut via `.motion-ready` seulement (sans JS : visible, statique).
- Pas de contour encre sur les coulures (plus liquide), sauf 2 reflets blancs `rect` arrondis de 4 x 14 à 40 % dans les deux plus longues.

`StrataDrip variant="hero"` : 4 strates superposées (de haut en bas : `--pg-laterite`, `--flavor-gingembre`, `--pg-rose`, `--pg-cream`), chacune un `path` pleine largeur au bord supérieur ondulé (6 ondulations, amplitude 10 à 18, phases différentes), hauteur 30 unités, `<g data-strata-layer="1..4">`. La dernière strate (crème) porte 7 coulures `data-drip` qui débordent sur la vitrine. `viewBox="0 0 1440 160" preserveAspectRatio="xMidYMax slice"`, hauteur 96 px mobile, 140 px desktop.

### 5.4 Pot : `Pot.astro` et `PotPreview.astro`

`Pot` props : `scoops?: string[]` (0 à 3 ids), `toppings?: string[]`, `size?: number` (défaut 200).
- `viewBox="0 -70 200 290"`.
- Gobelet : `path M30 92 L170 92 L152 206 Q150 214 140 214 L60 214 Q50 214 48 206 Z`, `fill: var(--pg-cream)`, contour 4.
- Bande décor : zone entre y=128 et y=176 découpée au gobelet (`clipPath` du gobelet), `fill: url(#wax-dots)` (5.8) sur fond `--pg-wax`.
- Losange de marque : `rect` 16 x 16 centré (100, 152) tourné de 45 degrés, `fill: var(--pg-ink)`, sur un disque crème r=16.
- Rebord : `rect x=22 y=80 width=156 height=18 rx=9`, `fill: var(--pg-cream-200)`, contour 4.
- Emplacements de boules (`<g data-slot="0|1|2">`, chacun contenant une `Scoop`) : slot 0 centre (100, 72) largeur 112 ; slot 1 centre (100, 28) largeur 100 ; slot 2 centre (100, -12) largeur 88. Ordre de dessin dans le SVG : slot 2 en premier, puis slot 1, puis slot 0, puis le rebord, qui recouvre le bas du slot 0 (la boule paraît posée dans le pot).
- Toppings (`<g data-topping="chocolat|caramel|millet">`, au dessus de la boule la plus haute, position recalculée par translation selon le nombre de boules) : chocolat = zigzag `path M54 0 L72 14 L88 -2 L104 16 L122 0 L140 12` épaisseur 7 couleur `#3A1F15` + 2 coulures courtes ; caramel = même tracé décalé, couleur `#C9822B`, épaisseur 6 ; millet = 12 cercles r=2,5 `#E8C46A` contour 1,5 dispersés sur la calotte.
- Cuillère plantée (facultative, `withSpoon`) : cuillère en bois 5.6 agrandie, tournée de 20 degrés, plantée dans la boule du haut.

`PotPreview` (composant interactif) : un `Pot` avec 3 slots toujours présents dans le DOM, les vides en `hidden`, plus un compteur `<output data-counter>`. Les slots vides affichent une boule fantôme en pointillé (`stroke-dasharray: 6 6`, sans remplissage, `opacity: .4`) uniquement dans les cartes de format de l'étape 1.

### 5.5 Éventail des cornets : `ConeFan.astro`

Props : `intro?: boolean` (ajoute les attributs `data-intro*`), `withWord?: boolean` (affiche le mot-symbole raster dessous).
- `viewBox="-260 -230 520 300"`.
- Pivot commun : (0, 40), emplacement du losange : `rect` 22 x 22 centré en (0, 40) tourné de 45 degrés, `fill: var(--pg-ink)`, `data-intro-diamond`.
- Un cornet (dessiné vertical, pointe vers le bas, pointe en (0, 6)) : cône `path M-28 -64 L28 -64 L0 6 Z`, `fill: var(--pg-wafer)`, contour 3 ; quadrillage gaufré : 4 lignes parallèles dans chaque diagonale, `stroke: #B8843F`, épaisseur 2, découpées par `clipPath` du cône ; boule : cercle centre (0, -100) r=40, `fill: var(--scoop)`, contour 3, avec reflet (ellipse 12 x 7 à (-14, -116), blanc 45 %) et `data-intro-scoop` ; glyphe d'ingrédient centré (0, -104), 40 x 40.
- Les 5 cornets, de gauche à droite comme sur le logo : gingembre (-68°), kenkeliba (-34°), bissap (0°), café touba (34°), tigg digge (68°). Chaque `<g data-intro-cone data-angle="{angle}" transform="rotate({angle} 0 40)">`. Les cornets à ±68° sont en plus décalés de 10 unités vers le bas (`translate(0 10)` avant la rotation) pour retrouver l'arc du logo.
- Mot-symbole : `<img src={wordmark} width="440" height="88" alt="" data-intro-word>` sous le SVG (dimension d'affichage 220 x 44 mobile, 300 x 60 desktop).
- Pour l'intro, GSAP anime la rotation de 0 à `data-angle` avec `svgOrigin: "0 40"` : l'état initial « tous empilés au centre » est donc `rotation: 0` puis l'éventail s'ouvre.

### 5.6 Cuillère curseur : `SpoonCursor` (SVG inline injecté par motion.ts)

- `viewBox="0 0 48 48"`, affichage 40 x 40.
- Cuilleron : `ellipse cx=13 cy=13 rx=10 ry=7.5 transform="rotate(45 13 13)"`, `fill: var(--pg-wood)`, contour 2.
- Manche : `path M19 19 L42 42` épaisseur 5, `stroke: var(--pg-wood)` puis le même chemin en épaisseur 7 encre dessous (contour simulé), bouts arrondis.
- Mini boule `[data-spoon-scoop]` : `circle cx=12 cy=12 r=7`, `fill: var(--cursor-flavor, var(--pg-rose))`, contour 2, `transform: scale(0)` au repos, `transform-origin: 12px 12px`.
- Point chaud : (6, 6). Rotation de repos : 0 (le dessin est déjà incliné).

### 5.7 Glyphes d'ingrédients : `IngredientSprite.astro`

Un seul `<svg width="0" height="0" style="position:absolute" aria-hidden="true">` inclus une fois dans `HomePage` (par A, juste après `<body>`), contenant des `<symbol id="ing-{glyph}" viewBox="0 0 40 40">`, tous en trait encre 2 et aplats :
- `ing-gingembre` : rhizome = 3 ellipses jointes en chaîne (12 x 8, 10 x 7, 9 x 6) en `--pg-wafer`, petites stries.
- `ing-kenkeliba` : tige courbe + 3 paires de feuilles en ellipses pointues vert `#5E8C2A`, nervure centrale.
- `ing-bissap` : fleur d'hibiscus, 5 pétales (cercles r=8 disposés à 72°) `#E0224A`, cœur r=3 jaune, pistil ligne + 3 points.
- `ing-cafe` : 2 grains de café (ellipses 12 x 16) cacao avec sillon en S.
- `ing-arachide` : cacahuète en 8 (deux cercles r=8 et r=7 joints), `--pg-wafer`, quadrillage de points.
- `ing-baobab` : fruit ovale allongé (26 x 14) vert grisé `#9AA77A` velouté (5 points clairs), tige courbe.
- `ing-kola` : noix en deux lobes (deux demi ellipses accolées) `#B5562A`, ligne de séparation.
- `ing-riz` : 5 grains (ellipses 4 x 9) disposés en éventail, crème doré.
- `ing-chocolat` : carré de chocolat 22 x 22 avec 4 alvéoles, cacao, une goutte de bouye (cercle crème) posée dessus.
- `ing-fruit` : tranche de fruit ronde (cercle r=14) orange avec 8 segments et peau plus foncée.
- `ing-konkoron` : étoile douce à 6 branches arrondies `#E9A84C` avec spirale centrale (glyphe générique en attendant la confirmation de l'ingrédient).

### 5.8 Motifs wax : `WaxPattern.astro`

Définit dans un SVG caché deux `<pattern>` réutilisables : `wax-dots` (24 x 24 unités : cercle r=3 `--pg-sun` en (6,6), cercle r=1,6 `--pg-laterite` en (18,14), cercle r=1,2 `--pg-cream` en (12,20)) et `wax-flower` (64 x 64 : fleur à 8 pétales ronds r=7 cacao `#5A2316` autour d'un cœur r=5, sur fond transparent). Prop `variant="dots|flower"` pour rendre aussi un calque décoratif `<svg class="wax-layer" data-parallax="0.1">` plein cadre (`position: absolute; inset: 0`) rempli du motif à l'opacité passée en prop.

---

## 6. SEO et partage

### 6.1 Balises

Tableau 18 : balises par page

| Balise | `/` (fr) | `/en/` (en) |
|---|---|---|
| `<html lang>` | `fr` | `en` |
| `<title>` | Popenglace, glaces artisanales à Popenguine sur la Petite Côte | Popenglace, small batch ice cream in Popenguine, Senegal |
| meta description | Glaces maison aux saveurs locales : bissap, baobab, café touba, tigg digge. Ouvert samedi et dimanche de 14 h à 18 h à Popenguine. Précommande sur WhatsApp. | Homemade ice cream with local flavors: bissap, baobab, café Touba, peanut. Open Saturday and Sunday, 2 to 6 pm, in Popenguine. Pre-order on WhatsApp. |
| canonical | `https://popenglace.com/` | `https://popenglace.com/en/` |
| hreflang | `fr` vers `/`, `en` vers `/en/`, `x-default` vers `/` | identiques |
| `og:type` | `website` | `website` |
| `og:site_name` | Popenglace | Popenglace |
| `og:title` | Popenglace, des glaces qui ont le goût d'ici | Popenglace, ice cream that tastes like here |
| `og:description` | Glaces artisanales en petites séries à Popenguine. Précommande sur WhatsApp, retrait ou livraison sur la Petite Côte. | Small batch ice cream in Popenguine. Pre-order on WhatsApp, pick up or delivery on the Petite Côte. |
| `og:url` | canonical | canonical |
| `og:image` | `https://popenglace.com/og/og.jpg` | identique |
| `og:image:width` / `height` | 1200 / 630 | 1200 / 630 |
| `og:image:alt` | Six boules de glace Popenglace sur un plateau en bois, fond wax jaune et rouge | Six scoops of Popenglace ice cream on a wooden tray, yellow and red wax background |
| `og:locale` | `fr_FR` (alternate `en_US`) | `en_US` (alternate `fr_FR`) |
| `twitter:card` | `summary_large_image` | `summary_large_image` |
| `theme-color` | `#FFC21A` | `#FFC21A` |
| icônes | `/favicon.svg` (losange encre sur rond rose), `/favicon.ico` 32 px, `/apple-touch-icon.png` 180 px (logo rond sur fond crème) | identiques |

`astro.config.mjs` : `site: 'https://popenglace.com'`. Les URL absolues (canonical, og) pointent vers le domaine de production même pendant la recette trycloudflare (c'est voulu). `public/robots.txt` : `User-agent: *`, `Allow: /`, `Sitemap: https://popenglace.com/sitemap-index.xml`. Sitemap via `@astrojs/sitemap` avec i18n `{ defaultLocale: 'fr', locales: { fr: 'fr-SN', en: 'en' } }`.

### 6.2 Image Open Graph

Générée par `scripts/build-images.mjs` (Agent A, lancé en `prebuild`) avec sharp : `waffle.jpg` redimensionné à 1200 px de large (hauteur 926), recadré au centre à 1200 x 630 (`resize(1200, 630, { fit: 'cover', position: 'centre' })`, ce qui conserve les visages et le plateau de boules), puis composition du logo rond `logo_round.png` redimensionné à 170 px en `top: 18, left: 1012` (zone jaune vide en haut à droite). Sortie `public/og/og.jpg`, JPEG qualité 82, mozjpeg, poids cible inférieur à 200 Ko.

### 6.3 JSON-LD (dans `<head>`, `<script type="application/ld+json">`)

Contenu exact pour `/` ; pour `/en/`, remplacer `url`, `description` et `inLanguage` comme indiqué.

```json
{
  "@context": "https://schema.org",
  "@type": "IceCreamShop",
  "@id": "https://popenglace.com/#shop",
  "name": "Popenglace",
  "url": "https://popenglace.com/",
  "inLanguage": "fr",
  "description": "Glacier artisanal en petites séries à Popenguine, sur la Petite Côte du Sénégal. Glaces maison aux ingrédients locaux : bissap, baobab, kenkeliba, café touba, tigg digge, gingembre.",
  "slogan": "Fait à Popenguine avec passion",
  "logo": "https://popenglace.com/logo-512.png",
  "image": ["https://popenglace.com/og/og.jpg"],
  "telephone": "+221771916346",
  "email": "popenglace@gmail.com",
  "foundingDate": "2021-05-16",
  "founder": { "@type": "Person", "name": "Ayesha Harruna Attah" },
  "servesCuisine": ["Glaces artisanales", "Sorbets"],
  "currenciesAccepted": "XOF",
  "address": {
    "@type": "PostalAddress",
    "addressLocality": "Popenguine",
    "addressRegion": "Thiès",
    "addressCountry": "SN"
  },
  "geo": { "@type": "GeoCoordinates", "latitude": 14.5505564, "longitude": -17.108303 },
  "hasMap": "https://www.google.com/maps/place/Popenglace/@14.5505564,-17.108303,17z",
  "openingHoursSpecification": [
    {
      "@type": "OpeningHoursSpecification",
      "dayOfWeek": ["https://schema.org/Saturday", "https://schema.org/Sunday"],
      "opens": "14:00",
      "closes": "18:00"
    }
  ],
  "areaServed": [
    { "@type": "City", "name": "Popenguine" },
    { "@type": "City", "name": "Ndayane" },
    { "@type": "City", "name": "Guéréo" },
    { "@type": "City", "name": "Kirène" },
    { "@type": "City", "name": "Somone" },
    { "@type": "City", "name": "Ngaparou" },
    { "@type": "City", "name": "Saly" },
    { "@type": "City", "name": "Toubab Dialaw" }
  ],
  "potentialAction": {
    "@type": "OrderAction",
    "target": "https://wa.me/221771916346",
    "deliveryMethod": ["http://purl.org/goodrelations/v1#DeliveryModePickUp", "http://purl.org/goodrelations/v1#DeliveryModeOwnFleet"]
  },
  "sameAs": [
    "https://instagram.com/popenglace",
    "https://facebook.com/Popenglace",
    "https://www.google.com/maps/place/Popenglace/@14.5505564,-17.108303,17z"
  ]
}
```

Pour `/en/` : `"url": "https://popenglace.com/en/"`, `"inLanguage": "en"`, `"description": "Small batch ice cream shop in Popenguine, on Senegal's Petite Côte. Homemade ice cream with local ingredients: bissap, baobab, kinkeliba, café Touba, peanut, ginger."`, `"slogan": "Made in Popenguine with love"`, `"servesCuisine": ["Artisanal ice cream", "Sorbets"]`. Ne pas ajouter `aggregateRating`, `priceRange` ni `streetAddress` (inconnus ou non éligibles). `logo-512.png` : généré par le script d'images depuis `logo_round.png` (512 x 512, fond transparent).

---

## 7. Plan technique

### 7.1 Dépôt et commandes

Racine du projet : `/home/claude/popenglace/site`. Gestionnaire : npm. Node 20 ou plus.

Tableau 19 : dépendances

| Paquet | Version | Type | Rôle |
|---|---|---|---|
| `astro` | `^5` | dépendance | générateur statique, `astro:assets` |
| `@astrojs/sitemap` | `^3` | dépendance | sitemap i18n |
| `gsap` | `^3.13` | dépendance | GSAP core + ScrollTrigger (importés depuis `gsap` et `gsap/ScrollTrigger`) |
| `@fontsource-variable/fraunces` | `^5` | dépendance | police titres (axe SOFT via `full.css`) |
| `@fontsource-variable/bricolage-grotesque` | `^5` | dépendance | police texte |
| `sharp` | `^0.33` | dépendance de dev | images, og, mot-symbole |
| `typescript` | `^5` | dépendance de dev | contrôle des types (`astro check` optionnel) |

Aucun framework UI (pas de React, Vue, Svelte, Tailwind). Aucun autre plugin GSAP que ScrollTrigger.

Scripts `package.json` : `"prebuild": "node scripts/build-images.mjs"`, `"dev": "astro dev"`, `"build": "astro build"`, `"preview": "astro preview --host"`, `"test:message": "node --experimental-strip-types scripts/test-order-message.mjs"`, `"budget": "node scripts/check-budget.mjs"`.

`astro.config.mjs` :

```js
import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';
export default defineConfig({
  site: 'https://popenglace.com',
  base: '/',
  trailingSlash: 'always',
  output: 'static',
  build: { format: 'directory', inlineStylesheets: 'auto', assets: '_astro' },
  i18n: { defaultLocale: 'fr', locales: ['fr', 'en'], routing: { prefixDefaultLocale: false } },
  integrations: [sitemap({ i18n: { defaultLocale: 'fr', locales: { fr: 'fr-SN', en: 'en' } } })],
  image: { service: { entrypoint: 'astro/assets/services/sharp' } },
  prefetch: false,
  compressHTML: true
});
```

Mise en ligne de recette (sur le PC Windows du client, dans le dossier contenant `dist/`) : `npx serve dist -l 8080` puis `cloudflared tunnel --url http://localhost:8080`. Le site doit fonctionner servi à la racine, sans réécriture serveur : liens internes `/`, `/en/`, ancres `#...`, `404.html` présent.

### 7.2 Structure des fichiers et propriété

Tableau 20 : fichiers d'Agent A (fondations et sections)

| Fichier | Contenu |
|---|---|
| `package.json`, `package-lock.json`, `astro.config.mjs`, `tsconfig.json`, `.gitignore` | configuration (A seul installe les dépendances, y compris `gsap`) |
| `scripts/build-images.mjs` | og.jpg, logo-512.png, apple-touch-icon.png, favicon.ico, mot-symbole (7.5) |
| `scripts/check-budget.mjs` | contrôle des budgets sur `dist/` (section 8) |
| `public/robots.txt`, `public/favicon.svg` | fichiers statiques |
| `public/og/og.jpg`, `public/logo-512.png`, `public/apple-touch-icon.png`, `public/favicon.ico` | générés |
| `src/assets/waffle.jpg`, `src/assets/logo_round.png`, `src/assets/cones_line.png` | copies des sources |
| `src/assets/generated/wordmark-ink.png`, `wordmark-cream.png` | générés |
| `src/data/site.json` | contacts, horaires, liens, formules événement, avis |
| `src/i18n/ui.ts` | textes des sections d'A (tableaux 4, 5, 9, 11, 12, 13, badge, barre mobile, SEO, `wa.generic`) |
| `src/lib/i18n.ts` | `type Lang = 'fr' \| 'en'`, `t(lang, key)`, `localeHref(lang)`, `sectionIds(lang)` |
| `src/lib/whatsapp.ts` | `WA_NUMBER`, `waLink()` |
| `src/lib/format.ts` | `formatPrice(n, lang)` |
| `src/layouts/BaseLayout.astro` | `<html>`, `<head>` (Seo, JsonLd, polices, script inline), `<body>`, chargement de motion.ts |
| `src/components/HomePage.astro` | assemblage des sections (ordre 2.1) |
| `src/components/layout/Header.astro`, `Footer.astro`, `LangSwitch.astro`, `StickyOrderBar.astro`, `Seo.astro`, `JsonLd.astro` | |
| `src/components/ui/Button.astro`, `OpenBadge.astro`, `SectionHeading.astro`, `Icon.astro` | `Icon` : whatsapp, phone, mail, map, instagram, facebook, menu, close, arrow |
| `src/components/sections/Hero.astro`, `Story.astro`, `Events.astro`, `Visit.astro` | sections d'A |
| `src/scripts/open-status.ts` | badge d'ouverture |
| `src/scripts/ui.ts` | barre mobile, boutons précédent et suivant du récit |
| `src/styles/tokens.css`, `src/styles/global.css` | tokens, reset, base, layout, composants d'A |
| `src/pages/index.astro`, `src/pages/en/index.astro`, `src/pages/404.astro` | pages |
| `site/NOTES_AGENT_A.md` | décisions et écarts |

Tableau 21 : fichiers d'Agent B (interactions)

| Fichier | Contenu |
|---|---|
| `src/data/flavors.json` | section 3 |
| `src/data/order.json` | section 4.2 |
| `src/i18n/interactive.ts` | textes tableaux 7 et 16, libellés d'allergènes |
| `src/components/interactive/FlavorShowcase.astro` | section vitrine complète |
| `src/components/interactive/FlavorCard.astro`, `FlavorSheet.astro` | carte et fiche |
| `src/components/interactive/OrderComposer.astro` | section commande complète |
| `src/components/interactive/PotPreview.astro` | aperçu animé |
| `src/components/svg/Tub.astro`, `Scoop.astro`, `Pot.astro`, `ConeFan.astro`, `DripDivider.astro`, `StrataDrip.astro`, `IngredientSprite.astro`, `WaxPattern.astro`, `Stars.astro` | illustrations (`Stars` : 5 étoiles de la section Venir) |
| `src/scripts/motion.ts` | tout GSAP : intro, header, reveals, parallaxes, coulures, récit horizontal, vitrine, composeur, curseur |
| `src/scripts/order.ts` | logique du composeur |
| `src/scripts/order-message.ts` | `buildOrderMessage()` pure |
| `scripts/test-order-message.mjs` | test Node de l'exemple 4.6 |
| `src/styles/interactive.css` | styles vitrine, fiches, composeur (couche `interactive`) |
| `src/styles/motion.css` | boutons qui fondent, curseur, états `motion-pending` et `motion-ready`, `@starting-style` (couche `motion`) |
| `site/NOTES_AGENT_B.md` | décisions et écarts |

Règles de cohabitation : chaque agent n'écrit que ses fichiers. Si un agent a besoin d'une modification dans un fichier de l'autre, il l'écrit dans ses notes sous « Demande à A » ou « Demande à B » et contourne localement si possible. Si le dépôt est sous git : chaque agent fait `git add` de ses chemins uniquement, jamais `git add -A`, `reset`, `rebase`, `stash` ni `checkout` de fichiers de l'autre. Seul A lance `npm install`. B ne modifie jamais `package.json`.

### 7.3 Séquence de démarrage

1. **A, étape 0 (squelette, prioritaire)** : `package.json` avec toutes les dépendances, `npm install`, `astro.config.mjs`, `tsconfig.json`, `tokens.css` complet, `global.css` minimal, `src/lib/*`, `src/i18n/ui.ts` (clés présentes), `site.json`, `BaseLayout.astro`, `HomePage.astro` qui importe déjà les composants de B, pages FR et EN. Puis `npm run build` doit réussir dès que les stubs de B existent.
2. **B, immédiatement et en parallèle (avant toute autre tâche)** : créer les stubs de tous les composants et scripts du tableau 21 référencés par A, avec la signature exacte de props (7.6) et un rendu minimal (`<section id={id}><h2>…</h2></section>` pour les sections, `<svg/>` vide pour les illustrations, `export function initMotion(){}` pour motion.ts). Ces fichiers n'ont besoin d'aucun fichier d'A pour exister.
3. Fichiers que **B peut créer et terminer sans attendre A** : `flavors.json`, `order.json`, `interactive.ts`, tous les `src/components/svg/*`, `order-message.ts` et son test, `interactive.css`, `motion.css`, la logique `order.ts`. B lit `tokens.css` dès qu'il existe ; d'ici là, il utilise les noms de variables de la section 1, qui sont figés.
4. Fichiers de B **qui dépendent d'A** : `motion.ts` final (a besoin des attributs posés dans Hero, Story, Events, Visit, Header) et l'intégration visuelle des sections interactives dans la page (a besoin de `BaseLayout`, `global.css`, `Button`). B consomme `Button.astro`, `waLink`, `t()` et `site.json` en lecture seule.
5. A importe dans ses sections les composants SVG de B (`ConeFan`, `StrataDrip`, `DripDivider`, `Scoop`, `Tub`, `Pot`, `WaxPattern`, `Stars`, `IngredientSprite`) selon les props du tableau 22, sans les modifier.
6. Recette croisée : A lance `npm run build`, `npm run budget` ; B lance `npm run test:message` ; les deux vérifient la section 8.

### 7.4 Chargement des scripts (contrat A et B)

Script inline dans `<head>` de `BaseLayout` (A), avant les feuilles de style, sans module :

```html
<script is:inline>
  (function () {
    var d = document.documentElement;
    d.classList.add('js');
    if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      d.classList.add('motion-pending');
      setTimeout(function () { d.classList.remove('motion-pending'); }, 2500);
    }
  })();
</script>
```

CSS (B, `motion.css`) : `.motion-pending [data-intro] { opacity: 0; }` uniquement. Rien d'autre n'est masqué avant le JS.

Chargement de GSAP en fin de `<body>` (A, dans `BaseLayout`) :

```html
<script>
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const start = () => import('../scripts/motion').then((m) => m.initMotion({ reduced }));
  if (document.readyState === 'complete') {
    ('requestIdleCallback' in window) ? requestIdleCallback(start, { timeout: 1200 }) : setTimeout(start, 200);
  } else {
    addEventListener('load', () => ('requestIdleCallback' in window) ? requestIdleCallback(start, { timeout: 1200 }) : setTimeout(start, 200), { once: true });
  }
</script>
<script>import '../scripts/open-status'; import '../scripts/ui';</script>
```

`OrderComposer.astro` (B) inclut lui même `<script>import '../../scripts/order';</script>` (chargé normalement, non différé par l'idle). `motion.ts` (B) exporte `initMotion({ reduced }: { reduced: boolean }): void`, qui à son début retire `motion-pending` et ajoute `motion-ready` sur `<html>`, enregistre ScrollTrigger, et en mode `reduced` n'installe que les comportements sans mouvement (fond de vitrine instantané, état final du composeur).

Feuilles de style : `BaseLayout` importe dans cet ordre `@fontsource-variable/fraunces/full.css`, `@fontsource-variable/bricolage-grotesque/index.css`, `../styles/tokens.css`, `../styles/global.css`, `../styles/motion.css`. Les composants interactifs de B importent `../../styles/interactive.css`. Toutes les règles sont dans leur `@layer` respectif (déclaré dans `tokens.css`).

### 7.5 Images (Agent A)

- Hero : `<Picture src={waffle} formats={['avif','webp']} widths={[400, 640, 800, 1100]} sizes="(min-width: 64rem) 45vw, calc(100vw - 40px)" quality={55} loading="eager" fetchpriority="high" decoding="async" alt={t('hero.photo.alt')} />`, dimensions intrinsèques fournies (pas de CLS). Le fichier AVIF 800 px doit peser 120 Ko au plus (sinon baisser `quality` à 48).
- Logo header : `<Image src={logo} widths={[88, 112]} sizes="(min-width: 64rem) 56px, 44px" formats webp, loading="eager"`. Footer : 72 px, `loading="lazy"`.
- Mot-symbole (script `build-images.mjs`) : `sharp('logo_round.png').extract({ left: 52, top: 300, width: 430, height: 86 })`, conversion en masque (niveaux de gris, `negate`, seuil doux) utilisé comme canal alpha d'un aplat `#1F0E08` (`wordmark-ink.png`) et d'un aplat `#FFF6E6` (`wordmark-cream.png`), 430 x 86 px puis affichés via `<Image>` en WebP. Vérifier visuellement que le mot entier « POPENGLACE » est présent et que le losange n'y figure pas.
- `cones_line.png` : utilisé uniquement en motif décoratif du footer (WebP 556 px, `loading="lazy"`, `opacity: .12`, inversé en crème par `filter: invert(1)` interdit car coûteux : générer plutôt une version crème avec sharp, `cones-line-cream.webp`).
- Aucune autre image bitmap. Toutes les autres illustrations sont en SVG inline.

### 7.6 Contrats d'interface

Tableau 22 : composants de B consommés par A (props exactes)

| Composant | Props | Rendu racine |
|---|---|---|
| `FlavorShowcase` | `lang: Lang`, `id: string` | `<section id={id} class="flavors" data-flavor-showcase aria-labelledby="{id}-title">` |
| `OrderComposer` | `lang: Lang`, `id: string` | `<section id={id} class="composer" data-composer aria-labelledby="{id}-title">` |
| `ConeFan` | `intro?: boolean = false`, `withWord?: boolean = false`, `class?: string` | `<div class="cone-fan" aria-hidden="true">` |
| `StrataDrip` | `variant: 'hero'` | `<div class="strata" aria-hidden="true">` |
| `DripDivider` | `from: ColorKey`, `to: ColorKey`, `seed?: number = 1`, `direction?: 'down' \| 'up' = 'down'` | `<div class="drip-divider" aria-hidden="true">` |
| `Scoop` | `flavor: string`, `size?: number = 120`, `texture?: 'none' \| 'specks' \| 'swirl'` | `<svg class="scoop">` |
| `Tub` | `flavor: string`, `withScoop?: boolean = false` | `<svg class="tub">` |
| `Pot` | `scoops?: string[] = []`, `toppings?: string[] = []`, `size?: number = 200`, `withSpoon?: boolean = false` | `<svg class="pot">` |
| `WaxPattern` | `variant: 'dots' \| 'flower'`, `opacity?: number = 0.14` | `<svg class="wax-layer" data-parallax="0.1">` |
| `Stars` | `count?: number = 5` | `<span class="stars" aria-hidden="true">` |
| `IngredientSprite` | aucune | `<svg width="0" height="0">` (une seule fois par page, inséré par A en premier enfant de `<body>`) |

`ColorKey = 'cream' | 'cream-200' | 'sun' | 'rose-100' | 'wax' | 'cacao'`, correspondant aux variables `--pg-cream`, `--pg-cream-200`, `--pg-sun`, `--pg-rose-100`, `--pg-wax`, `--pg-cacao`.

Coulures à placer par A dans `HomePage.astro` : après le hero `StrataDrip variant="hero"` (dans le hero) ; entre vitrine et composeur `DripDivider from="cream" to="rose-100" seed={2}` ; entre composeur et histoire `from="rose-100" to="cream-200" seed={4}` ; entre événements et venir `from="wax" to="cream" seed={6}` ; avant le footer `from="cream" to="cacao" seed={8}`.

Fonds de section imposés : hero `--pg-sun` ; vitrine `--pg-cream` (calques de couleur par B) ; composeur `--pg-rose-100` ; histoire `--pg-cream-200` ; événements `--pg-wax` ; venir `--pg-cream` ; footer `--pg-cacao`.

Tableau 23 : modules et données d'A consommés par B (lecture seule)

| Élément | Signature |
|---|---|
| `src/lib/i18n.ts` | `export type Lang = 'fr' \| 'en'` ; `export function t(lang: Lang, key: string): string` (textes d'A) |
| `src/lib/whatsapp.ts` | `export const WA_NUMBER: string` ; `export function waLink(text: string): string` |
| `src/lib/format.ts` | `export function formatPrice(n: number, lang: Lang): string` (rend « 60 000 F CFA » ou « 60,000 F CFA ») |
| `src/data/site.json` | `{ phone: "+221771916346", phoneDisplay: "+221 77 191 63 46", whatsapp: "221771916346", email, instagram, facebook, mapsUrl, geo: {lat, lng}, hours: [{ days: ["sat","sun"], opens: "14:00", closes: "18:00" }], reviews: { rating: 5.0, count: 16 }, events: [{ id: "simple", price: 60000, flavors: 2, cones: 20, guests: 30, toppings: 0 }, { id: "complete", price: 120000, flavors: 4, cones: 40, guests: 60, toppings: 0 }, { id: "gourmet", price: 140000, flavors: 4, cones: 40, guests: null, toppings: 2 }] }` |
| `Button.astro` | `href: string`, `variant?: 'primary' \| 'secondary' \| 'ghost' \| 'whatsapp'`, `size?: 'md' \| 'lg'`, `external?: boolean`, `type?: 'link' \| 'submit' \| 'button'` (si `submit` ou `button`, rend un `<button>`), `attrs?: Record<string,string>` (attributs data-* supplémentaires) |
| `BaseLayout` | charge `motion.css` et `motion.ts` ; B ne touche pas au `<head>` |

Tableau 24 : attributs data-* et classes partagés

| Attribut ou classe | Posé par | Lu par | Sens |
|---|---|---|---|
| `html.js` | A (inline) | A, B | JS disponible |
| `html.motion-pending` | A (inline) | B (CSS) | masque `[data-intro]` jusqu'à l'init (2,5 s max) |
| `html.motion-ready` | B (motion.ts) | B | GSAP actif |
| `html.has-spoon` | B | B | curseur cuillère actif |
| `[data-header]` | A sur `<header>` | B | masquage au défilement |
| `[data-hero]` | A sur la section hero | B | déclencheurs du hero (photo `[data-hero-photo]`, mot géant `[data-hero-mega]`) |
| `[data-intro]`, `[data-intro-cone]`, `[data-intro-scoop]`, `[data-intro-diamond]`, `[data-intro-word]` | B dans `ConeFan intro` | B | intro |
| `[data-strata-layer]`, `[data-drip]`, `[data-drop]` | B (SVG) | B | coulures |
| `[data-reveal]`, `[data-reveal="pop"]`, `[data-reveal-stagger]`, `[data-parallax]` | A et B | B | tableau 15 |
| `[data-hscroll]`, `[data-hscroll-track]`, `[data-hscroll-panel]` | A (Story) | B, A (`ui.ts` pour les boutons) | récit horizontal |
| `[data-hscroll-prev]`, `[data-hscroll-next]` | A | A | boutons du carrousel |
| `.is-pinned` | B | A (CSS : désactive `scroll-snap` et `overflow`) | piste épinglée |
| `[data-melt]`, `.btn__drip` | A (Button) | B (CSS) | boutons qui fondent |
| `[data-cursor="scoop"]`, `[data-flavor]` | A et B | B | curseur |
| `[data-open-badge]`, `data-state` | A | A | badge |
| `[data-sticky-bar]`, `.is-hidden` | A | A | barre mobile |
| `[data-flavor-showcase]`, `[data-flavor-sheet]`, `[data-add-flavor]`, `[data-tub-scoop]`, `.flavor-bg__layer` | B | B | vitrine |
| `[data-composer]`, `[data-slot]`, `[data-topping]`, `[data-counter]` | B | B | composeur ; A lit seulement `[data-composer]` pour masquer la barre mobile |

Tableau 25 : évènements personnalisés (tous `bubbles: true`)

| Évènement | Émetteur | Cible | `detail` | Écouteur |
|---|---|---|---|---|
| `pg:add-flavor` | vitrine (B) | `document` | `{ id: string }` | order.ts |
| `pg:scoop-added` | order.ts | `[data-composer]` | `{ slot: 0\|1\|2, flavorId: string, el: SVGGElement }` | motion.ts |
| `pg:scoop-removed` | order.ts | `[data-composer]` | `{ slot: number, flavorId: string, el: SVGGElement }` | motion.ts |
| `pg:topping-changed` | order.ts | `[data-composer]` | `{ id: string, checked: boolean, el: SVGGElement }` | motion.ts |
| `pg:format-changed` | order.ts | `[data-composer]` | `{ format: string, scoops: number }` | motion.ts |
| `pg:pot-full` | order.ts | `[data-composer]` | `{}` | motion.ts |
| `pg:pot-saved` | order.ts | `[data-composer]` | `{ index: number }` | motion.ts |
| `pg:order-sent` | order.ts | `[data-composer]` | `{ flavors: string[] }` | motion.ts |
| `pg:invalid` | order.ts | `[data-composer]` | `{ field: HTMLElement }` | motion.ts |
| `pg:flavor-focus` | vitrine (B) | `[data-flavor-showcase]` | `{ id: string \| null }` | motion.ts (fond) |

Pour `pg:scoop-removed`, order.ts attend la fin de l'animation seulement si `html.motion-ready` est présent, via une promesse renvoyée dans `detail.done` (motion.ts la résout) ; sinon il masque immédiatement.

---

## 8. Critères de recette

### 8.1 Budgets chiffrés (mobile, `npm run build` puis `npm run budget`, et Lighthouse mobile simulé 4G lente)

Tableau 26 : budgets

| Mesure | Seuil | Méthode |
|---|---|---|
| Poids total de l'accueil FR (HTML + CSS + JS + polices + images chargées au premier écran et au défilement complet) | <= 800 Ko transférés | `check-budget.mjs` additionne les fichiers référencés par `dist/index.html` (images à la largeur 800 ou à la plus petite disponible pour mobile), Lighthouse « Total byte weight » |
| JavaScript total | <= 90 Ko gzip | gzip de tous les `.js` de `dist/_astro` chargés par l'accueil |
| JS critique (hors import dynamique de motion) | <= 15 Ko gzip | open-status, ui, order |
| CSS total | <= 40 Ko gzip | |
| Polices | <= 220 Ko | WOFF2 latin téléchargés |
| Image LCP (AVIF 800 px) | <= 120 Ko | taille du fichier |
| Image og.jpg | <= 200 Ko, 1200 x 630 exactement | |
| LCP | <= 2,5 s | Lighthouse mobile |
| CLS | <= 0,05 | Lighthouse mobile, y compris pendant l'intro |
| TBT | <= 200 ms | Lighthouse mobile |
| Intro | <= 1,8 s, interruptible | chronométrage de la timeline (`tl.duration()`) |
| Scores Lighthouse mobile | Performance >= 90, Accessibilité >= 95, Bonnes pratiques >= 95, SEO = 100 | `/` et `/en/` |
| Requêtes vers des tiers au chargement | 0 | aucun CDN, aucune police Google distante, aucun iframe |

### 8.2 Accessibilité

- [ ] Un seul `h1` par page ; hiérarchie h2 par section, h3 dans les cartes.
- [ ] Lien d'évitement « Aller au contenu » / « Skip to content » visible au focus, premier élément focusable.
- [ ] Tous les textes respectent AA (4,5:1, ou 3:1 au delà de 24 px ou 18,7 px gras) ; aucune règle de la section 1 « interdits » enfreinte ; 0 erreur axe.
- [ ] Toutes les cibles tactiles >= 44 x 44 px (puces, croix de retrait, boutons de fermeture, icônes réseaux).
- [ ] Focus visible sur tout élément interactif, ordre de tabulation logique ; dans une fiche popover le focus va au titre à l'ouverture et revient à la carte à la fermeture ; Échap ferme.
- [ ] Formulaire : chaque champ a un `<label>` ; groupes en `fieldset/legend` ; erreurs reliées par `aria-describedby`, `aria-invalid` ; région `aria-live="polite"` pour l'ajout de boules, le pot plein et l'envoi.
- [ ] Le choix d'un parfum ne repose pas sur la couleur seule (nom toujours écrit).
- [ ] Illustrations décoratives `aria-hidden="true"` ; photo hero avec `alt` du tableau 5 ; logo avec `alt` du tableau 4.
- [ ] `prefers-reduced-motion: reduce` : aucune translation, rotation ni échelle animée, pas d'épinglage, pas de curseur cuillère, pas de pulsation ; tout le contenu et la commande restent utilisables.
- [ ] Zoom à 200 % sans perte de contenu ; aucune largeur fixe empêchant la reformulation à 320 px.
- [ ] `lang` correct sur `<html>` ; mots wolof non balisés (ils sont glosés en anglais) ; `<cite>` pour le titre du livre.
- [ ] Liens externes signalés (texte caché « nouvel onglet »).

### 8.3 Fonctionnel

- [ ] `/` et `/en/` se construisent, s'affichent et se lient entre eux (sélecteur de langue dans le header, le menu mobile et le footer).
- [ ] Toutes les ancres de navigation mènent à la bonne section dans chaque langue, en tenant compte du header (`scroll-margin-top: calc(var(--header-h) + 16px)`).
- [ ] Sans JavaScript (désactivé dans le navigateur) : tous les textes visibles, fiches parfums ouvrables (Popover), menu mobile ouvrable, récit défilable, liens WhatsApp, téléphone, e-mail et carte fonctionnels, bloc noscript du composeur visible.
- [ ] Badge d'ouverture : en simulant l'heure (fonction pure testée), les 4 états du tableau 14 sont corrects, y compris samedi 13:59, samedi 14:00, samedi 17:59, samedi 18:00, dimanche 18:00, mercredi.
- [ ] Composeur : défaut pot moyen ; ajout limité au nombre de boules du format ; doublons autorisés ; changement de taille qui retire les boules en trop ; jusqu'à 6 pots ; validation dans l'ordre boules, jour, lieu, prénom ; restauration après rechargement ; « Ajouter à mon pot » depuis une fiche ajoute bien la boule et fait défiler vers le composeur.
- [ ] `npm run test:message` reproduit à l'identique l'exemple FR de 4.6 (comparaison caractère par caractère) et un exemple EN équivalent.
- [ ] L'URL générée commence par `https://wa.me/221771916346?text=` et s'ouvre dans WhatsApp (Android et iOS) avec le message intact (accents, emoji, retours à la ligne).
- [ ] Aucun prix inventé : seuls les prix des formules événement (60 000, 120 000, 140 000 F CFA) apparaissent ; partout ailleurs « Prix confirmé sur WhatsApp ».
- [ ] Liens `tel:+221771916346`, `mailto:popenglace@gmail.com`, Instagram, Facebook, Google Maps corrects.
- [ ] JSON-LD valide (test des résultats enrichis de Google, type IceCreamShop reconnu, horaires sam. et dim. 14:00 à 18:00, geo 14.5505564, -17.108303) ; balises og présentes et image og accessible.
- [ ] Le dossier `dist/` servi par `npx serve dist` puis exposé par `cloudflared tunnel --url http://localhost:8080` fonctionne sans erreur console, toutes ressources en chemins absolus depuis la racine.
- [ ] Recherche de caractères interdits : `grep -rnP "\x{2013}|\x{2014}" src dist` ne renvoie rien.
- [ ] Testé à 390 x 844 (Chrome Android émulé, 4G lente) et 1440 x 900 (Chrome, Firefox, Safari si disponible).

### 8.4 Motion

- [ ] Intro jouée une seule fois par chargement, terminée en 1,6 s, interrompue par la première interaction, aucun décalage de mise en page.
- [ ] Toutes les animations n'utilisent que `transform` et `opacity` (vérification dans le panneau Performance : pas de « Layout » ni de « Paint » répétés pendant le défilement, hors fondu de fond de la vitrine).
- [ ] 60 images par seconde visées au défilement sur desktop, pas de saccade notable sur Android milieu de gamme (CPU 4x ralenti dans Chrome).
- [ ] Les animations de boucle (respiration des boules, pulsation du badge) s'arrêtent hors écran.
- [ ] Le récit horizontal ne s'active qu'au dessus de 1024 px et se désactive proprement au redimensionnement (`gsap.matchMedia` avec nettoyage).
- [ ] Curseur cuillère absent sur écran tactile, en reduced motion et en couleurs forcées ; champs de saisie gardent le curseur texte.

---

## 9. Points à confirmer par la cliente (affichés nulle part sur le site)

Tableau 27 : informations en attente

| Sujet | Où le remplir |
|---|---|
| Prix et contenance des 3 formats de pot | `src/data/order.json`, `formats[].price` |
| Prix des toppings | `order.json`, `toppings[].price` |
| Frais de livraison zone 1 et zone 2, jours et créneaux de livraison | `order.json`, `fulfillment[].fee`, `days`, `slot` |
| Ingrédient du konkoron, nature glace ou sorbet du bissap, café de la carte événement | `src/data/flavors.json` |
| Allergènes de chaque parfum, des toppings et des cornets | `flavors.json` (`allergensConfirmed: true`), `order.json` |
| Disponibilité du parfum kola | `flavors.json` |
| Adresse précise (si souhaitée) | `src/data/site.json` et JSON-LD (`streetAddress`) |
| Note et nombre d'avis Google à jour | `site.json`, `reviews` |
