# 02 · Direction artistique

> Synthèse du langage visuel et des règles d'interaction. Sources : `charte-graphique.md`, `typographie.md`, `ecran-accueil-corde.md`, `wayfinder.md`, `fiche-projet.md`, `CLAUDE.md`.

## Univers

Montagne, trail, carte topographique, instrument d'orientation. Le vocabulaire (sentier, étape, cordée, bivouac, cairn) revient dans les menus, les titres et les messages. Pas de grain « skate » : les photos d'ambiance sont en couleur (retiré le 30/10/2026, à ne pas réintroduire).

## Couleurs : des rôles, jamais de couleur brute

Règle de symétrie : chaque rôle existe en **jour et en nuit** avec la même clé. Un composant cite un rôle, pas une valeur.

| Contexte | Jetons | Fichier |
|---|---|---|
| Accueil (boucle) | `--bg`, `--fg`, `--muted`, `--line`, `--acc`, `--acc-text`, `--card`, `--brand`… | `assets/loop/loop.source.css` (compilé en `loop.css`) |
| Pages Nuxt et `/admin` | `--color-bg`, `--color-surface`, `--color-text`, `--color-muted`, `--color-accent`, `--color-secondary`, `--color-vue`, `--color-nuxt` ; `--color-highlight` décoratif seulement | `assets/css/main.css` |

Valeurs de base de l'accueil (`docs/charte-graphique.md`) :

| Rôle | Nuit | Jour |
|---|---|---|
| `--bg` | `#070A0E` | `#F4F8FA` |
| `--fg` | `#E6F4F1` | `#12222B` (> 10:1) |
| `--acc` | `#E26D3B` | `#DF6C4F` |
| `--acc-text` | `#E26D3B` | `#B23F27` |
| `--brand` | `#EE9468` (cuivre) | `#27465C` (ardoise, 6,3:1) |

Deux axes indépendants : le **moment de la page** (`data-time` : aube pour `/about`, jour par défaut, heure dorée pour `/carnet`, nuit pour `/contact`, qui ne change que les fonds) et la **préférence du visiteur** (`.dark`), qui l'emporte toujours : aucune page ne force le mode sombre.

Contrastes visés : texte ≥ 4,5:1, composants et focus ≥ 3:1. Les panneaux d'étape et de fiche sont en verre sombre dans les deux thèmes (texte ≥ 7:1).

**Chantier annoncé (lot L3 de la refonte)** : adopter la palette Deep Forest `#202925` / Warm Paper `#F1F0E9` / Signal Orange `#D9764E` / Stone Grey `#A6AE9F`, avec un orange plus foncé pour le texte en mode clair (le calcul donne 2,76:1 pour `#D9764E` sur `#F1F0E9`, insuffisant pour du texte). Pas encore appliqué.

## Typographie

**Trois familles sur tout le site (28/11/2026)** : **Inter** (texte courant), **Cordée Serif** (Cormorant Garamond, 500 et 600, romain et italique : titres et récit, accueil et pages ; remplace DM Serif Display, retirée), **JetBrains Mono** (interface, chiffres, cadran). Déclarées une seule fois dans `assets/css/fonts.css` (sous-ensemble latin, `font-display: swap`). Seule la serif du h1 est préchargée : accueil 500 italique (`LoopHome.vue`), pages 600 droit (`layouts/default.vue`, h1 des pages en 600). Les chiffres de Cormorant sont elzéviriens (« 30 » ressemble à « 3o ») : le sous-ensemble ne contient pas `lnum` ; à régénérer avec `lnum` si des chiffres en serif doivent rester lisibles. Tailles minimales : 11,5 px sur très petit écran, 12 px et plus ailleurs ; texte lisible à 200 % sans défilement horizontal.

## Les scènes de l'accueil

