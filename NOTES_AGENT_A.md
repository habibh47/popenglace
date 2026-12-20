# Notes d'Agent A (fondations et sections)

Date : 20/12/2026. Cahier de référence : DESIGN_SPEC.md v1.0.

## Décisions

- Racine du projet : `site/` (cahier 7.1). Le workflow `.github/workflows/deploy.yml` situé à la racine du dépôt lance `npm ci` et `npm run build` à la racine, puis envoie `dist/` : il faut lui ajouter `working-directory: site` (ou `defaults.run.working-directory: site`), `cache-dependency-path: site/package-lock.json` et envoyer `site/dist/`. Fichier hors du périmètre d'A, non modifié.
- Versions installées : astro 5.18.2, gsap 3.15.1, sharp 0.33.5, @astrojs/sitemap 3, Fontsource variable 5.
- Polices : `full.css` de Fraunces conservé (axe SOFT), poids des WOFF2 latin téléchargés : 158,5 Ko, sous le seuil de 220 Ko.
- `favicon.ico` : PNG 32 px encapsulé dans un conteneur ICO, écrit par `build-images.mjs` (sharp ne sait pas écrire l'ICO).
- Récit : un seul H2 réel (`#{id}-title`) dans un en-tête placé avant la piste ; à partir de 64rem, ce H2 est masqué visuellement (reste lu par les lecteurs d'écran) et le panneau titre de 480 px dans la piste (`aria-hidden`) en reprend le texte. Cela respecte à la fois la maquette mobile (titre puis carrousel) et le contrat desktop (panneau titre dans `[data-hscroll-track]`).
- `.is-pinned` est géré en CSS qu'il soit posé sur la section `[data-hscroll]` ou sur la piste.
- Coulure avant le footer : une seule, `DripDivider from="cream" to="cacao" seed={8}` dans `HomePage` (sens par défaut). Le footer n'en contient pas de seconde (le cahier en mentionnait une en 2.10 et une autre en 7.6).
- Icône `clock` ajoutée à `Icon.astro` (ligne « Quand » de la section Venir).
- `Button` accepte en plus `icon`, `lang`, `block` et `class` (props facultatives, contrat de base inchangé).
- Le message WhatsApp de réservation reprend le nom de formule tel qu'affiché (« la Formule Simple (60 000 F CFA) »).
- Badge : fonction pure `openState(weekday, minutes)` exportée par `src/scripts/open-status.ts`, testée sur les 9 cas du cahier 8.3 (sam. 13:59, 14:00, 17:59, 18:00, dim. 18:00, mercredi, etc.).

## Écarts connus

- H1 du hero en desktop : 3 lignes à 1440 px avec `--fs-3xl` (104 px) dans 6 colonnes ; 2 lignes impossibles sans réduire la taille. Taille conservée.
- Étoiles de la section Venir : `data-reveal-stagger` et `data-reveal="pop"` sont posés sur le conteneur de `Stars` ; les enfants directs sont le `<span class="stars">` de B, pas les étoiles elles mêmes.

## Demandes à B

- `Stars` : accepter un attribut `data-reveal-stagger` (ou le poser sur le `<span class="stars">`) pour que le décalage s'applique à chaque étoile.
- `motion.ts` : la barre mobile est masquée via `ui.ts` (IntersectionObserver), rien à faire côté motion.

## TODO cliente (rappel section 9)

- `src/data/site.json` : adresse précise, note et nombre d'avis à jour.
