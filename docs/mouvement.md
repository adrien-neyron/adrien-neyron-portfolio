# Mouvement : une seule table

Mise à jour du 12/12/2026. Remplace les « deux tempos » du 28/11/2026 (`docs/02-direction-artistique.md`, section Mouvement) et le tempo propre au WAYFINDER (0,18 s, qui devient le tempo de tout le site). Source de vérité dans le code : `assets/css/motion.css` (CSS global, accueil compris). Le JS de l'accueil lit les mêmes jetons (`motMs()` dans `assets/loop/loop.js`).

## Pourquoi

Avant, chaque partie avait son rythme : le WAYFINDER à 180 ms sur sa propre courbe, les interfaces à 200 ms, les entrées de scène entre 0,7 et 1,2 s, le chargeur à 0,38 et 0,75 s sur une troisième courbe, la fiche d'étape à 0,45 et 0,6 s sur une quatrième, les titres mot à mot à 0,95 s sur une cinquième. Au total, six courbes et une vingtaine de durées. Les menus entraient en fondu, mais disparaissaient d'un coup. Personne ne le formule, mais l'œil le sent.

## La table

Un tempo de base (180 ms) et ses multiples, une seule courbe.

| Jeton | Valeur | Rôle | Exemples |
|---|---|---|---|
| `--t-ui` | **180 ms** (× 1) | Interface : changement d'état | Survol, focus, appui, viseur clavier (`--wf-t`), bascule d'un réglage, chiffre du rail qui roule, entrée et sortie d'un menu |
| `--t-panel` | **360 ms** (× 2) | Panneaux | Fiche d'étape (blocs qui montent), réglette « Outils » (trio ○ ● ▲), fil du HUD, sortie du chargeur, trace du viseur |
| `--t-scene` | **720 ms** (× 4) | Scènes | Entrée de l'en-tête, d'un bloc de contenu, des mots d'un titre, des lignes du hero, compteur et barre du chargeur, images de la fiche |
| `calc(var(--t-scene) * 2)` | 1 440 ms | Allumage d'un objet 3D | Le compas « s'allume » (`dialOn`), lueur des technos |
| `--t-step` | **90 ms** (½) | Décalage dans une cascade | Mots d'un titre (`--i × --t-step`), blocs de la fiche d'étape (1, 2, 3, 5 pas), hero après le chargeur (3, 4, 6 pas), en-tête (4 pas) |
| `--ease` | `cubic-bezier(.2, .7, .2, 1)` | **La** courbe | Tout ce qui entre, sort ou change d'état : départ franc, arrivée douce |
| `--ease-loop` | `cubic-bezier(.45, 0, .55, 1)` | Boucles | Pulsations, oscillations, va-et-vient (brume, halo, invite à défiler, logo) |
| `linear` | | Dérives et rotations | Aiguille du chargeur, nuages, grain, pluie |
| `--m-rise` | **16 px** | Amplitude d'un bloc | Un bloc monte de 16 px en entrant et redescend de 16 px en sortant (`heroUp`, `scRise`) |
| `--m-nudge` | **6 px** | Amplitude d'un menu | Menus et infobulles glissent de 6 px |

Pages Nuxt : Tailwind lit les mêmes jetons (`@theme` de `assets/css/main.css` : durée et courbe par défaut, `--ease-in/out/in-out`), comme `AnimatedSection`.

## Entrée et sortie : le même geste, à l'envers

1. **Une transition CSS se déclare sur l'état de repos, pas sur l'état ouvert.** Elle joue alors dans les deux sens, avec la même durée, la même courbe et la même amplitude.
2. **Une animation d'entrée (`@keyframes`) a sa sortie.** Les menus de l'accueil (`setMenu`, `loop.js`) posent `.m-out` pendant `--t-ui`, rejouent le fondu de 6 px à l'envers, puis passent à `hidden`. Pendant ce temps, le menu est `inert` : aucun focus, aucun clic. La réglette « Outils » se referme vers le bouton, comme elle s'est ouverte.
3. **Scènes de l'accueil pilotées au défilement :** l'entrée et la sortie sont la même fonction de la progression `p`, donc la sortie est l'entrée rejouée à l'envers (titres, cartes de L'atelier, carte du Départ, message 03 → 04, bivouac). Règle pour toute nouvelle scène : le contenu entre par un fondu + montée de `--m-rise`, et sort par le même chemin en sens inverse quand on remonte. Pas de coupure sèche : `crisp()` raidit les fondus, mais ne les supprime pas.
4. **Cascade :** l'élément suivant part `--t-step` après le précédent, à l'entrée comme à la sortie. En sortie, l'ordre s'inverse (le dernier entré sort le premier, comme les cartes de L'atelier).
5. **Mouvement réduit :** aucune animation, aucun décalage. L'état final s'affiche directement, à l'entrée comme à la sortie.

## Trajets pilotés en JavaScript (caméra, défilement)

Ces trajets ne sont pas des transitions CSS : leur durée dépend de la distance parcourue. Ils restent dans la même famille de mouvement : départ franc, arrivée douce, jamais de rebond.

| Trajet | Durée | Courbe |
|---|---|---|
| Un cran = un cairn (carte) | 600 ms (`STEP_MS`) | cubique de sortie (`'out'`) |
| Aimant doux vers l'étape suivante | 300–650 ms selon la distance | cubique de sortie |
| Passage 01 ↔ 02, retour 03 → 02 | 800–1 300 ms et 900–1 500 ms | `'glide'` : part à la vitesse du geste, se pose à vitesse nulle |
| Chute 02 → 03 | 2 200–3 000 ms | `'glide'` + `hold` : la première moitié du temps traverse lentement le passage où « Un cairn, un projet. » est net (≈ 1,1 s de lecture), puis la page plonge et se pose |
| Passage 03 → 04 (un geste depuis le dernier cairn) | 3 600 ms ; retour 1 100–1 700 ms | temps forts (`beats()`, cubique monotone) : chute 30 %, phrase lisible 40 → 62 %, chaussures 78 %, titre 90 %, cartes 100 % |
| Passage 04 → 05 (un geste depuis l'étape 4 posée) | 5 400 ms ; retour 1 200–1 800 ms | temps forts : départ des cartes 20 %, envol des chaussures et chemin lumineux 45 %, fondu 58 %, campement et carte 80 %, caméra et aiguille au cairn 100 % |
| Visite guidée | Temps de lecture propre | entrée-sortie |

Le JS qui anime un élément d'interface (Web Animations, minuteries) lit les jetons au lieu d'écrire des millisecondes : `motMs('--t-ui', 180)`.

## Exceptions assumées

- **Durée de vie de la trace du WAYFINDER** (1,8 s, `linear`) : c'est un temps de lecture, pas un mouvement.
- **Boucles continues** (pulsations, dérives, brume, aiguille du chargeur, fonds des pages) : elles gardent leur période propre (1,4 s à 140 s). Seule leur courbe est commune (`--ease-loop` ou `linear`).
- **Bascules de visibilité** (`visibility 0s` après un fondu) : sans durée, par nature.

## Ajouter un mouvement

1. Choisir la catégorie (interface, panneau, scène, boucle).
2. Utiliser le jeton correspondant, jamais une durée ou une courbe écrite en dur.
3. Définir la sortie en même temps que l'entrée.
4. Vérifier sous `prefers-reduced-motion`.

## Vérifié / non vérifié

Le compte-rendu de la mise en place (12/12/2026) est dans la section « Table de mouvement » du `CLAUDE.md`.