- **Premier écran** : titre phrase par phrase, accroche, un seul bouton principal « Lancer la visite guidée » (bouton fantôme : texte `--fg`, triangle orange, sans fond), montre GPS en 3D à droite sur grand écran, fond de gorge photographique. Hiérarchie : surtitre → titre → accroche → action → montre. Les courbes filaires du premier écran ont été retirées le 17/11/2026.
- **Cadran de la montre** : épuré (graduations, N E S O, azimut en direct, aiguille). Quatre zones interactives, infobulle HUD en verre sombre, l'aiguille s'aimante sur le point cardinal visé. Pas d'effet de proximité (retiré : trop de zones proches).
- **S'équiper** : chaque poussoir de la montre porte une LED cuivre, un outil est sélectionné et décrit dans une carte HUD reliée à la montre par un fil.
- **Carte des étapes** : trace GPS lissée, cairns gravés (stèles) et panneau d'étape en trois niveaux (titre et chiffre clé, images, histoire dépliable). Un cran de molette = une étape. Le cairn est le seul point focal ; compteur à rouleaux pour Km et D+.
- **Transition vers la flaque** : pluie, goutte au ralenti en 3D, impact dans l'eau, puis scène « Persévérer » (flaque, basket de trail, accès au profil et au carnet).
- **Bivouac** : feu, bûches, gamelle, montre ; formulaire de contact. Le sac de trail a été retiré (29/10/2026).
- Tout est **coupé ou figé** sous `prefers-reduced-motion` et dans la vue statique.

## WAYFINDER : repère de navigation clavier

Calque décoratif (`aria-hidden`), actif seulement au clavier, qui complète le focus natif sans le remplacer : un viseur à quatre coins autour de l'élément focalisé (nom affiché pour les contrôles sans texte), une trace pointillée de type carte entre deux positions successives (coupée si elle croiserait du texte), et sur l'accueil une barre d'altitude « 02 / 05 S'ÉQUIPER ». Il n'intercepte aucune touche et ne pose aucun `tabindex`. Sur la carte, la barre à deux niveaux (étapes globales, puis cairns) sert aussi de navigation. Détail : `docs/wayfinder.md`. Vérifié sur Chrome en 1440 px ; **non vérifié** : lecteurs d'écran, Safari, Firefox, téléphone avec clavier.

## FIELD MODE (« Mode terrain », lot L6, 23/11/2026)

Un seul réglage de lisibilité renforcée, choisi par le visiteur : bouton « Mode terrain » dans le panneau « Outils » des pages et dans « Réglages » de l'accueil. Clé unique `localStorage['field-mode']` (`utils/fieldMode.ts`, `composables/useFieldMode.ts`, `plugins/field-mode.client.ts`).

Effets (classe `field-mode` sur `<html>`) : texte à 112,5 %, texte discret (`--color-muted`) pris à la couleur du texte principal, focus de 4 px, boutons de 48 px minimum, plus aucune animation, transition ni flou (`backdrop-filter`), scène 3D en pause, son coupé ; sur l'accueil, vue statique. Couleurs uniquement par les jetons (testé). Il ne conditionne jamais l'accessibilité de base : le site reste conforme sans lui, et la vue statique, la pause et `prefers-reduced-motion` existent indépendamment.

**Pas encore fait :** l'« aide clavier » (la barre WAYFINDER reste réservée au clavier, sans panneau d'aide), le texte agrandi et les contrastes renforcés dans la boucle d'accueil elle-même (la vue statique garde ses styles), un indice « Mode terrain » dans le menu « Outils » de l'accueil (seul le dialogue Réglages l'a). **Non vérifié :** lecteurs d'écran, Safari, Firefox, téléphone ; rendu visuel du mode sur toutes les pages (axe OK sur `/about` et le comportement sur `/`).

## Fiche projet

En-tête à deux colonnes (titre, accroche, résultat clé, boutons « Voir le site » / « Voir le code » | photo d'ambiance en couleur ou capture dans un cadre de navigateur), fiche technique en cartes, chapitres numérotés sur un sentier vertical en pointillé (Départ, Passages délicats, Itinéraire, Arrivée), puis « Une étape à écrire ensemble ? » vers le contact et les fiches voisines. Détail : `docs/fiche-projet.md`.

## Mouvement et micro-interactions (28/11/2026)

> **Remplacé le 12/12/2026 par une table unique : `docs/mouvement.md`.** Tempo de base de 180 ms (celui du WAYFINDER) et ses multiples (`--t-ui` 180, `--t-panel` 360, `--t-scene` 720, `--t-step` 90), une seule courbe `--ease`, `--ease-loop` pour les boucles, amplitudes `--m-rise` / `--m-nudge`, et une sortie qui rejoue l'entrée à l'envers. Le texte ci-dessous décrit l'état du 28/11.

**Jetons** (`assets/css/motion.css`, CSS global chargé partout) : `--ease: cubic-bezier(.2,.7,.2,1)` (seule courbe du site), `--t-ui: 200ms` (interface : survol, focus, appui ; plage 180–240 ms), `--t-scene: 750ms` (apparitions, fondus de contenu, entrées de scène ; plage 600–900 ms).

- **Avant** : 21 durées différentes (120 à 1 000 ms), courbe `ease` par défaut presque partout ; pages Tailwind à 150 ms par défaut, `duration-300/500`, `ease-in-out`, sections animées à 1 000 ms `easeOut`.
- **Normalisation** (script, 99 transitions) : toute durée ≤ 400 ms → `var(--t-ui)`, > 400 ms → `var(--t-scene)`, courbe → `var(--ease)` ; délais, durées nulles (bascules de visibilité), `linear` (rotations) et tempo du repérage clavier (`--wf-t`, 180 ms) conservés. Tailwind : `@theme` (`--default-transition-duration`, `--default-transition-timing-function`, `--ease-in/out/in-out`) sur les jetons, classes `duration-(--t-ui)` / `duration-(--t-scene)` ; `AnimatedSection` 750 ms, même courbe. Les animations (`@keyframes`) gardent leurs propres durées.
- **États des boutons** (accueil, calque `:where()` en fin de `loop.source.css`, spécificité nulle) : même transition pour pied de page (CV, Contact, icônes), visite guidée, menus, offres, jalons, fiche d'étape, cartes, bivouac, « Recommencer » ; **appui** = enfoncement de 1 px (`translate: 0 1px`, se compose avec les `transform`) — n'existait sur aucun bouton ; focus = contour 3 px `--focus` quand le composant n'a pas le sien ; « Voir les prestations » gagne un soulignement au survol (seul bouton sans retour). Pages : même appui sur les vrais boutons (`main.css`). Rien de tout cela sous mouvement réduit.

**Vérifié** (Chromium, états forcés via le protocole DevTools, 14 boutons de l'accueil) : survol, focus et appui visibles partout, transition 200 ms sur la courbe de référence (6 éléments n'avaient aucune transition) ; 290/290 tests. **Non vérifié** : ressenti réel au doigt et au pavé tactile.

## Échelle typographique et rôle des familles (28/11/2026)

**Échelle unique** (`assets/css/type.css`, CSS global) : **12 / 14 / 16 / 20 / 28 / 44 / 72 px**, jetons `--fs-12` … `--fs-72` en `rem` (suivent le réglage de taille du navigateur). Textes par paliers de lisibilité (12 → 14 → 16 → 20) ; titres en progression d'environ 1,6, proche du nombre d'or (28 → 44 → 72). De 20 à 72, taille fluide `clamp()` entre 360 et 1 440 px de large (mobile → bureau : 18 → 20, 22 → 28, 30 → 44, 40 → 72). L'exemple de départ n'avait pas un ratio strictement constant ; une échelle à ratio fixe (par ex. 1,333 depuis 16 : 12 / 16 / 21 / 28 / 38 / 50 / 67) reste possible si on la préfère.

- **Avant** : ≈ 30 tailles affichées (11, 11,5, 12, 12,5, 13, 13,5, 14, 14,5, 15, 16, 17,5, 18, 20, 21,5, 24, 26, 28, 30, 33,5, 36, 44, 48, 60, 72 px…).
- **Ancrage** (script) : chaque taille ramenée au palier le plus proche (`clamp()` d'après sa valeur max) — 245 déclarations de l'accueil, 54 dans les styles des composants et pages, 15 classes Tailwind arbitraires (`text-[11px]` → `text-xs`…) ; tailles nommées de Tailwind alignées sur les paliers (`@theme` de `main.css` : `text-xs` 12, `sm` 14, `base` 16, `lg`/`xl` 20, `2xl`/`3xl` 28, `4xl`/`5xl` 44, `6xl`+ 72). Les micro-libellés en capitales passent de 11 à 12 px (plus de taille hors échelle). Ajustement à la main : titre du hero sur téléphone au palier 44 (30 px ; le palier 28 l'aurait ramené à 22 px).
- **Mesure** (Chromium, 1440 / 1024 / 390, accueil et pages) : toutes les tailles affichées appartiennent à l'échelle (valeurs intermédiaires = paliers fluides entre leurs bornes), aucun débordement de texte.

**Rôle des familles** : `--sans` Inter pour la lecture, `--serif` Cordée Serif pour les titres et le récit, `--mono` JetBrains Mono **réservée aux labels, données et boutons**. Sur l'accueil, le `body` était en mono : tout paragraphe sans police explicite en héritait (accroche du hero, sous-titre du bivouac, textes des étapes…). Le `body` passe en Inter ; la mono reste posée explicitement sur les surtitres, chiffres (Km, D+, altitude), technos, boutons, menus, cadran, et a été rétablie sur le lien d'évitement, les liens « Fiche … » et les légendes de chiffres de la liste statique. Comparaison avant / après (texte par texte, 3 vues) : 34 textes de lecture passés en Inter, aucun label ni bouton resté en Inter par erreur. Accroche du hero : Inter 14 px (mobile) / 16 px (bureau), sans interlettrage.

## Espacement : grille de 8 px et alignements de la carte (29/11/2026)

**Grille** (accueil, `loop.source.css`) : toutes les marges, marges internes et écarts (`margin*`, `padding*`, `gap`) sont des multiples de 8 px (383 valeurs ramenées : 6/7/9/10/11 → 8, 12/13/14/15/18 → 16, 20/22/26 → 24, 28/30/34 → 32…). **Exceptions assumées** : les valeurs de 2 à 5 px deviennent 4 (demi-pas, à l'intérieur des pastilles et entre une icône et son texte : 0 ou 8 écrasait ou gonflait les pastilles) ; les traits fins (< 2 px) et **toutes les marges négatives** restent inchangés — ce sont des corrections de centrage, pas de l'espacement (ex. `-22px` pour centrer une cible de 44 px ; une première passe les avait arrondies et un test l'a signalé). Pages : Tailwind garde son pas de 4 px (`p-3` = 12 px…) ; à aligner dans un second temps si on le souhaite.

**Carte des étapes** : bloc titre (surtitre, « Un parcours, des projets », compteur Km · D+) à **72 px** du haut et 64 px (bureau) / 16 px (téléphone) du bord, **8 px** entre les lignes. La carte flottante n'est plus centrée verticalement (son haut tombait entre 70 et 220 px selon l'écran) : **≥ 1 200 px**, son haut s'aligne sur le surtitre (72 px) ; **900–1 199 px**, elle commence sous le compteur (192 px), elle ne peut donc plus chevaucher le titre, même allongé dans /admin ; hauteur bornée au-dessus de la bande basse (96 px), défilement interne au-delà. Téléphone et tablette : carte en bas, bords à 16 / 72 px. Mesuré à 1920 × 1080, 1440 × 900, 1366 × 768, 1280 × 720, 1200 × 700, 1150 × 700, 1024 × 700, 900 × 700, 768 × 1024, 390 × 844 : aucun chevauchement, bords gauches alignés.

**Effets de bord corrigés** (cartes plus hautes après la grille) : L'atelier, ≤ 1 199 px de large ou ≤ 820 px de haut : cartes à 8 px, badge « Offre prioritaire » sans interlettrage (il débordait de 7 à 26 px) ; description des offres masquée (toujours lue) jusqu'à 860 px de haut au lieu de 760 ; panneau du bivouac sur téléphone au-dessus de la ligne « ALT · heure · météo ». **Petits téléphones** (≤ 700 px de haut, corrigé le 29/11/2026) : « Parler de votre besoin » passait sous la bande basse (360 × 640 : 52 px, 375 × 667 : 8 px ; déjà le cas en production) ; la phrase d'introduction des offres (`.svc-note`) y est masquée visuellement, toujours lue par les lecteurs d'écran. Mesuré : 360 × 640 lien à 557 px pour une bande à 576, 375 × 667 à 540 / 603 ; 390 × 844 et 1024 × 700 inchangés.
