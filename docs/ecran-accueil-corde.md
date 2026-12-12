# Écran d'accueil « accroche en éclats »

> **Retiré le 06/11/2026** : l'écran d'accroche, sa transition en éclats et GSAP n'existent plus. L'accueil arrive directement sur la montre : le titre s'affiche dès le premier rendu, l'aiguille de préchargement tourne pendant que la 3D charge. Document gardé pour l'historique ; les parties « aiguille » et « relais » restent valables.

> **Courbes filaires retirées le 17/11/2026** (`feat/hero-sans-courbes`) : sur le fond de gorge, le massif en fil de fer (`mtnMesh`) et la nappe de vagues du premier plan (`nearMesh`, `buildScenery` dans `assets/loop/loop.js`) ne sont plus ajoutés à la scène ; le fond photographique `#hphoto` porte seul le décor derrière la montre, dans les deux thèmes, au hero et à « S'équiper ». Les objets restent créés, sans effet. La carte des étapes (`PARC`) garde ses courbes de niveau : ce sont des données, pas un décor. Pour les rétablir, remettre `scenery.add(...)` sur les deux maillages. Vérifié : rendu Chrome headless, nuit et jour. Non mesuré : Lighthouse, e2e, vrai téléphone.

Écran d'attente affiché avant la montre : la phrase d'accroche (« Beaucoup ont le cap. Peu connaissent le sentier. ») en grandes capitales serif sur fond uni nuit ou jour, le lien « Passer l'intro » (aucun bouton central : l'écran s'ouvre seul, ou au clic n'importe où). Il se fissure et tombe en éclats pour révéler la montre 3D (voir `docs/intro-craquelure.md`).

Modèle visuel : capture fournie par Adri (accroche en capitales, éclats, montre au centre). La corde en C d'origine a été retirée en octobre 2026.

## Fichiers
- `assets/loop/loop.html` : section `#gate` (accroche `.gate-tag`, lien `#gateSkip`) + `<noscript>` qui la masque sans JavaScript.
- `assets/loop/loop.source.css` / `loop.css` : bloc « Écran d'accueil » en fin de fichier (recompiler `loop.css` avec `scripts/scope-loop-css.cjs`).
- `components/loop/LoopHome.vue` : fonction `setupGate()`.

## Fonctionnement
Principe : **pas d'écran de chargement**. Le chargement se joue à l'écran, sur la montre GPS (la montre 3D se met en place, l'aiguille tourne puis se cale sur le nord), comme prévu à l'origine dans la boucle.

1. Dès le premier affichage, l'écran est dans le HTML (il masque la boussole 2D de secours du hero). S'il a déjà été vu dans la session (`sessionStorage` : `cordee-gate-vu`), un petit script d'en-tête pose `html.gate-seen` avant le premier rendu : l'écran n'apparaît pas.
2. Pendant l'écran : le reste de la page est `inert` (clavier, lecteurs d'écran) et le défilement est bloqué (`html.gate-on`). Le focus est sur « Passer l'intro ».
3. **Préchargement** : 1,5 s après l'affichage (ou au premier geste), les modules (three.js, loop.js, chargeur 3D, contenu admin) sont téléchargés, sans rien démarrer (`prepare()` dans `LoopHome.vue`).
4. **Ouverture automatique (aucun clic exigé)** : dès 1,5 s la boucle démarre (`start()`), et l'écran s'ouvre **tout seul** dès que la montre 3D est prête (logo visible au moins 1,8 s), au plus tard 4,5 s après l'affichage, quelle que soit la connexion (`auto()` dans `setupGate()`). Un **clic n'importe où** sur l'écran reste un accélérateur : l'ouverture est immédiate ; la boucle démarre tout de suite (`start()`), donc sous l'écran qui se dissout la montre 3D arrive déjà. L'écran s'efface en fondu quand la montre est en place (`html.loop-live`) et que l'animation est finie, 4 s au plus.
5. Sans écran d'accueil (session déjà vue) : la boucle démarre d'elle-même 1,2 s après l'affichage, sans attendre de geste.
6. Annonce pour les lecteurs d'écran : « L'ascension commence. » (zone `#live`).
7. L'écran n'est montré qu'une fois par session ; « Recommencer l'aventure » ne le réaffiche pas.

Compromis performance : le préchargement après 1,5 s remplace le démarrage « au premier geste » ; il charge ~250 Ko de JavaScript quelques instants après le premier affichage. À surveiller avec Lighthouse mobile.

## Accessibilité (WCAG / RGAA)
- Titre `h2` « Cordée » (visuellement masqué, lu par les lecteurs d'écran) ; l'accroche est un paragraphe, le canvas des éclats est `aria-hidden`.
- Pas de bouton central : l'écran s'ouvre seul (4,5 s au plus). Le seul contrôle est le bouton natif « Passer l'intro » (≥ 44 px, focus visible, focalisé à l'ouverture) ; le clic sur l'écran n'est qu'un accélérateur souris/tactile.
- `prefers-reduced-motion` : simple fondu, aucun éclat.
- `forced-colors` : fond aux couleurs système.
- Sans JavaScript : l'écran est masqué, le contenu reste accessible.

## Préchargement : l'aiguille
L'aiguille de la boussole qui tourne (`#preload`, animation `preSpin`) n'apparaît **que sans l'écran de la corde** (déjà vu dans la session, classe `html.gate-seen`) et seulement avant la 3D. Elle n'est jamais affichée par-dessus l'écran de la corde : pendant celui-ci, la montre se charge dessous, sans aiguille.
- Avant la 3D, elle tourne **au centre de l'écran**. Quand la montre 3D apparaît, `preSync` (`loop.js`) la fait glisser du centre de l'écran au centre du cadran en 0,9 s (`PRE_TRAVEL`, lissage `k²(3−2k)`), en prenant peu à peu la taille, la rotation et la perspective de l'aiguille 3D. L'aiguille 3D reste masquée pendant le trajet (`preTraveling()`), puis réapparaît dessous et l'aiguille HTML s'efface.
- Si le visiteur quitte le premier écran pendant ce trajet (clic sur une étape, défilement rapide), `preEnd()` retire aussitôt l'aiguille HTML : avant ce correctif, elle restait figée au centre de l'écran par-dessus la carte.
- Elle a la forme de celle du cadran (orange au nord, blanche au sud).
- Mouvement réduit : aiguille fixe, pas de trajet. Sans JavaScript : le `<noscript>` masque ce préchargement.
- Décoratif (`aria-hidden`) ; l'état est annoncé par `#live`.

## Relais préchargement → scène 3D (anti-sursaut)

Trois causes possibles d'un « sursaut » au relais, toutes traitées :
- **Coupe franche de la scène 3D** : `#compassCanvas` et `#aurora` apparaissent en fondu (`sceneIn`, 1,2 s) dès `html.loop-live`, désactivé en `prefers-reduced-motion`. Le logo Cordée, le titre et le lien « Projets », déjà affichés, sont exclus de ce fondu : ils ne doivent jamais repasser par 0 (test `home`).
- **Saut de vitesse de l'aiguille** : l'aiguille HTML tournait à 3,7 rad/s, la 3D à 7–15 rad/s. `updateCompass` fait monter la vitesse de 3,7 vers celle du chargement sur ~0,9 s (lissage `k²(3−2k)`).
- **Relais aiguille/scène** : classe `fade` sur `#preload` à l'arrivée de l'aiguille au centre du cadran (0,95 s) ; elle disparaît en 0,3 s au-dessus de l'aiguille 3D réapparue.

Mesure (localhost) : canvas 0,43 → 1 pendant que l'aiguille HTML reste à 1, puis l'aiguille tombe à 0 : aucune image où les deux sont partiellement transparentes.

## Aucune inscription pendant le préchargement
**Remplacé le 06/11/2026** : `#head1` (surtitre, titre, accroche) s'affiche dès le premier rendu, à sa place finale (mesuré : sur mobile en connexion lente simulée, le titre restait invisible 18 s, et le plus grand élément affiché passe au `h1` à environ 2 s). Le reste de ce paragraphe vaut pour les autres éléments.

Pendant le préchargement (`html:not(.loop-live)`), seule l'aiguille est visible : en-tête, titre et accroche (`#head1`), pied de page, règle d'altitude, HUD, indice et bouton « Visite guidée » sont à `opacity:0`. Ils restent dans le DOM (pas de `display`/`visibility`), donc lecteurs d'écran et clavier ne sont pas affectés. Ils réapparaissent en fondu (`sceneIn` 0,8 s, décalé de 0,25 s) quand la scène 3D est visible ; pas d'animation en `prefers-reduced-motion`.


## Passer l'intro et appareils limités (octobre 2026)

Pour qu'un visiteur pressé (recruteur) ou un appareil limité ne soit jamais bloqué par l'intro 3D :

- **« Passer l'intro et aller au contenu »** (`#gateSkip`) : ferme l'écran tout de suite, sans attendre la 3D ni l'animation du nœud, et active la **vue statique** (toutes les scènes empilées, sans animation). Le choix est mémorisé dans `localStorage` (`asc-static` = `1`) ; le réglage « Vue statique » le désactive (`0`). Utilisable au clavier, nom accessible explicite.
- **Aucun blocage après l'écran** : le loader « Montée au sommet » (barre, compteur d'altitude, bouton « Passer ») a été retiré le 06/11/2026. Il ne mesurait rien (minuteur) et bloquait le défilement. L'aiguille tourne 1 s (0,45 s après la première visite ou en mouvement réduit) puis se cale ; le premier défilement la cale aussitôt (`finishLoad()`).
- **Vue statique d'office** (`isLiteDevice()` dans `LoopHome.vue`, passé à `initLoop` via `lite`) : économiseur de données (`saveData`), connexion `2g` / `slow-2g`, ou 2 Go de mémoire ou moins (`deviceMemory`). Ces API n'existent pas sous Safari / Firefox : on ne présume alors rien. Mouvement réduit : déjà en vue statique.
- **Délai de l'écran** : sans clic, il s'ouvre seul (4,5 s au plus) ; après un clic, il se ferme au plus tard 4 s plus tard (au lieu de 8 s), même si la 3D n'est pas prête. Le son n'en dépend pas : il est activé uniquement par le bouton « Son » des réglages.
- **Sans WebGL** : repli 2D déjà en place (`THREE_OK`), et la qualité baisse seule si la page ralentit (`applyQuality`).

Tests : `tests/e2e/home.spec.ts` (passer l'intro au clavier, parcours normal inchangé, économiseur de données).

## Sortie en éclats (octobre 2026)

À l'ouverture, `untie()` tente d'abord la transition « craquelure et chute » (`components/loop/IntroTransition.vue`, détail dans `docs/intro-craquelure.md`). Si elle n'est pas possible (mouvement réduit, pas de WebGL, erreur), l'ancien fondu CSS (`gate-untie` → `gate-out`) prend le relais. Dans les deux cas, `close()` termine l'ouverture.

## Accueil large : texte à gauche, montre à droite (octobre 2026)
Sur grand écran (≥ 1000 px, hors vue statique), l'accueil est dès l'arrivée : accroche, nom et sous-texte à gauche (classe `html.hero-split` posée par `update()` dans `loop.js`, règles en fin de `loop.source.css`), montre à droite (`hk` dans `loop.js`, décalage `LAY.sx` = 20 % de la largeur). Au défilement, le texte s'efface et la montre passe à gauche pour « S'équiper », puis revient au centre avant le zoom. Sur mobile et en vue statique, la disposition centrée est inchangée. La transition d'intro fait partir la fissure de la montre quand `hero-split` est actif (`setEpicenter`, voir `docs/intro-craquelure.md`).

## Bouton de la visite guidée (novembre 2026)

« Lancer la visite guidée » suit le paragraphe d'accroche dans `#head1` : même alignement que le texte, 15 à 17 px, cible de 56 px. Il apparaît avec la 3D ; caché, il garde sa place, donc le titre ne bouge pas. Sur grand écran, il s'efface avec le texte.

**Refonte du 14/11/2026** : c'est le bouton principal de l'accueil. Pilule opaque en dégradé cuivre profond (`--cta-bg-1` → `--cta-bg-2`, reflet `--cta-sheen`, bord `--cta-edge`), texte `--cta-fg`. Contrastes : texte 5,0:1 sur la partie la plus claire du dégradé (8,5:1 sur la plus foncée), bord du bouton 3,7:1 sur le fond de nuit et 3,3:1 sur le ciel pêche du jour. Opaque, il reste lisible sur le maillage et la montre à toutes les tailles (plus de halo `--bg` ni de plaque sous 1000 × 640 px). Au survol et au focus clavier : il monte de 1 px, une lueur cuivrée apparaît (`--cta-ring`, `--cta-glow`) et l'icône ▶ glisse de 3 px, le tout en 0,3 s ; rien ne bouge sous `prefers-reduced-motion`. Focus : contour 3 px `--focus` décalé de 4 px. Nom accessible : `aria-label="Lancer la visite guidée interactive du portfolio"` (il commence par le libellé visible, WCAG 2.5.3), et la description `#ctaDesc` reste en place. Le test `loopTokens` vérifie ces contrastes dans les deux thèmes. `#head1` passe au-dessus des zones cliquables de la montre (`.hot`), sinon elles captent le clic.

## Profondeur de champ de l'accueil (14/11/2026)

Le décor (sol rocheux, rochers, relief en fil de fer) est dessiné dans le même canvas WebGL que la montre : impossible de flouter l'image de fond seule avec `filter: blur()`. Un voile `.lens` (`aria-hidden`) est donc posé au-dessus du canvas et sous le texte :
- `::before` floute de 3 px le premier plan avec `backdrop-filter`, masqué par un dégradé (net jusqu'à 76 % de la hauteur, flou plein à 96 %) : les rochers du bas se fondent, la montre et le texte restent nets. Réservé aux grands écrans avec souris (`min-width: 900px` et `pointer: fine`) : sur mobile, un `backdrop-filter` sur un canvas animé coûte trop cher.
- `::after` est un vignettage radial vers `--vignette` : plus sombre la nuit, plus pâle le jour. Il va vers la couleur du fond, donc le texte gagne du contraste dans les deux thèmes.
- `loop.js` règle l'opacité du voile sur celle du sol (`fG`) : il disparaît pendant la plongée vers la carte. Il est masqué en vue statique.

Les lignes du relief en fil de fer sont plus discrètes sur le premier écran, dans les deux thèmes : facteur `calm` à 0,18 la nuit (inchangé) et 0,28 le jour (avant : 1), soit une opacité d'environ 15 à 25 %. Elles retrouvent leur pleine intensité à « S'équiper ». La nuit, elles sont en mélange additif, qui joue le rôle d'un `screen` / `soft-light` et suit la lumière du paysage. Le jour, elles sont en mélange normal, car l'additif les rend invisibles sur fond clair. Un `mix-blend-mode` CSS ne s'applique pas à une partie d'un canvas WebGL.

## « S'équiper » : montre à gauche, texte à droite, lisibilité

**Lien « Voir tout l'équipement »** (`#eqMore`) : visible avec le titre, puis tant que les cartes sont là. Il est posé au-dessus du pied de page fixe. Le voile en dégradé du bas de l'écran est dans la scène (`.stage::after`, z-index 4), sous les liens du bas : dans le pied de page, il les délavait.

**Invite aux boutons** (`#eqTip`, **retirée le 18/11/2026**, voir la fin de ce fichier) : quand la souris bouge pendant que les boutons du boîtier sont actifs, « Cliquer sur les boutons de la montre » s'affiche sous la montre. Le message disparaît 2,5 s après le dernier mouvement (`EQ_TIP_MS`), quand la souris est sur un bouton ou une carte, et ne revient plus après l'ouverture d'une fiche. Il ne concerne que la souris : pas d'affichage au tactile, sur mobile ou en vue statique, et il reste `aria-hidden` car chaque bouton porte déjà son nom. Plaque `--bg` pour rester lisible sur le maillage et les rochers.
Le menu Parcours envoie « S'équiper » sur le palier stable de la scène (`data-p="0.155"`, plus 0,19 qui tombait en plein fondu) : montre à gauche, titre et sous-texte à droite, texte pleinement opaque. Pour la lisibilité sur la 3D (aurore, relief), un voile radial est posé derrière `#head1` et `#head2` à partir de 1000 px : nuit `rgba(5,8,17,.88)`, jour crème `rgba(252,247,238,.88)` ; le sous-texte et le titre passent en `--fg` (nuit `#E6F4F1`, jour `#12222B`, plus de 10:1). Eyebrow : `--acc-text` (≥ 4,5:1). Règles en fin de `loop.source.css`.

## Fond minéral du hero et de « S'équiper » (15/11/2026)

Le premier écran et « S'équiper » n'ont plus de sol 3D (dalles, rochers, ombres) : une paroi minérale rendue en grand format prend sa place. Remplace le relief de grès lisse du 14/11, jugé trop « soyeux ». Objectif : profondeur et impact comparables à la version photographique du 8 novembre, texte lisible.

- **Calque** : `<div class="hphoto" id="hphoto" aria-hidden="true">` dans `#s1` (`assets/loop/loop.html`), au-dessus du ciel et de l'aurore, sous le canvas 3D et sous `.lens`. CSS dans `loop.source.css` (bloc « Fond photographique du hero »), recompiler `loop.css` (`node scripts/scope-loop-css.cjs assets/loop/loop.source.css assets/loop/loop.css`).
- **Images** : `public/loop/hero-canyon-{dark,light}.webp` (2000 × 1125, nuit 652 Ko / jour 388 Ko) et `-m.webp` (1000 × 563, 175 / 109 Ko, mobile < 900 px). Jetons `--hero-photo`, `--hero-photo-m` (une version par thème).
- **Origine** : `scripts/hero-canyon.py` (`python3 -I scripts/hero-canyon.py <dossier>`, graine fixe, ~10 s). Dalles fracturées (Voronoï anisotrope à deux échelles) à facettes inclinées, fissures, marches de strates, grain et piqûres de la roche, veines claires, taches d'oxyde, éclairage rasant avec ombres portées, brume, grain. Aucune photo tierce : pas de licence à citer. Une vraie photo libre de droits peut remplacer les quatre fichiers sans toucher au code (mêmes noms et dimensions ; recalculer les contrastes).
- **Voile de lisibilité** : `.hphoto::after` (accroche, à gauche) et `.hphoto::before` (« S'équiper », texte à droite), dégradés de `--hero-scrim` ; opacités `--ph-l` / `--ph-r` posées par `loop.js` selon `hk2` (le voile bascule d'un côté à l'autre avec la montre). Densité `--hero-a1` / `--hero-a2` : .90 / .78 la nuit, .88 / .76 le jour. Mobile : dégradé vertical, `::before` désactivé.
- **Surtitre** `#head1 .eyebrow` : `--hero-eyebrow` (`#FFB880` la nuit, `#70200F` le jour). En vue statique, retour à `--acc-text`.
- **Pilotage** (`update()` dans `loop.js`) : `phK` = 1 → 0 entre p = .18 et .27, donc la photo reste derrière « S'équiper » (arrêt du menu p = .155) et s'efface juste avant la plongée vers la carte (en sens inverse en fin de boucle). Les crêtes filaires restent à 40 % tant que la photo est visible (`1 − .6·phK`). Vue statique et `lite` : calque masqué (`body.static .hphoto`).
- **Code retiré** : sol 3D, rochers (`farRocks` / `nearRocks` ne sont plus remplis), ombres de contact et `makeGroundTex` ; `gndMat`, `rockMat`, `shadowMat` ne sont plus qu'un matériau factice invisible (`update()` règle encore son opacité). `rockGeom`, `makeRockTex`, `makeShadowTex` restent (non vérifiés comme inutilisés ailleurs, par exemple au bivouac). Les crêtes filaires (`mtnMesh`, `nearMesh`) et l'aurore sont conservées : elles deviennent le quadrillage de la carte.
- **Contrastes mesurés** (reconstitution : image en `cover` + voile, 2ᵉ / 98ᵉ centile de luminance sur la zone de texte, 1440×810, 1280×720, 1920×1080, 1024×768 ; hors montre 3D) : corps de l'accroche ≥ 7,7:1 (nuit) et ≥ 6,2:1 (jour) ; surtitre ≥ 5,0:1 (nuit) et ≥ 6,0:1 (jour) ; texte de « S'équiper » à droite ≥ 8,6:1 (nuit, jour, mesuré avec le voile à .80, donc plus faible que la valeur actuelle) ; surtitre de « S'équiper » ≥ 5,7:1 (nuit). Mobile 390×844 : corps 6,2:1 (nuit) / 6,3:1 (jour), surtitre 5,4:1 / 6,1:1.
- **Non mesuré** : Lighthouse (LCP mobile : l'image nuit fait 652 Ko, à surveiller), axe-core sur la page rendue (`color-contrast` non évaluable sur canvas), e2e Playwright, vrai téléphone, surtitre de « S'équiper » en mode jour. Rendu vérifié en Chrome headless (SwiftShader) : nuit, jour, mobile, « S'équiper ».

## Variante photo « cordée » (15/11/2026, branche `feat/hero-cordee`)

Les jetons `--hero-photo` / `--hero-photo-m` pointent sur `public/loop/hero-cordee-{dark,light}{,-m}.webp` à la place du fond minéral généré (`hero-canyon-*`, conservé dans le dépôt : revenir en arrière = changer les quatre URL dans `loop.source.css`).

- **Source** : photo de Sylvain Mauroux, Unsplash (« sylvain-mauroux-WI8phMvAEMI »), cordée de deux alpinistes sur une arête. Licence Unsplash (usage libre, crédit apprécié, non obligatoire) ; à créditer dans les mentions légales / le pied de page si tu le souhaites. Le fichier d'origine (5472 × 3648) n'est pas dans le dépôt.
- **Traitement** : `scripts/hero-photo.py <photo.jpg> <dossier>` (reproductible, ~5 s). Recadrage 16:9 qui place la première alpiniste (x ≈ .43–.55) dans l'espace libre entre le texte et la montre du hero, et entre la montre et le texte de « S'équiper » ; bande de gauche prolongée par réflexion floutée (sous le voile). Dominante rose du pic de droite ramenée vers le cuivre. **Nuit** : heure bleue, ombres marine `#06101F`, hautes lumières cuivrées, lueur, vignette. **Jour** : lumineux, ombres relevées, ciel et lointain fondus dans la crème `#F7EFE3`.
- **Poids** : 2000 × 1125 nuit 197 Ko / jour 149 Ko ; mobile 1000 × 563 nuit 49 Ko / jour 37 Ko (le fond minéral pesait 652 / 388 Ko).
- **Contrastes mesurés** (même méthode que ci-dessus, voile à .80 / .66, donc plus sévère que .90 / .78 la nuit et .88 / .76 le jour) : corps de l'accroche ≥ 11,1:1 (nuit) et ≥ 6,2:1 (jour) ; surtitre ≥ 6,3:1 / ≥ 6,7:1 ; texte de « S'équiper » ≥ 12,1:1 / ≥ 9,9:1 ; mobile 390 × 844 : 8,9:1 / 6,5:1.
- **Limites** : sur mobile, la montre masque l'alpiniste ; les crêtes filaires passent devant la photo ; Lighthouse, axe sur la page rendue, e2e et vrai téléphone non mesurés. Les images montrent des personnes identifiables (modèles Unsplash) : à valider pour un site professionnel.

## Variante « gorge » (15/11/2026, branche `feat/hero-gorge`)

Les jetons `--hero-photo` / `--hero-photo-m` pointent sur `public/loop/hero-gorge-{dark,light}{,-m}.webp` (jour : gorge dorée ; nuit : même gorge sous la Voie lactée). Les variantes `hero-canyon-*` (minéral généré) et `hero-cordee-*` (photo de cordée) restent dans le dépôt ; revenir en arrière = changer les quatre URL de `loop.source.css`.

- **Source** : deux images générées avec Gemini (1306 × 816), fournies par Adri. Pas de photo tierce, donc pas de licence Unsplash ; vérifier les conditions d'usage de l'outil pour un usage commercial.
- **Traitement** : `scripts/hero-gorge.py <jour.jpg> <nuit.jpg> <dossier>` (reproductible, ~5 s). Nuit : points blancs isolés sur la roche et petites lumières lointaines retirés (inpainting), éclat bleu de l'arête atténué ; ciel conservé en entier ; exposition relevée, noirs marine `#06101F`, roche éclairée cuivrée. Jour : ombres brun chaud, ciel et lointain fondus dans la crème. Les deux : débruitage du JPEG, agrandissement en 2400 × 1350, renforcement du micro-contraste, texture fine et grain argentique (l'aspect « lisse » typique d'une génération d'image est ainsi atténué).
- **Limite** : la source ne fait que 1306 px de large, soit environ 1,5 fois moins que l'affichage plein écran sur grand moniteur. Une version 2K ou 4K générée à nouveau donnerait plus de finesse.
- **Provenance** : ce traitement ne retire pas, et n'a pas pour but de retirer, les marqueurs de provenance invisibles que l'outil d'origine peut avoir intégrés (filigrane de type SynthID). Une image générée reste identifiable comme telle par les détecteurs ; ne pas la présenter comme une photographie.
- **Voile** : jour renforcé (`--hero-a1` .92 / `--hero-a2` .82 ; mobile vertical .86 / .78 / .56) parce que la gorge dorée est lumineuse ; nuit inchangé (.90 / .78).
- **Contrastes mesurés** (même méthode) : nuit, corps de l'accroche ≥ 13,4:1, surtitre ≥ 10,0:1, « S'équiper » ≥ 14,3:1 ; jour, corps ≥ 5,0:1, surtitre ≥ 6,2:1, « S'équiper » ≥ 10:1 ; mobile 390 × 844 : jour 6,9:1, nuit ≥ 11:1 (avant renforcement du voile mobile). Le poids : nuit 124 Ko, jour 165 Ko ; mobile 35 / 53 Ko.
- **Non mesuré** : Lighthouse, axe-core sur la page rendue, e2e, vrai téléphone. Rendu vérifié en Chrome headless (SwiftShader) : nuit et jour (desktop), jour mobile.

## Menu du haut au bivouac (14/11/2026)

Le menu « Étapes | Projets | Outils » a un halo qui doit se fondre dans ce qui est derrière l'en-tête. Au bivouac en mode jour, `--bg` passe au sable (`#F1E9DC`) alors que le haut de l'écran est le ciel bleu de `#sky4` : le halo dessinait un contour beige autour des lettres. Le halo passe maintenant par `--hdr-halo` (sur `header.top`), qui est un mélange de `--bg` et du ciel du bivouac `--sky4-top`, dosé par `--hdr-k` (l'opacité de la scène du bivouac, posée par `loop.js`). Résultat : le menu a le même aspect dans toutes les étapes, en jour comme en nuit. `--sky4-top` est aussi la couleur du haut du dégradé de `#sky4`.

**Charte « papier » (Réglages › Style expédition désactivé), mode jour** : la palette du bivouac était `NIGHT` (texte clair, cartes foncées) alors que le décor reste de jour : « Projets » devenait blanc (« Étapes » et « Outils » restaient foncés, leur couleur étant fixée), les boutons CV / Contact du pied de page, le badge ALT et la carte de contact passaient en sombre. Depuis le 14/11/2026, `LIGHT` (loop.js) utilise `E_DAYC` au bivouac, comme la charte expédition : en mode jour, le pied de page et le menu ont le même aspect à toutes les étapes. Contrastes `E_DAYC` : texte 14,3:1 (13,1:1 sur carte), secondaire 7,9:1, accent 5,1:1, icônes du pied de page sur carte 5,4:1. Le mode nuit est inchangé.
## Hero, phase 3 (14/11/2026) : instrument d'orientation

**Hiérarchie** (ordre de lecture) : surtitre (qui, métier, expertise) → titre (signature) → texte → actions → montre.
- **Textes par défaut** (`loop.html`, `data/loopTexts.ts`, testés) : surtitre « Adrien Neyron · Développeur front-end Vue 3 · Accessibilité RGAA », titre « Trouver le cap. Concevoir le chemin. », texte « Je conçois des expériences numériques où design, ingénierie et accessibilité avancent dans la même direction. ». Les textes saisis dans /admin › Profil restent prioritaires : à mettre à jour là-bas pour les voir en ligne.
- **Titre : une phrase par ligne** (`titleHtml`, `utils/loopMarkup.ts`) : le titre (par défaut ou de l'admin) est découpé après `.` `!` `?` `…`, chaque phrase échappée dans un `<span class="ln">` affiché en bloc. Aucun HTML à saisir dans /admin.
- **Action** : « Lancer la visite guidée » seulement. Le lien secondaire « Voir les projets » (`.cta2`) a été **retiré le 17/11/2026** à la demande d'Adri (les projets restent dans le menu « Projets » de l'en-tête).
- **Montre** : 8 % plus petite sur le premier écran large (`hs` dans `loop.js`), taille normale dès « S'équiper ». Elle reste à droite, centrale dans sa moitié. Sur mobile, elle descend un peu (`cy` = 57 % de la hauteur) pour dégager les actions.

**Waypoint AN** (`--wpt`, orange de signal : `#F08A4B` la nuit, `#B5481F` le jour) : losange avec un halo, repère graphique récurrent de l'identité. Il était devant le surtitre (`.who::before`) : **retiré le 17/11/2026** à la demande d'Adri. Plus aucun losange sur l'accueil ; le jeton `--wpt` reste défini pour un usage futur.

**Coordonnées** (`.hcoord`) : **retirées le 17/11/2026** à la demande d'Adri (elles étaient sous « Lancer la visite guidée » et affichaient le point le plus haut de la trace GPS, 45°56′02″ N · 6°50′16″ E · 2 521 m). Si elles reviennent : ne jamais inventer de coordonnées ; les Grandes Platières ne sont pas dans la trace.

**Courbes de niveau en trois profondeurs** (`#topo3`) : **retirées le 17/11/2026** à la demande d'Adri. Le fond de gorge se suffit (le massif filaire 3D avait déjà été retiré le même jour). Le waypoint posé au sommet du relief proche est parti avec elles ; il reste devant le surtitre. 

**Vérifié** : axe (avec contraste) 0 violation, jour et nuit, 1440 × 900 et 375 × 812 ; parcours clavier menu → bouton → « Voir les projets » → zones de la montre → pied de page, focus visible ; Lighthouse avant/après (`docs/performance.md`). **Non vérifié** : vrai téléphone, lecteur d'écran, 667 px de haut (le haut du bracelet passe sous le bouton, qui reste lisible car opaque et au-dessus).

## Bouton « Lancer la visite guidée » : bouton fantôme (17/11/2026)

Sur le fond de gorge, le bouton n'a plus de fond plein : il laisse voir la photo. C'est un **bouton fantôme**, défini par son contour.
- **Repos** : fond transparent, contour 1,5 px `--cta-line` (orange de signal, la couleur du waypoint AN : `#F08A4B` la nuit, `#A8401B` le jour), icône ▶ dans un anneau de la même couleur (32 px, 28 px sur mobile), texte `--fg` en capitales mono avec le halo de lisibilité du titre (`#head1`).
- **Survol / focus** : voile `--cta-tint`, contour visuellement à 2 px (ombre intérieure, sans décaler la mise en page), halo `--cta-ring`, l'icône avance de 3 px (0,3 s). Focus clavier : contour plein `--focus` de 3 px à 5 px du bouton. Rien ne bouge sous `prefers-reduced-motion`.
- **Contrastes mesurés sur les pixels de la photo** (lettres masquées en gardant leur halo, 2ᵉ et 98ᵉ centiles de luminance, 1440 × 900, 1024 × 768, 375 × 812) : texte ≥ 12,2:1 (jour) et ≥ 16:1 (nuit) ; contour ≥ 4,0:1 (jour) et ≥ 7,1:1 (nuit). Le test `loopTokens` vérifie `--cta-line` ≥ 3:1 et `--fg` ≥ 4,5:1 sur `--bg` dans les deux thèmes.
- Jetons retirés : `--cta-bg-1`, `--cta-bg-2`, `--cta-fg`, `--cta-edge`, `--cta-sheen`, `--cta-glow`.

## Relief au curseur et premier écran épuré (17/11/2026, `feat/hero-relief`)

- **Relief** (`utils/heroRelief.ts`, démarré par `LoopHome.vue` après `initLoop`) : un canvas WebGL (`.hrelief`) dans `#hphoto` redessine la photo du fond avec le même cadrage que le CSS. Le relief est déduit de la luminance (gradient à trois échelles), éclairé par une lumière rasante sous le curseur (arêtes face à la lumière allumées, autres ombrées, halo chaud, parallaxe légère). Nuit : l'extérieur de la lumière s'assombrit. Jour : ombrage plus discret. La lumière naît sous le curseur, s'éteint après 2,5 s d'immobilité, rendu à la demande, DPR ≤ 1,25.
- **Amélioration progressive** : rien n'est créé sans curseur fin (`pointer:fine` + `hover:hover`), sous 900 px, avec `prefers-reduced-motion`, en vue statique ou sans WebGL ; la photo CSS reste alors seule. Canvas décoratif (`aria-hidden`), contenu 100 % HTML. Aucune couleur brute ajoutée dans le CSS.
- **Épuration** : `initHeroClean()` pose `html.at-hero` tant que `scrollY < 60 %` de la hauteur ; horloge/altitude (`.hud`), rail d'altitude, grain et ligne de copyright s'effacent (fondu 0,5 s, sans transition en mouvement réduit). Les liens CV, Contact, mentions et accessibilité du pied de page restent.
- Vérifié : tests unitaires (218), captures nuit/jour à 1440 × 810 avec curseur sur le relief. **Non vérifié** : Lighthouse, e2e axe, parcours clavier, mobile réel, rendu sur GPU réel (captures en rendu logiciel), contraste du texte sous la lumière du curseur (non mesuré).

## Liseret beige en haut au défilement (17/11/2026)

**Symptôme** : au premier défilement depuis le hero, une bande abricot d'environ 16 px apparaissait tout en haut, puis se résorbait en une fraction de seconde (mesuré dans Chrome : 16 → 7 → 4 → 1 px).
**Cause** : la scène (`.stage`, `position: sticky`) prend une ou deux images de retard sur le défilement et laisse voir ce qui est derrière elle. En mode jour, c'est le ciel `body::after` (dégradé qui commence en `#EBC39C`), sans rapport avec la photo. Le gestionnaire de molette non passif de la carte (`passive: false`) fait passer le défilement par le fil principal, ce qui favorise ce retard.
**Première correction (abandonnée)** : une copie fixe de la photo derrière la scène. Elle ne se raccordait pas : le relief au curseur agrandit et décale la photo, la bande du haut montrait donc un autre cadrage (capture d'Adri du 17/11, 15 h 12).
**Correction retenue** (proposée par Adri) : la couleur du haut de l'image, `--hero-top` (mesurée sur les images : `#ECE0D0` le jour, `#182C42` la nuit, mêmes valeurs en version mobile).
- `#hback` (avant `<main>`, fixe) : aplat `--hero-top` derrière la scène ;
- `.htop` (dans `#s1`, juste après `#hphoto`, au-dessus de la photo et du relief, sous la montre) : fondu `--hero-top`, plein jusqu'à 7 % de la hauteur, nul à 24 % ;
- le vignettage `.lens::after` est masqué sur la même bande (sinon il assombrissait le haut de la scène la nuit et créait une marche) ;
- opacité `--phk` = celle de la photo du hero ; le ciel du mode jour s'efface d'autant.
Le haut de l'écran a toujours cette couleur : interstice ou non, il n'y a plus de raccord visible.
**Vérifié** : scène décalée de 90 px à la main (pire cas de la capture) dans Chrome : saut de couleur au raccord = 0, en jour et en nuit ; tests unitaires 221/221. **Limite** : le retard de la scène collée lui-même n'est pas corrigé (il vient du défilement), il est seulement rendu invisible sur le premier écran.

**Sans contour (17/11/2026, demande d'Adri)** : le bouton n'a plus de contour et l'icône plus d'anneau. Il reste le texte `--fg` (avec le halo du titre) précédé d'un triangle ▶ orange `--cta-line` (20 px, 18 px sur mobile), aligné sur la colonne de texte (marge négative égale au padding gauche). Survol / focus : voile `--cta-tint` en pilule, l'icône avance de 3 px. Focus clavier : contour `--focus` de 3 px (obligatoire, WCAG 2.4.7). La zone cliquable garde 56 px de haut. `--cta-ring` ne sert plus qu'à l'état actif (clic).

## Hiérarchie du hero (17/11/2026)

Ordre de lecture voulu : **titre > texte > action > montre**. La montre reste centrale dans sa moitié, mais ne domine plus le message.
- **Trois groupes** séparés par le rythme vertical : [surtitre + titre] (18 px), puis le texte (28 px au-dessus sur grand écran, 22 px ailleurs), puis l'action (40 px / 30 px). Avant : 14 / 12 / 22 px, tout semblait collé.
- **Titre** : `clamp(40px, 5vw, 76px)` sur grand écran (72 px à 1440 px, contre 60 px avant), interligne 1,04, interlettrage −0,01 em ; colonne élargie à `min(46vw, 680px)`.
- **Texte** : en retrait (opacité 0,84 la nuit, 0,8 le jour), 470 px de large au plus, `text-wrap: pretty` (pas de mot seul en dernière ligne). Contraste mesuré sur les pixels de la photo : jour 6,3:1 (5,1:1 sur mobile), nuit 11,5:1 (9,6:1 sur mobile).
- **Montre** : réduite de 14 % sur le premier écran large (`hs` dans `loop.js`, contre 8 % avant) et décalée de 7 % de plus vers la droite (`hk*1.07`) ; taille et position normales dès « S'équiper ». Les zones cliquables du cadran suivent.
- Mêmes règles avant et après le démarrage de la boucle (`html:not(.loop-live)` / `html.hero-split`) : rien ne bouge à l'arrivée de la 3D.
**Vérifié** : axe 0 violation (jour, nuit, mobile) ; captures 1920 × 1080, 1440 × 900, 1024 × 768, 375 × 812 ; 221 tests unitaires.

## Indication d'accueil sur le cadran (17/11/2026)

Au chargement de la montre, **le cercle de la zone « Expérience »** pulse (`.hot.hint`) : c'est le même cercle que celui du focus clavier et du survol (`--acc`), animé par une onde (`hotPulse`, ombre qui s'élargit). Une **micro-carte** (`#dhint`) apparaît juste à côté :
« EXPLORER L'INSTRUMENT » / « Certains éléments du cadran révèlent mon univers. » / « BOUGEZ POUR DÉCOUVRIR · CLIQUEZ POUR EXPLORER » (« TOUCHEZ POUR EXPLORER » sur écran tactile, `hover: none` ou `pointer: coarse`). Tout est en français (le waypoint orange séparé et les textes anglais ont été retirés le 17/11/2026 à la demande d'Adri).
- **Position** : posée par `placeHot` (loop.js), à droite et en dessous du cercle `exp`, gardée dans l'écran ; elle suit la montre et s'efface avec les zones du cadran.
- **Durée** : une fois par visite (`sessionStorage['cordee-hint']`) ; disparaît (carte et pulsation) au premier clic, touche, molette, toucher ou survol d'une zone du cadran, sinon après 8 s (`HINT_MS`). Le simple mouvement de la souris ne la ferme pas.
- **Accessibilité** : carte décorative (`aria-hidden`, classe `decor` pour FIELD MODE) ; les zones du cadran ont leur propre nom accessible. Sous `prefers-reduced-motion`, le cercle reste fixe (pas d'onde). Absente en vue statique.
**Vérifié** : cercle animé et carte affichés à l'arrivée, disparition à la première interaction et après 8 s, pas de débordement du texte, axe 0 violation, captures jour / nuit 1440 et 1024, mobile tactile 375.

## Cadran : infobulle holographique et verre saphir (17/11/2026)

**Infobulle des zones du cadran** (`#tip`, toujours `role="tooltip"`, texte HTML) : panneau de verre dépoli (`--card` à 86 % la nuit, 90 % le jour, `backdrop-filter: blur(14px) saturate(1.4)`), liseré `--holo-edge`, reflet irisé (`--holo-a` cuivre, `--holo-b` bleu) dont la position `--sx` suit la souris, filet qui la relie à la zone survolée. Elle **pivote avec le cadran** : `--rx` / `--ry` reprennent l'orientation réelle de la montre (`stand.rotation`, ×0,6, bornée à ±12° / ±16° pour rester lisible), posées par `placeHot`. Apparition par léger déplacement + fondu (0,25 s), fondu seul sous mouvement réduit.
Contraste : pire cas calculé (verre sur la zone la plus défavorable) titre ≥ 10:1, description ≥ 5,6:1 la nuit ; ≥ 11:1 le jour (la description passe en `--fg` le jour : `--muted` descendait à 4,1:1 sur le verre clair au-dessus du cadran blanc).

**Verre saphir** (`sapMat`, `loop.js`) : couche additive au-dessus des reflets peints du verre (`z = .165`). La lumière se reflète à l'opposé du curseur (parallaxe) : bande de reflet en diagonale décomposée en rouge / vert / bleu légèrement décalés (dispersion, effet de réfraction ; l'écart grandit quand la lumière s'éloigne du centre), reflet secondaire fin, liseré de Fresnel côté lumière, petit point lumineux. Pilotée par le ressort de la souris (`tiltS`), donc immobile sans souris ; intensité 0,55 le jour (cadran clair) ; s'efface avant la plongée dans le verre (`p` .19 → .24). Volontairement discrète : le texte du cadran reste lisible.

**Mouvement réduit** : l'accueil passe en vue statique (pas de 3D) ; zones du cadran, infobulle et verre n'existent pas, leur contenu est dans le HTML. **Vérifié** : axe 0 violation (jour, nuit, focus clavier sur une zone), captures Chrome jour / nuit souris à gauche et à droite.

## Cadran : approche d'une zone à la souris (17/11/2026) — retirée

Essayée puis **retirée le même jour** à la demande d'Adri : les zones du cadran sont trop proches les unes des autres, l'illumination à l'approche (`--pk`, rayon 90 px), le cercle de ciblage (`.hot::before`) et l'ouverture de l'annotation à distance (`nearKey`) faisaient clignoter plusieurs cercles à la fois. Les cercles ne réagissent plus qu'au survol direct, au clic et au focus clavier. Le léger pivot de la montre vers l'utilisateur pendant la visée d'une zone (`aimK`) est conservé : il ne se déclenche qu'au survol, au focus ou au clic.

## Cadran épuré (17/11/2026, piste 1 retenue)

Trois pistes ont été étudiées : (1) cadran épuré, (2) cadran altimètre lié au défilement, (3) écran qui change (identité → altimètre → boussole au bivouac). **Piste 1 retenue** par Adri. Raisons : la plus lisible et la plus rapide ; la montre du hero n'est visible qu'au premier écran et sur « S'équiper » (elle disparaît dans la plongée vers la carte vers p = .30), ce qui limitait l'intérêt d'un altimètre ; le site a déjà un altimètre (rail à droite, « ALT … m » en bas à gauche) ; la montre du bivouac est un autre objet 3D.
- **Sur le cadran** (`makeDial`) : graduations, N E S O, le nom, la ligne de métier (jusqu'à 46 px sur 860 px de large, contre 31 px / 800 avant) et l'aiguille. Retirés : intercardinaux (NE, SE, SO, NO), degrés (30, 60…), expérience (`xpLabel` / `xpValue`) et qualités (Résilience, Écoute, Stabilité, Curiosité).
- **Où sont passées les valeurs** : dans le HTML. Chaque zone du cadran garde son nom accessible (`aria-label`), l'infobulle holographique les affiche au survol, à l'approche et au focus, le paragraphe `sr-only` du hero les liste, et la visite guidée les parcourt.
- **Zone de lecture** (`drawReadout`) : elle ne répète plus le texte des zones du cadran (doublon de l'infobulle) ; elle garde l'aperçu des outils au survol des boutons du boîtier dans « S'équiper ».
- **Admin › Profil › Cadran de la montre** : les champs « Libellé d'expérience » et « Valeur » sont retirés du formulaire (sans effet désormais) ; les données restent en base et dans `/api/loop-content` (`dial.xpLabel`, `dial.xpValue`), rien n'est perdu. Nom et ligne de titre restent modifiables.

**Ligne de métier retirée (17/11/2026, demande d'Adri)** : le cadran ne porte plus « DÉVELOPPEUR × MANAGEUR × FORMATEUR ». Restent graduations, N E S O, le nom et l'aiguille. Le repère « ATELIER » s'affiche encore à cette place au survol d'un bouton du boîtier dans « S'équiper » (avec le nom de l'outil). Le champ « Ligne de titre » est retiré d'Admin › Profil › Cadran (la donnée `loopDialRole` reste en base et dans l'API). Le métier est dit par le surtitre et le texte du hero.

**Zones et métier (17/11/2026, demande d'Adri)** :
- Le cadran ne garde que **quatre zones interactives**, les points cardinaux (`HOT` : N Résilience, E Écoute active, S Stabilité, O Ouverture d'esprit). Les zones « Adrien Neyron » (centre) et « Expérience » sont retirées, avec leurs infobulles.
- **« DÉVELOPPEUR - MANAGER - FORMATEUR »** est peint sous l'aiguille en **arc qui suit la courbure du cadran** (`makeDial` : chaque lettre posée sur un cercle de rayon 330 autour du centre, haut des lettres vers le centre, lecture de gauche à droite ; arc ≤ 2,3 rad ≈ 130°, police jusqu'à 36 px réduite pour tenir dans l'arc, interlettrage 8 %, orange `P.N`). Ses extrémités restent à ~160 px de O et E, et le bas à ~30 px au-dessus du S. Texte fixe dans le code (le champ admin `loopDialRole`, qui contenait « MANAGEUR », n'est plus utilisé).
- **Indication d'accueil** : le cercle qui pulse est celui de « Écoute » (E). La carte se place à droite du cercle s'il y a la place, sinon sous le cadran (sous le cercle « S ») : elle ne masque jamais le cadran.

## Infobulle HUD des zones du cadran (17/11/2026)

Demande d'Adri : l'infobulle `#tip` des quatre zones cardinales devient une **infobulle HUD flottante**.

- **Verre sombre identique jour et nuit** (c'est un instrument, pas une carte de page) : voile pierre `rgba(var(--hud-bg), var(--hud-a))` = stone-900 à 60 %, fines lignes de balayage (`--hud-fg` à 4 %) pour la texture, reflet holographique `--holo-a` qui suit la souris, flou `backdrop-filter: blur(24px) saturate(1.3) brightness(.62)`. Sans `backdrop-filter`, le voile monte à 88 %.
- **Bordure cuivre subtile** `--hud-edge` (cuivre à 30 %), **ombre portée profonde** `--hud-shadow` (deux couches), **lueur cuivrée** `--hud-glow` quand la zone est survolée, a le focus ou est épinglée (l'infobulle elle-même reste `pointer-events: none` pour ne pas voler le survol de la zone).
- **Badge** en haut : depuis le 17/11/2026 au soir, il affiche la valeur du cadran sous la zone (« N · Nord », « E · Est », « S · Sud », « O · Ouest », champ `c` de `HOT`, écrit dans `#tipK`) au lieu de « Expérience » ; (mono, majuscules, `--hud-badge`) avec un **voyant pulsé** `--hud-dot` (`hudPing`, 1,6 s ; fixe sous `prefers-reduced-motion`). Le badge est `aria-hidden` : la zone annonce déjà son nom.
- **Trait lumineux horizontal sur bureau** (largeur ≥ 1000 px) : `placeHot` pose `.side-r` ou `.side-l`, l'infobulle se place à 40 px (`TIP_LEAD` = `--lead`) de l'anneau, centrée verticalement, reliée par un trait cuivré lumineux. « O » s'ouvre vers la gauche, N / E / S vers la droite (repli de l'autre côté si la place manque). Sur mobile : sous la zone, filet vertical.
- **Contrastes** : pire cas analytique (fond blanc assombri par le filtre) titre ≥ 7:1, description ≥ 5,4:1, badge ≥ 5,3:1 (test `loopTokens`) ; mesuré sur le rendu Chrome : ≥ 5,8:1 en jour, ≥ 10:1 en nuit.
- Jetons `--hud-*` déclarés dans les deux palettes (mêmes valeurs).

### Contenu de l'infobulle : titre, phrase, exemple (17/11/2026)

Demande d'Adri : le badge porte le **titre** de la zone (« Résilience », « Écoute active », « Stabilité », « Ouverture d'esprit ») ; dessous, la **phrase** en serif (« Cap fixe face aux bugs. »…) ; puis, séparé par un filet cuivré, un **exemple court** préfixé « Ex. » (champ `x` de `HOT` dans `loop.js`, textes fixes, pas dans /admin). Les exemples sont des propositions à valider par Adri : aucun chiffre ni nom de client.

- Accessibilité : le bouton de zone a pour nom le titre seul ; la phrase et l'exemple sont lus via `aria-describedby="tip"` au focus (plus de répétition).
- Placement sur bureau : le trait part de l'anneau de la zone et **sort de la lunette** (longueur variable, `--lead` posé par `placeHot`, rayon `TIP_DIAL_R` = 2,3) pour que l'infobulle ne recouvre jamais le cadran : E à droite, O à gauche, N et S à droite (sinon à gauche). Infobulle 230 px de texte au plus. S'il n'y a pas la place (E sur un écran de 1280 px), l'infobulle passe sous la zone avec le filet vertical.

## Cadran : azimut en direct et signature d'horloger (17/11/2026)

Demande d'Adri (« en tant que web designer ») : remplacer le texte du cadran par de la donnée vivante ou symbolique.

- **Azimut en direct** à la place du nom : « 066° ENE » (degrés sur 3 chiffres en `P.val`, 104 px ; point de la rose des vents en français sur 16 secteurs en `P.N`, `AZ16`, agrandi de 52 à 80 px le 18/11/2026 car peu lisible ; l'ensemble est réduit s'il dépasse 490 px). Dessiné dans la plaque de lecture `readCanvas` (512 × 256, `drawReadout`), placée en haut du cadran (`roMesh.position.y` .70) ; elle redescend au centre (−.32) pour la description d'un outil dans « S'équiper », où le nom de l'outil et « ATELIER » reviennent en haut. L'angle vient de l'aiguille sans son léger tremblement (`nRot`), donc les chiffres ne clignotent pas ; la texture n'est redessinée que quand le degré entier change. L'aiguille suit la souris (ou la boussole du téléphone) et pointe la zone visée : l'azimut affiche alors 000° N, 090° E, 180° S, 270° O.
- Choix fait : l'azimut plutôt que le nom de l'étape (01 · CAP…), parce que c'est la donnée que l'aiguille montre réellement.
- **Signature en arc** (remplace « DÉVELOPPEUR - MANAGER - FORMATEUR ») sur **deux arcs** depuis le retour d'Adri (« illisible » sur une seule ligne, ≈ 7 px à l'écran) : `DIAL_SIG` = « CALIBRE AN-01 » (46 px sur 1024, rayon 290) puis « RGAA 4.1 · WCAG 2.1 AA » (38 px, rayon 340, le haut du « S » est à ~359), interlettrage .12, couleur des lettres E/S/O (`P.card`). À 1440 px : ≈ 12 px et 10 px à l'écran ; sur mobile (cadran ≈ 150 px), ça reste petit. Pas de coordonnées GPS ni de lieu : aucune n'est vérifiée dans la trace (règle « ne pas inventer de coordonnées »). « RGAA-2.1 » proposé dans la demande n'existe pas : le RGAA en vigueur est la 4.1, qui s'appuie sur WCAG 2.1.
- Le champ /admin « Nom » du cadran est retiré du formulaire (sans effet désormais) ; `loopDialName` reste en base et dans l'API.
- Le cadran est décoratif (`aria-hidden`) : l'azimut n'est pas annoncé.

### Bas du cadran : l'étape en cours, en texte droit (17/11/2026)

Demande d'Adri : l'écriture du bas n'est plus courbe et ne porte plus la signature « CALIBRE AN-01 · RGAA 4.1 · WCAG 2.1 AA » (retirée, `DIAL_SIG` supprimé) ; elle affiche **l'étape en cours**, droite : numéro en orange (`P.N`) + nom (`P.val`), 50 px sur 1024 (réduit au-delà de 600 px de large), à 222 px sous le centre depuis le 17/11/2026 au soir (« remonte l'indicatif » : il était à 292, collé au « S ») ; il répond à l'azimut placé au-dessus du centre, et la queue de l'aiguille pointée au sud ne le touche pas.

- `DIAL_STEPS` (`loop.js`) reprend les noms du menu « Étapes » : 01 LA TRACE, 02 S'ÉQUIPER, 03 L'ASCENSION, 04 LE RANDONNEUR, 05 LE BIVOUAC. Si un nom change dans `data/navigation.ts`, le changer ici aussi.
- `update()` calcule l'étape où la montre est visible (`p < CSP` → 01, jusqu'à la carte → 02, au bivouac → 05) et ne redessine le cadran (`makeDial`) que quand elle change.
- Vérifié : « 01 LA TRACE » au premier écran, « 02 S'ÉQUIPER » via `/#equiper`. Le bivouac (05) n'a pas été vérifié.

## « Le cadran se montre » — étape 1 : balises et secteurs (17/11/2026)

Brief harmonisé avec Adri (trois étapes séparées : 1. balises + secteurs, 2. amorce automatique + micro-légende, 3. viseur). Principe : on vise un point cardinal, l'aiguille s'y cale, sa carte HUD s'ouvre ; un seul signal actif à la fois.

- **Secteurs** (`sectorAt` / `updateSector`, `loop.js`) : 4 quarts de 90° couvrent tout l'écran de la montre (souris et stylet). Angles mesurés vers les boutons de zone projetés (l'inclinaison de la montre est prise en compte). Zone neutre au centre (`SECT_DEAD` 18 % du rayon : on garde le secteur en cours) et tolérance de 6° aux frontières (`SECT_HYST`) : vérifié, des allers-retours de ±3° autour de la frontière N/E ne basculent qu'une fois. Réévalué à chaque image (la montre pivote sous une souris immobile). Hors du cadran : rien d'actif. Clic dans un secteur = épingle sa carte (comme le bouton), Échap désépingle. Les boutons `.hot` ne réagissent plus au survol eux-mêmes ; ils restent pour le clavier (focus = même état) et le toucher.
- **Point actif** : la lettre du cadran passe en orange et grossit de 12 % (`dialAimK`, `makeDial` redessiné seulement au changement) ; plus d'anneau au survol ni à l'épinglage. L'anneau `--acc` reste **au focus clavier** (WCAG 2.4.7).
- **Balises** (`.hot::after`) : point `--hud-dot` de 4 px en haut à droite de chaque lettre, lueur `--hud-glow`, respiration 3,2 s décalée de 0,8 s par point (`--bd`). Quand un point est visé, les trois autres baissent (.25) et la balise active reste allumée. Le premier secteur visé arrête la respiration pour la visite (`sessionStorage['cordee-beacon']`, classe `.beacons-still`). Fixes sous `prefers-reduced-motion`. Décoratives (pseudo-élément d'un bouton déjà nommé).
- Clic sonore discret (`tickSoft`) à chaque changement de secteur, seulement si le son est actif et hors mouvement réduit.
- En attente de l'étape 2 : l'ancienne indication (pulse sur « E » + carte « Explorer l'instrument ») est encore là ; l'amorce la remplacera.

### Révision du 18/11/2026 : lettres qui s'éclairent, cartes à l'azimut des points

Proposition d'Adri, appliquée : **plus de balises** (points cuivrés retirés, CSS `.hot::after` et `sessionStorage['cordee-beacon']` supprimés) et **plus de secteurs de 90°**.

- L'aiguille suit la souris et l'azimut défile en direct. Quand la souris passe **à l'azimut d'un point cardinal** (±12° autour de N, E, S, O, vu du centre du cadran : `AZ_IN`), l'aiguille s'y cale, **la lettre s'éclaire** (orange, +12 %, halo `shadowBlur` sur le cadran) et la carte HUD s'ouvre. On ne quitte le point qu'au-delà de ±18° (`AZ_OUT`) : pas de bascule. Entre deux points, aucune carte.
- Zone utile : **tout autour de la montre**, jusqu'à 2,6 rayons d'écran (`AZ_REACH`, ≈ 300 px à 1440 px), hors du centre (18 %). Première version limitée à l'écran + lunette (1,18 rayon) : « en pratique ça ne marche pas » (Adri), car on tourne la souris autour du boîtier, pas dans le petit écran. Balayage vérifié à 0,6 / 1 / 1,4 / 2 / 2,5 rayons : les 4 cartes s'ouvrent à leur azimut, rien entre ; à 3 rayons, plus rien (la colonne de texte n'est pas concernée). Clic quand un point est visé = épingle. Clavier et toucher inchangés (boutons `.hot`, anneau au focus clavier).
- Vérifié (nuit et jour) : 45° rien, 80–100° Écoute active, 112–135° rien, 180° Stabilité, 200° rien, 270° Ouverture d'esprit, 355–0° Résilience.

### Fermeture des cartes à l'étape suivante (18/11/2026)

Règle d'Adri : les cartes HUD du cadran se ferment **obligatoirement** quand on passe à l'étape suivante. Dans `placeHot`, dès que les zones du cadran ne sont plus disponibles (`sectorOn` faux : « S'équiper », carte, vue statique), l'épinglage, le survol et le point visé sont effacés, la carte se ferme et le focus quitte le bouton de zone. Vérifié dans Chrome : carte épinglée au clic, ouverte à l'azimut avec la souris immobile, ouverte au clavier → fermée après défilement dans les trois cas.

### Portée sur toute la page (18/11/2026)

Demande d'Adri : le rayon d'action des points cardinaux couvre **toute la page** (`AZ_REACH = Infinity`, avant 2,6 rayons d'écran). Seule reste la zone neutre au centre du cadran (18 %). Conséquence assumée : la souris sur la colonne de texte à gauche est à l'azimut d'« O » (≈ 270°), donc la carte « Ouverture d'esprit » s'ouvre quand on lit le titre ; en haut à gauche ou sur le bouton « Lancer la visite guidée », on est entre deux points, rien ne s'ouvre. Vérifié dans Chrome (1440 × 900) : haut de page → Résilience, bord droit → Écoute active, bas → Stabilité, titre à gauche → Ouverture d'esprit, coin haut-gauche et bouton → rien.

## Survol jour des boutons « CV » et « Contact » (18/11/2026)

Demande d'Adri : un survol harmonieux en mode clair pour les deux pastilles du pied de page. Avant : remplissage rose délavé (cuivre 22 % sur `--card`). Maintenant (jour seulement, `loop.source.css`) : la pastille se remplit du cuivre de la charte `--acc-text`, bordure assortie, texte et icône en `--brand-fill` (contraste 5,0:1), élévation de 1 px et ombre teintée cuivre ; transition 0,25 s ; même état au focus clavier (plus l'anneau de focus) ; sans élévation sous `prefers-reduced-motion`. Mode nuit inchangé. Vérifié dans Chrome (couleurs calculées au survol).

## Pastille « Cliquer sur les boutons de la montre » retirée (18/11/2026)

Demande d'Adri : à l'étape 02 (« S'équiper »), la pastille `#eqTip` qui apparaissait sous la montre quand la souris bougeait est supprimée : élément HTML, styles `.eq-tip`, minuterie et variables de `loop.js` (`EQ_TIP_MS`, `eqMoved`, `eqOff`, `pushUsed`). Les boutons du boîtier et les cartes d'outils fonctionnent comme avant. Retour arrière possible par git (commit précédent `633058f`). Vérifié dans Chrome via `/#equiper` : plus de pastille, aucune erreur JavaScript.

## Brouillard de « S'équiper » identique à celui de l'accueil (18/11/2026)

Demande d'Adri : à l'étape 02, un effet brouillard sur la moitié droite, comme celui de la moitié gauche à l'étape 01. Le voile existait déjà (`.hphoto::before`, `--ph-r`, même dégradé que `::after` en miroir), mais il était **invisible en pratique** : un pseudo-élément `::before` est peint avant les enfants, et à `z-index: 1` le canvas du relief au curseur (`.hrelief`, z 1, opaque) le recouvrait ; `::after`, peint après, restait au-dessus (d'où le brouillard à gauche seulement). Correctif : les deux voiles à `z-index: 2`. Vérifié dans Chrome (1440 × 900, jour et nuit) : la moitié droite de « S'équiper » est maintenant voilée comme la gauche de l'accueil ; l'accueil est inchangé.

## Clignotement de l'aiguille : au moment du zoom (18/11/2026)

À la demande d'Adri, l'aiguille du cadran ne clignote plus dès l'arrivée sur « S'équiper » : le clignotement (et le halo qu'il dessine, `transW` / `needleBlink` / `drawNeedleHalo` dans `loop.js`) commence quand le défilement se tourne vers le cadran, c'est-à-dire avec le zoom (`zi = sm(.20,.30,p)`) et le retour de la montre au centre. Fenêtre : apparition de p = .20 à .235 (avant : .10 à .15), plein jusqu'à .285, disparition à .32 (inchangé). Pendant « S'équiper » (arrêt du menu à p = .155), l'aiguille reste donc fixe et n'attire plus l'œil loin des boutons du boîtier.

## « Explorer l'inventaire complet » à la place de la pilule (18/11/2026)

À la demande d'Adri, la pilule centrée en bas de l'écran « Voir tout l'équipement → » (`p.scene-more#eqMore`, `a.cnt`) est **supprimée**. Le lien vers `/ai-tools` prend place dans la hiérarchie de « S'équiper » : dans le bloc `#head2`, juste sous le paragraphe, aligné à gauche avec le texte (grand écran : colonne de droite).

- Style : le même que « Lancer la visite guidée » (`.cta`) : fond transparent, texte `--fg` en capitales JetBrains Mono, flèche ↗ orange `--cta-line` (SVG décoratif, `aria-hidden`), voile `--cta-tint` au survol / focus avec la flèche qui glisse de 2 px en diagonale (immobile sous `prefers-reduced-motion`), contour de focus `--focus` 3 px, cible 48 px de haut. Classe `.eq-cta`, conteneur `.eq-more`.
- Intitulé (RGAA 6.1, lien explicite) : « Explorer l'inventaire complet (n outils) ». Le nombre est **le vrai nombre d'outils de la page `/ai-tools`**, jamais saisi à la main : `aiToolCount` de `/api/loop-content` (outils en base), sinon la liste de secours `data/ai-tools.ts` (6 aujourd'hui, comme le fait `stores/aiTools.ts`). Il est posé côté serveur par `applyLoopContent` (`toolCount`, `utils/loopMarkup.ts`) : lisible sans JavaScript. Le balisage par défaut de `loop.html` porte le nombre de la liste de secours (testé). Le groupe « (n outils) » est insécable.
- Visible et focalisable avec le titre (`.on` quand l'opacité de `#head2` > .5, `visibility:hidden` sinon) ; toujours visible en vue statique.
- Ordre du DOM : paragraphe → lien → cartes d'outils (`tests/e2e/home.spec.ts`).
- Les règles `.scene-more` (seul ce lien les utilisait) sont retirées ; `body.static #s1 #eqMore` aussi.
- Le brief proposait « 12 outils » : le site n'en affiche que 6 en local (base vide, liste de secours) ; le nombre suit la base dès que des outils y sont saisis dans /admin › Outils IA.

## « S'équiper » : HUD connecté, étape 1 (18/11/2026)

Fini le survol « à l'aveugle » des poussoirs. Choix d'Adri : **6 outils, 6 crans** (les outils réels, aucun texte inventé), **les 6 cartes remplacées par une carte HUD**, travail **en 2 étapes**. Étape 1 faite ; étape 2 (la montre pivote légèrement, le poussoir 3D s'enfonce) à venir.

- **Repères sur les poussoirs** : chaque poussoir (`.push`, 44 px) porte un point cuivré `.pb-dot` (`--cta-line`) et son numéro `.pb-n` (01 à 06) posé vers l'extérieur du boîtier (`--ox` / `--oy`, calculés dans `placePush`), sur une pastille de verre sombre (texte `--hud-muted`, `--hud-fg` actif). Le poussoir actif pulse (`hudPing`) ; au survol, le point grossit.
- **Carte HUD** `#eqHud` : même verre que l'infobulle du cadran (`--hud-*`, `backdrop-filter … brightness(.62)`, contraste couvert par le test `loopTokens`), avec le badge « Outil 01 / 06 », le nom (serif), la phrase de l'outil (`TOOLS[i].d`) et « Ouvrir la fiche → » (`openTool`, même fiche qu'avant ; absent pour l'Analyseur GPX « À venir », le panneau devient alors focalisable). Grand écran : dans la colonne du texte, sous « Explorer l'inventaire complet ». Écran étroit : en bas, au-dessus du pied de page (version compacte, sans badge sous 900 px).
- **Fil cuivré** `#eqWire` (SVG 1 px, `--cta-line`, lueur `--hud-glow`) : du poussoir actif vers un anneau autour du boîtier, qu'il suit en arc jusqu'en face de la carte, puis jusqu'à la carte ; il se redessine à chaque changement (0,45 s, sans animation sous mouvement réduit).
- **Sélection** (`eqSel`, `eqSelect` dans `loop.js`) : 01 à l'arrivée sur l'étape ; clic sur un poussoir, clic sur un onglet, ou Tab puis ← → Début Fin dans le sélecteur (onglets ARIA `role=tab`, `aria-selected`, tabulation itinérante, activation automatique). L'outil sélectionné s'affiche aussi sur l'écran de la montre (`toolAim`, comme le survol avant) et l'aiguille pointe vers lui.
- **Accessibilité** : les poussoirs sont des raccourcis souris / tactile (`aria-hidden`, `tabindex=-1`) ; clavier et lecteurs d'écran passent par les onglets (nom accessible « 01 Calculateur d'allure »…, numéro visible inclus) et le panneau (`aria-labelledby` sur l'onglet actif). Onglets et bouton : 44 px. La carte se masque (et rend le focus) en quittant l'étape. axe : 0 violation sur la carte et les poussoirs, jour et nuit.
- Les 6 cartes `#tools` ne sont plus affichées hors vue statique (`body:not(.static) #s1 #tools{display:none}`) ; la vue statique (et donc le mouvement réduit) garde la liste complète, sans HUD ni fil.

## « S'équiper » : HUD connecté, étape 2 (18/11/2026)

Validée par Adri après l'étape 1, avec une consigne : que les repères s'harmonisent naturellement avec les boutons de la montre.

- **La lumière est sur le bouton 3D** : chaque poussoir porte une LED cuivrée posée sur son dessus (`pushCaps[i].led`, disque `MeshBasicMaterial` #F08A4B, enfant du poussoir) avec un halo additif (`glow`, texture radiale `ledTex`). En veille : LED à 45 %, sans halo ; poussoir actif : LED pleine qui respire (≈ 2 s) et halo ; éteintes hors de l'étape. Le point HTML `.pb-dot` de l'étape 1 est retiré : le bouton 44 px, son numéro et le départ du fil sont maintenant projetés sur la LED (`PUSH_Z` = .07, face avant du poussoir) au lieu du centre du poussoir.
- **Numéros façon lunette** : petite plaque rectangulaire gris boîtier (`.pb-n`, radius 4 px, texte `--hud-muted`), cuivrée (`--hud-badge`) pour l'outil actif. Contraste : verre à 72 % assombri par `brightness(.62)`, ≥ 7:1 dans le pire cas (fond blanc).
- **Le poussoir s'enfonce** : à chaque sélection (poussoir, onglet cliqué, flèches du clavier), `PRESS[i]` = 1 : le poussoir rentre de 0,08 dans le boîtier tout de suite, puis ressort sur ~0,4 s (décroissance exponentielle) ; le poussoir actif reste engagé de 0,015. La remise à 01 à l'arrivée sur l'étape n'enfonce rien.
- **La montre pivote** : ressort amorti `eqRot` ajouté aux rotations du boîtier (`stand.rotation`) : la pression la repousse un instant, puis elle se tourne légèrement vers le poussoir actif (≈ 4° en lacet, 3° en tangage) ; retour à 0 en quittant l'étape. Calcul dans `eqAnim(dt)` (`loop.js`).
- Mouvement réduit : la page est en vue statique (pas de 3D) ; par sécurité `eqAnim` ne fait ni recul ni respiration si `reduce`.

## Plus de descriptif d'outil sur le cadran (18/11/2026)

À la demande d'Adri, l'écran de la montre n'affiche plus la phrase de l'outil sélectionné dans « S'équiper » (branche « outil » de `drawReadout`, `loop.js`, laissée vide). Restent sur le cadran : le nom de l'outil et « ATELIER » (`makeDial`, `dialOver`), et l'étape en bas (« 02 S'ÉQUIPER »). La phrase reste dans la carte HUD `#eqHud`. L'accueil (azimut en direct) ne change pas.

### Plus de numéros autour des poussoirs (18/11/2026)

À la demande d'Adri, les petites plaques 01 à 06 posées autour des poussoirs de la montre (`.pb-n`) sont retirées (HTML injecté par `loop.js`, règles CSS, calcul `--ox` / `--oy` dans `placePush`). Chaque poussoir garde sa LED cuivrée 3D, sa zone cliquable de 44 px (`.push`, `aria-hidden`, hors tabulation) et le fil cuivré vers la carte. Les numéros restent dans les onglets de la carte HUD (`#eqTabs`), qui sont l'accès clavier et lecteur d'écran. Les mentions de `.pb-n` plus haut dans ce document décrivent l'état antérieur.

### Le pied de page glisse vers la droite (18/11/2026)

À la demande d'Adri, entre l'étape 1 et l'étape 2, les liens du pied de page (CV, Contact, mentions, accessibilité, admin) ne sautent plus du centre vers la droite : ils glissent en 0,8 s (`cubic-bezier(.22,.8,.24,1)`).

- **Déclencheur** : la classe `at-hero` sur `<html>` (posée par `initHeroClean`, `utils/heroRelief.ts`, tant que le défilement est sous 60 % de la hauteur d'écran). Inchangé.
- **Technique** : `justify-content` ne s'anime pas. Le pied de page garde donc toujours sa mise en page « copyright à gauche, liens à droite » (`space-between`) et, au premier écran, `translateX(calc(50% - 50cqw))` ramène le groupe de liens au centre (`50%` = sa demi-largeur, `50cqw` = la demi-largeur du pied de page, déclaré `container-type: inline-size`). En quittant le haut, la translation revient à 0 avec une transition.
- **Limites** : écrans ≥ 900 px seulement (en dessous, les liens restent centrés comme avant) ; pas d'animation sous `prefers-reduced-motion` ; aucun décalage en vue statique.
- **Mesuré (Chrome, 1440 px)** : centre du groupe à 720 px au premier écran, 1126 px à 200 ms, 1250 px à 900 ms (bord droit à 1420 px, comme avant) ; retour au centre en remontant. À 1024 px, le groupe est centré au premier écran.

### Plus de carte « Explorer l'instrument » au cadran (18/11/2026)

À la demande d'Adri, la micro-carte d'explication de l'étape 1 posée à côté du cadran (`#dhint` : « Explorer l'instrument · Certains éléments du cadran révèlent mon univers · Bougez pour découvrir · Cliquez pour explorer ») est retirée : HTML (`loop.html`), styles `.dhint` / `.dh-*` (`loop.source.css`) et son placement dans `placeHot` (`loop.js`). Elle était décorative (`aria-hidden`), donc rien ne manque au lecteur d'écran : les zones du cadran gardent leur nom accessible.

Reste inchangé : le cercle de la zone « E » pulse une fois par visite au chargement (`.hot.hint`), s'arrête à la première interaction ou après 8 s, et reste fixe sous `prefers-reduced-motion`. Les mentions de `#dhint` plus haut dans ce document décrivent l'état antérieur.

### Plus de sous-titre « ATELIER » au cadran (18/11/2026)

À la demande d'Adri, le sous-titre « ATELIER » peint sous le nom de l'outil sur l'écran de la montre (`makeDial`, branche `dialOver`, `loop.js`) est retiré. En « S'équiper », le cadran n'affiche plus que le nom de l'outil sélectionné (en haut), N E S O, l'aiguille et « 02 S'ÉQUIPER ». Le nom, la phrase et le lien vers la fiche restent dans la carte HUD (`#eqHud`). Rien ne change pour le lecteur d'écran : le cadran est un canvas décoratif.

### La carte HUD part avec le bloc « S'équiper » (18/11/2026)

À la demande d'Adri, en défilant vers la suite, la carte `#eqHud`, le fil cuivré `#eqWire` et les zones cliquables des poussoirs s'effacent **en même temps** que le bloc « S'équiper » (`#head2` : surtitre, titre, paragraphe, lien inventaire). Avant, ils restaient jusqu'à `CEND` (p .26 → .29 en grand écran), alors que le titre était déjà parti à .17 → .20.

- **Technique** : `eqVis(p)` dans `loop.js`, utilisé par `placeHud` et `placePush` : le minimum entre leur propre apparition (`trap(p, CSP, CSP+.03, CEND…)`) et l'opacité de `#head2`, une fois l'apparition terminée (l'arrivée de la carte ne change pas). La carte redevient visible en remontant.
- **Mesuré (Chrome)** : à 1440 px et à 768 px, opacités de `#head2`, de la carte et du fil identiques à chaque pas de défilement (1 → .9 → .69 → .14 → 0 en grand écran), carte en `visibility:hidden` dès 0.

### « Explorer l'inventaire complet » part avec le paragraphe (18/11/2026)

À la demande d'Adri, le lien `#eqMore` ne disparaît plus d'un coup à mi-fondu : il est dans `#head2` et suit donc déjà son opacité, mais `loop.js` le passait en `visibility:hidden` dès que `#head2` descendait sous 0,5 (pour qu'il ne reste pas atteignable au clavier quand il est presque invisible). Le seuil est maintenant de 5 %, celui des textes de scène (`crisp`) : le lien s'efface dans la continuité du paragraphe et n'est retiré (plus de focus possible) qu'une fois invisible. Mesuré (Chrome 1440) : visible à 0,71, 0,44 et 0,17 d'opacité, retiré à 0, comme le paragraphe.

### Le cadran annonce l'étape 3 avant la plongée (18/11/2026)

À la demande d'Adri, quand le paragraphe « S'équiper » (`#head2`) a disparu au défilement, le bas du cadran passe de « 02 S'ÉQUIPER » à « 03 L'ASCENSION », avant la plongée dans le cadran vers la carte des étapes. `dialStep` (`loop.js`, à côté du calcul de l'aiguille) vaut 2 dès que `p > CSP + .03` et que l'opacité de `#head2` est sous 5 % ; en remontant, le paragraphe revient et le cadran repasse à « 02 ». Le cadran n'est redessiné qu'au changement d'étape. Vérifié en capture à 1440 px (02 pendant le fondu, 03 juste après) ; à 768 px le paragraphe part plus tard (p ≈ .28), le changement suit.

### Plus d'éléments invisibles dans l'ordre de tabulation (18/11/2026)

À la demande d'Adri (« beaucoup d'éléments invisibles passent en Tab ; supprimer ceux qui ne servent plus »).

**Inventaire** (Chrome 1440, Tab depuis chaque scène, puis relevé de tous les éléments atteignables à 61 positions du défilement, avec leur opacité réelle = produit des opacités des ancêtres) :

| Élément | Constat | Décision |
|---|---|---|
| Panneau du projet `#stopCard` (« ✕ », « Fiche … ») | atteignable à 0 % d'opacité sur une large part du défilement (p .20 → .38, .65 → .70) | garde |
| Liste des étapes `.pl-stages`, lien `#plMore` | atteignables à 0-24 % pendant l'entrée et la sortie de la carte | garde |
| Scène du randonneur `#s3` (zones `.pside`, boutons `.route`) | 0-29 % à l'entrée et à la sortie | garde (sur la scène entière : une carte est transparente tant que sa zone n'a pas le focus, Tab depuis la zone doit atterrir sur son bouton) |
| « Recommencer l'aventure » `#restart` | 0-2 % en fin de page | garde |
| Bivouac `#bivtext`, zones du cadran `.hot`, `#head1`, `#head2`, `#eqHud` | quelques instants pendant leur fondu | garde |
| « Aller au contenu » | hors écran, affiché au focus | normal (lien d'évitement) |
| `nuxt-devtools-frame` | outil de développement | absent en production |

**Aucun élément obsolète** : tous servent dans leur scène, rien n'a été supprimé.

**Garde** (`ghostGuard` dans `loop.js`, appelée par `draw`, au plus toutes les 250 ms depuis L7) : pour chaque bloc de `GHOST_SEL`, si son opacité réelle est sous `GHOST_MIN` (35 %, illisible), le bloc devient `inert` (hors tabulation, hors lecteur d'écran, non cliquable) ; il redevient actif dès qu'il réapparaît. Jamais en vue statique. Testé : chaque sélecteur de `GHOST_SEL` existe dans `loop.html` (ou est créé par `loop.js`). **Un nouveau bloc interactif qui s'efface par l'opacité doit être ajouté à `GHOST_SEL`.**

**Après** : même relevé, plus aucun élément atteignable sous 30 % d'opacité (seuls restent le lien d'évitement et des liens « Fiche … » sortis du panneau défilant, ramenés à l'écran par le focus) ; parcours Tab de chaque scène (S'équiper, L'ascension, Le randonneur, Le bivouac) sans élément invisible, zone → bouton de carte du randonneur conservé.

### Soulignage du menu harmonisé (18/11/2026)

À la demande d'Adri, « Étapes » et « Outils » ont le même soulignage que « Projets ». Accueil (`loop.source.css`) : trait plein `--underline` de 1 px (avant : dégradé effacé aux bouts, 2 px le jour), aligné sur le texte, affiché au survol, **au focus clavier** (manquait) et menu ouvert. Pages (`TrailNav.vue`) : les trois avaient déjà le même style ; ajout du focus clavier et du trait aligné sur le texte à partir de 640 px (il dépassait de 4 px de chaque côté). Mesuré (Chrome) : mêmes hauteur, couleur et alignement pour les trois, jour et nuit.

### « Aller au contenu » ne double plus le logo (18/11/2026)

À la demande d'Adri : au clavier, le lien d'évitement et le logo « Cordée » menaient au même endroit (`href="#main"`, le haut de l'accueil). Le lien d'évitement saute maintenant l'en-tête et met le focus sur le **titre de la scène affichée** (`HW[curName]` : « Trouver le cap… », « Des outils construits… », « Chaque projet… », « Une foulée… », « Posons le sac. »), sans changer de scène ; le Tab suivant atterrit sur la première commande de la scène. Le logo ramène toujours au début de l'accueil. Vue statique : le premier titre de scène encore à l'écran sous l'en-tête. Sans JavaScript, `#main` reste la cible. Vérifié (Chrome 1440) : accueil → titre puis « Lancer la visite guidée » ; S'équiper → titre puis « Explorer l'inventaire » ; L'ascension → titre puis « Départ » ; Bivouac → titre puis « E-mail » ; sans défilement.

### Plongée dans le cadran raccourcie de 35 % (18/11/2026)

À la demande d'Adri (transition de l'étape 2 à l'étape 3 trop longue). La table qui étire le défilement (`WK_R` / `WK_V` dans `loop.js`) reçoit un point de plus au début du zoom (progression 0,20) : la plongée (0,20 → 0,30) occupait ≈ 5,7 % du défilement (≈ 870 px sur 15 300), elle en occupe ≈ 3,7 % (≈ 565 px). Le zoom garde les mêmes étapes, il passe plus vite ; la carte commence plus tôt et la place gagnée revient à la carte. Avant : `WK_R=[0,.17,.68,1]`, `WK_V=[0,.30,.555,1]`. `warp` / `unwarp` parcourent maintenant toute la table (`WK_N`). Les liens « Étapes », le parcours guidé et les liens directs (#ascension…) passent par `unwarp` : ils suivent. Mesuré (Chrome 1440) : du paragraphe « S'équiper » disparu à la carte pleinement affichée, ≈ 500 px.

### EVOL Compas : la montre devient un compas horloger (22/11/2026, branche `evol/compas`)
Objectif (revue design d'Adri) : un objet signature premium, presque horloger, spectaculaire par sa qualité 3D et pas par l'accumulation d'effets. La géométrie, la plongée vers la carte, les poussoirs de « L'atelier », les zones N E S O et l'écran d'azimut sont inchangés.
- **Boîtier** : bronze satiné (corps, poussoirs ; matériau toujours nommé `polymer` dans `initThree`), lunette en bronze brossé (`or`, texture `makeBezel` en tons bronze, gravures brun foncé), colliers en bronze poli (`orPoli`), pattes en titane brossé sombre (`titane` : en bronze elles formaient deux blocs trop présents), boucle en bronze (`steelBuckle`, mêmes réglages de reflets atténués).
- **Cadran** (`makeDial`) : jour = ivoire `#F1E9D8` émaillé (grain fin déterministe, lumière douce en haut à gauche, ombre de la lunette sur le bord) ; nuit = fond noir conservé (raccord avec la carte de nuit et la texture topo de la plongée) avec des traits ivoire chaud. Graduations fines : 2° / 10° / 30°, anneau intérieur fin. Le cadran garde N E S O, l'azimut en direct (« 270° O ») et l'étape en bas (« 01 LE CAP » : nom actuel du menu, pas « LA TRACE »).
- **Aiguille** (`makeNeedle`, `applyDialTheme`) : nord terracotta, sud bleu nuit (éclairci la nuit pour rester visible sur le noir), pivot bronze, ombre portée sur le cadran (enfant n° 5, `userData.k` = 0,28 : `update` multiplie l'opacité de l'aiguille par `k`). Le triangle de la carte (`ball`) et les jetons `--needle-*` (aiguille HTML du chargement) suivent les mêmes teintes.
- **Verre bombé** : calotte sphérique de 0,13 de flèche posée sur la lunette ; la couche saphir (`sapMat`) s'y dessine, une couche additive (`domeMat`) y reflète l'environnement (0,16 jour / 0,30 nuit) ; les deux s'effacent avant la plongée (même fondu `uF`).

### Invitation à poursuivre `#scue` (22/11/2026)
Élément vertical central du premier écran : fine ligne, point terracotta (`--cta-line`) qui descend en 2,8 s, capsule translucide (`--bg` à 58 %, flou 6 px) avec une flèche `--fg`. C'est un vrai `<button>` 44 × 64 px (« Poursuivre l'exploration : L'atelier ») placé après le bouton de visite guidée dans l'ordre de tabulation ; il mène à « L'atelier » (cible lue dans `#railNav [data-h="equiper"]`, `staticGo` en vue statique). Visible seulement sous `html.at-hero` et `html.loop-live` (`visibility: hidden` sinon : jamais tabulable invisible), absent en vue statique, immobile sous mouvement réduit (point fixe, flèche fixe). Focus : contour `--focus` 3 px.

Vérifié : `npm test` (274/274), captures Playwright 1440 × 900 jour et nuit (aucune erreur JS), clic sur `#scue` → défilement jusqu'à L'atelier et bouton masqué, plongée jusqu'à la carte intacte. Non vérifié : Lighthouse, lecteur d'écran, vrai téléphone, contraste mesuré de la flèche sur la photo (calculé sur `--bg`, pas mesuré sur les pixels).

### EVOL Compas, deuxième passe : sans bracelet, plus proche de l'image de référence (23/11/2026)
- **Bracelet retiré** (demande d'Adri) : sangle, boucle, passants, pattes et vis supprimés, avec leur code (`buildStrapRing`, `makeLoopStrap`, `makeStrap`, `makeStrapFade`, `strapApply`). Le compas n'est plus posé au sol : `strapLow` reste nul, la correction d'appui ne s'applique plus.
- **Boîtier** : profil tourné épais (dos plat, flanc bombé) en bronze titane désaturé `#8E7462` ; **lunette** polie en relief (boudin extérieur, plat gravé à z .2, rebord qui descend sur le cadran) `#C9AA92` ; la gravure n'a plus de lettres (le cadran porte N E S O) : graduations fines et une barre terracotta à chaque point cardinal.
- **Lumière** : environnement chaud `makeWarmEnv` (ciel ivoire, roche cuivrée, sol brun) à la place de l'environnement froid ; lumières chaudes, plus de lueur cyan (elle servait au massif en fil de fer, retiré). La nuit, les reflets des métaux sont réduits à 35 % (`caseMats`, `applyDialTheme`).
- **Cadran et verre** : repères cardinaux terracotta sur le cadran ; verre bombé posé sur le plat de la lunette ; large reflet doux en diagonale peint dans `makeGlass`.

Vérifié : `npm test` (274/274), captures 1440 × 900 jour et nuit sans erreur JS, plongée jusqu'à la carte intacte. Non vérifié : Lighthouse, lecteur d'écran, vrai téléphone.

### EVOL Compas : compas posé sur la roche (23/11/2026)
Tant que la photo du hero est visible (`gnd = phK × face`), le compas est couché de 23° en arrière (`COMPASS_TILT` .4, appliqué à `group.rotation.x`), ne se balance plus au repos et ne suit la souris qu'à 25 % ; une ombre portée sur la pente (`rockShadow`, décalée en bas à droite, lumière en haut à gauche) et une ombre de contact sous le bord bas (`contactShadow`) le relient au décor. Les deux ombres sont dans `scene3` (pas dans `group`) : elles suivent position et échelle du compas mais pas sa rotation verticale. Tout s'efface avec la photo, avant la plongée (pose de face inchangée pour la carte).
Limite : la photo actuelle (`hero-gorge-*`) montre un canyon lointain à l'endroit du compas, sans surface proche ; l'ombre ne suffit pas à donner l'impression d'un objet posé. Il faut une photo avec un rocher au premier plan sous le compas (comme l'image de référence d'Adri) : décision en attente.

### Nouvelle photo du hero : le rocher (23/11/2026)
Photos générées par Adri d'après `docs/hero-photo-rocher.md` (jour doré, nuit au clair de lune, même cadrage), converties avec `cwebp` (q 82 / 78) en `public/loop/hero-roc-{light,dark}.webp` (2000 × 1125, 159 Ko / 73 Ko) et `-m` (1000 × 563, 52 Ko / 22 Ko), plus légères que `hero-gorge-*` (conservées). Pas de passage par `scripts/hero-gorge.py` : son nettoyage était propre aux anciennes images et les nouvelles sont déjà aux couleurs de la charte.
- Le dessus du rocher tombe sous le compas (bord bas du compas ≈ 66 % de la hauteur) : il est posé dessus, ombre de contact comprise.
- `--hero-top` mesuré : jour `#DFD4C9` ; nuit mesurée `#4A4F65`, ramenée à `#2B3045` car sur `#4A4F65` le logo « Cordée » (`--brand` `#EE9468`) n'atteignait que ≈ 3,6:1 (≈ 5,9:1 maintenant). Le bandeau `.htop` assombrit donc le haut du ciel de nuit en fondu.
- Zone du texte (tiers gauche, 40–60 % de hauteur) : jour `#F0CFAE` (titre `--fg` ≈ 11:1), nuit `#534D57` (titre ≈ 7:1), avant même le voile `--hero-scrim`.
- Nuit : lumières du compas × 0,55 (`caseLights`, `applyDialTheme`) en plus des reflets × 0,35, pour la lumière de lune.

Vérifié : `npm test` (274/274), captures 1440 × 900 jour et nuit et 390 × 844 (mobile, jour) sans erreur JS. Non vérifié : Lighthouse (poids de l'image LCP plus faible qu'avant), vrai téléphone, mobile de nuit.

### Revue du compas : poids et perspective (23/11/2026)
Retour de revue : le compas flottait encore un peu au-dessus du rocher, son poids devait se sentir.
- **Perspective** : sur la roche (`gnd`), le compas est tourné de 7° (`COMPASS_YAW` .12) et roulé de 3° (`COMPASS_ROLL` −.05) en plus de son inclinaison de 23° ; le flanc du boîtier se voit. Tout revient à 0 avant la plongée.
- **Contact renforcé** : trois ombres partent du point bas du boîtier, couchées sur le dessus du rocher : un cœur étroit presque noir (`contactCore`, là où le boîtier écrase la roche), le contact plus large (`contactShadow`) et une ombre portée très légère, allongée vers la droite, à l'opposé du soleil de la photo (`rockShadow`, opacité .34 jour / .45 nuit ; l'ancienne ombre « derrière » le compas est supprimée).
- **Luminosité** : de jour, lumières ×.88 et reflets ×.85 (`applyDialTheme`), cadran ivoire −9 % sur la roche (`dialMesh`, non éclairé), plat gravé de la lunette en bronze mat (il virait au blanc sous le ciel clair).

Vérifié : `npm test` (274/274), captures 1440 × 900 jour et nuit sans erreur JS.

### Cartes du cadran : ton éditorial et apparition progressive (23/11/2026)
Demande d'Adri : apparition plus progressive, plus de « Ex. », une vraie tonalité éditoriale.
- **Structure** (`#tip`) : surtitre `.tip-k` (point cardinal « Nord », mono capitales, filet), titre `.tip-t` (serif italique 26 px), chapô `.tip-l` (Inter 14,5 px), paragraphe `.tip-d` sous un filet (Inter 13,5 px, `--hud-muted`). Le préfixe « Ex. » est supprimé ; le badge à point clignotant, le reflet holographique et les lignes de balayage aussi (verre sombre calme, mêmes jetons : contrastes testés inchangés). Largeur max. 290 px.
- **Textes** (`HOT` dans `loop.js`, fixes) : chapôs réécrits en phrases (« Garder le cap quand un bug bloque tout. », « Comprendre avant de construire. », « Rester clair sous la pression. », « Apprendre en construisant. »), mêmes faits dans les paragraphes ; « une montre 3D » devient « un compas 3D ».
- **Apparition** : la carte glisse et se pose en .55 s, puis surtitre, titre, chapô et paragraphe arrivent en cascade (.12 / .2 / .3 / .42 s, classe `.rv` rejouée à chaque changement de point). Sous mouvement réduit : simple fondu, sans délai.
- Lecteur d'écran : le bouton de zone garde le titre comme nom ; surtitre et titre de la carte sont `aria-hidden`, chapô et paragraphe sont la description (`aria-describedby="tip"`).
- Corrigé au passage : `aria-pressed="false"` initial des zones était neutralisé par un commentaire `//` en milieu de ligne.
Limite connue (inchangée) : sur grand écran, la carte d'« Est » passe sous le cadran et en recouvre le bas, faute de place à droite du compas.

- **Trait de liaison retiré** (23/11/2026, demande d'Adri) : plus de trait lumineux entre la carte et la lettre du cadran (horizontal sur ordinateur, vertical sur mobile) ; `--lead` ne règle plus que l'écart entre la zone et la carte.
- **Cartes allégées** (23/11/2026, demande d'Adri) : environ 15 % plus petites (largeur max. 250 px, marges 12/16/14 px, titre 22 px, chapô 13,5 px, paragraphe 12,5 px, espacements resserrés) pour réduire la densité visuelle ; plus étroite, la carte du Nord tient à droite du compas sans le recouvrir.

### Compas qui glisse vers la gauche : plus de cartes ni d'ombres (23/11/2026)
Demande d'Adri : quand le compas quitte le rocher pour « L'atelier » (grand écran, glissement `hk2`), les cartes des points cardinaux ne doivent plus être disponibles et l'ombre disparaît. `hkMove` (copie de `hk2`, posée dans `update()`) : les zones du cadran s'éteignent dès le début du glissement (`vis1 × (1 − hkMove × 8)`, carte refermée même épinglée, comme à l'étape suivante) ; les trois ombres sur la roche s'effacent avec lui (`shK = gnd × (1 − hkMove × 4)`). Retour au premier écran : tout revient. Vérifié : zones visibles au premier écran, masquées (`hidden`, opacité 0) sur L'atelier, aucune carte au survol du cadran, ombres absentes (capture 1440 × 900).

### Ombre réaliste sur la roche (23/11/2026)
Demande d'Adri : « l'ombre doit être très travaillée pour une sensation de réalisme sur la roche ; si elle quitte la roche, l'effet disparaît ».
- **Dans la photo, pas par-dessus** : les trois plans d'ombre 3D (aplats bruns semi-transparents) sont supprimés. `shadeDraw` (loop.js) dessine l'ombre dans un canvas 2D `.rshade` placé dans `#hphoto` (z 2 : au-dessus du relief `.hrelief`, sous le voile `::after`), en `mix-blend-mode: multiply` : elle assombrit les pixels de la roche en gardant grain, fissures et relief.
- **Forme physique** : la silhouette du boîtier (cercles avant et arrière, 40 points chacun) est projetée sur le plan de la roche passant par le point de contact, le long de la lumière de la photo (soleil bas à gauche, `SH_L` ; normale du plan `SH_N`) ; enveloppe convexe, puis pénombre large et douce, ombre plus nette, occlusion sous le bord bas avant du boîtier et trait de contact presque net. Couleur : brun froid le jour, presque noir la nuit.
- **Seulement sur la roche** : contour du rocher `ROCK` relevé sur `hero-roc` (coordonnées 0-1 de l'image, recalé sur le cadrage `cover`), qui découpe l'ombre ; si le point de contact n'est pas sur le rocher, l'ombre s'efface (fondu sur 36 px depuis le bord). Elle disparaît aussi quand le compas glisse vers la gauche (L'atelier, `shK`) et en vue statique. Sur mobile, le recadrage met le compas sur le flanc brumeux, au-dessus de la dalle : pas d'ombre, conformément à la règle.
- **Flou** : par `shadowBlur` (forme tracée hors champ, ombre ramenée par `shadowOffsetX`) ; le flou par `ctx.filter` était bien écrit dans le canvas mais pas affiché par Chrome. Redessin seulement quand la pose change (clé arrondie).
- Limite : le relief à la souris zoome la photo de 3,5 % ; l'ombre suit le cadrage `cover` sans ce zoom (écart de quelques pixels près des bords).
Vérifié : ombre présente au premier écran (1440 × 900, jour et nuit), absente sur L'atelier et sur mobile (compas hors du rocher) ; `npm test` 278/278. Non vérifié : Safari, Firefox.

### Centre du cadran : second déclencheur de la visite guidée (23/11/2026)
Demande d'Adri : le centre du compas lance la visite guidée **existante** (pas de seconde navigation). Bouton `.dial-go` créé dans `loop.js` à côté des zones N E S O, posé par `placeHot` au centre du cadran (diamètre `max(44 px, 0,42 × rayon du cadran)`), visible dans les mêmes conditions que les zones (premier écran ; jamais pendant la visite ni en vue statique).
- Au repos : rien. Au survol : cercle fin terracotta et libellé « Visite guidée » sous le centre (texte `--fg` sur pastille `--bg`).
- Au clic : deux ondes terracotta qui s'élargissent (0,56 s) avec le libellé, puis `startTour()`, la même fonction que le bouton « Lancer la visite guidée » : même parcours, même barre (étape n / total, étape suivante, pause, arrêt), mêmes sections.
- Accessibilité : raccourci souris / tactile (`aria-hidden`, `tabindex=-1`), l'équivalent clavier reste le bouton `#cta`. Sous mouvement réduit : pas d'onde (et la vue statique, sans visite, le masque).
Vérifié (Playwright, 1440 × 900) : survol, onde au clic, visite démarrée (« 2/12 · L'atelier · les offres »), étape suivante, arrêt ; `npm test` 278/278.

### « Aller au contenu » sans recouvrement ; centre du cadran sans effet au survol (23/11/2026)
- **Lien d'évitement** : tant que « Aller au contenu » (`.skip`) a le focus, l'en-tête descend de 60 px sous lui (`html:has(.skip:focus) header.top{translate:0 60px}`) et, sous 900 px, le bloc d'accroche `#head1` aussi (son surtitre est juste sous l'en-tête). Propriété `translate`, distincte des `transform` existants ; retour dès que le lien est activé ou quitté ; sans animation sous mouvement réduit. Vérifié : aucun chevauchement avec le logo, le menu, le surtitre ni le titre en 1440 × 900 et 390 × 844.
- **Centre du cadran** : plus d'anneau ni de libellé au survol (il ressemblait à un focus visible) ; seul le curseur change. Ondes et libellé « Visite guidée » restent au clic, avant le départ de la visite.

### Fond étoilé supprimé (24/11/2026)
Demande d'Adri : le champ d'étoiles du shader plein écran (`AUR_FS`, `#aurora`, loop.js) semait des points blancs sur tout l'écran la nuit, roche comprise, pendant le premier écran, L'atelier et la plongée. Les étoiles sont retirées du shader ; l'aurore reste. Les étoiles du ciel du bivouac (`.stars`, étape 5) et celles peintes dans la photo de nuit ne sont pas concernées.

## En-tête et bande basse sur téléphone (27/11/2026)

Constat d'Adri : sur mobile, le menu « Étapes | Projets | Outils » et le surtitre « Adrien Neyron · Créateur d'application » étaient collés en haut, le wordmark « Cordée » disparaissait (logo seul sous 640 px) et la barre basse (CV / Contact / icônes) était serrée.

Sous 900 px (`loop.source.css`, bloc « En-tête et bande basse sur téléphone » ; `loop.html` ; `loop.js`, « Menu mobile ») :

- **Barre minimale** : bande de 56 px (+ zone sûre) au fond opaque flouté, filet bas ; à gauche le logo **et** le wordmark « Cordée » ; à droite un seul bouton « Menu » (`#mnavBtn`, trois traits qui deviennent une croix, 44 px, `aria-expanded`, `aria-controls="topnav"`).
- **Panneau** : le bouton déplie `#topnav` sous la barre, en pleine largeur jusqu'à la bande basse, fond `--bg` opaque, défilement propre. Il contient les deux menus existants affichés ensemble (Parcours 01–05 + Le carnet, puis Projets, puis Instruments : Pause, Mode nuit, Son, Réglages) ; les boutons internes « Étapes » / « Outils » y sont masqués. Rien n'est dupliqué : mêmes éléments, mêmes gestionnaires.
- **Fermeture** : Échap (focus rendu au bouton), clic hors du panneau, focus qui sort du panneau, choix d'une étape, de Projets, du Carnet ou de Réglages ; passage à ≥ 900 px. L'animation d'entrée de l'en-tête (`sceneIn`) est coupée dans le panneau (elle repartait à chaque ouverture et laissait le panneau à 30 % d'opacité).
- **Contenu repoussé** : `--hh` = zone sûre + 60 px ; `#head1` à `--hh` + 10 px (le surtitre ne touche plus la barre).
- **Bande basse réservée** : `--fb` = zone sûre + 64 px (posé sur `html`, ce n'est pas un jeton de couleur) ; pied de page opaque flouté avec filet haut, en grille `1fr 1fr 44px 44px` (CV, Contact, Mentions, Accessibilité ; Admin déjà masqué sous 900 px) ; la ligne « ALT · heure · météo » et le texte de fin `#hint` sont posés au-dessus de cette bande.
- Vue statique : même bouton « Menu ». Grand écran (≥ 900 px) : inchangé.

**Vérifié** (Chromium) : 360, 390 (nuit et jour) et 700 px ; ouverture au clavier, Tab entre dans le panneau, Échap referme et rend le focus, choix d'une étape referme ; 1440 px inchangé ; vue statique ; 290/290 tests. **Non vérifié** : vrai téléphone (zones sûres iOS), lecteur d'écran, Lighthouse. **Limite existante, hors de ce changement** : en vue statique sur téléphone, le titre « Ce que je peux construire pour vous » déborde (la page fait 402 px de large pour 390).

## Plongée dans le cadran : plus d'écran vide (28/11/2026)

Constat (audit) : entre L'atelier et la carte, le cadran remplit l'écran sur un verre quasi noir (nuit) ou laiteux (jour) sans texte lisible ; seul « 03 LES RÉALISATIONS », peint sur le verre, grossit et se dilue. Mesuré : p ≈ .225 → .265, soit ≈ 200 px de défilement sur 1440 × 900.

- **Texte sur le verre** : `#dmsg` (`loop.html`, après `#xline`), « Chaque cairn du sentier est un projet. » (serif italique, `--fg`) au-dessus du repère « 02 → 03 · Les réalisations » (`--acc-text`, capitales espacées), centrés dans le haut du verre (24 % de la hauteur), loin de l'aiguille et du libellé peint. Halo `--bg` derrière les lettres : lisible sur verre noir comme sur verre laiteux. Opacité `--dm-k` = `trap(p, .212, .226, .244, .254)`, multipliée par la disparition de L'atelier (`#head2`) : jamais par-dessus les offres (sur téléphone, elles restent pendant la plongée, il n'y a donc pas d'écran vide et le texte ne s'affiche pas). Décoratif (`aria-hidden`) : le titre de la carte et l'annonce de scène portent l'information ; masqué en vue statique.
- **Passage raccourci** : la carte commence son fondu à p .235 au lieu de .245 (fin à .28 au lieu de .29), soit ≈ 55 px de verre seul en moins.

**Vérifié** (Chromium) : 1440 × 900 nuit et jour, p .215 → .265 ; 390 × 844 (texte masqué tant que L'atelier est là) ; aucune erreur console ; 290/290 tests. **Non vérifié** : contraste mesuré au pixel sur le verre (halo de fond seulement), vrai téléphone.

## Préchargement signé et entrée du hero (28/11/2026)

Demande : un loader signé (compteur d'altitude 0 → 100) qui masque le chargement, puis une entrée orchestrée du hero (masque de lignes sur le h1, cadran qui s'allume), au lieu d'une apparition brute. Cela revient sur la décision du 06/11/2026 (« pas d'écran d'intro ni de loader ») : choix d'Adri, **version courte et plafonnée**.

- **Pilotage** : un script de 0,5 Ko dans le `<head>` (`LoopHome.vue`, clé `loop-alt`), exécuté avant le premier affichage et indépendant de Vue, pose des classes sur `<html>` : `alt-run` (voile + hero en attente) → `alt-out` à **1,2 s au plus tard** ou au premier geste (clic, doigt, molette, touche) → `alt-gone` (+ 0,42 s, voile retiré) → `alt-end` (+ 1,4 s, plus aucune animation). Déjà vu pendant la session (`sessionStorage['cordee-alt']`) ou mouvement réduit : `alt-skip`, rien de tout cela. Sans JavaScript : aucune classe, rien n'est masqué.
- **Voile** (`#altLoad`, en tête de `loop.html`) : « Cordée » en petites capitales, compteur « Alt. 0 → 100 % » en CSS pur (propriété entière animée `--al-n`), filet de progression, « Mise en cordée ». Fond `--hero-top` → `--bg`, jetons de couleur, `aria-hidden`, ne capte aucun clic. **Le compteur mesure le temps (plafond de 1,2 s), pas le chargement réel** : la 3D démarre de toute façon après le montage (L7).
- **Entrée** : lignes du h1 révélées par un masque (`clip-path` + montée de 0,55 em, décalage 0,14 s), surtitre, accroche et bouton en cascade (0 / 0,42 / 0,56 s) ; le cadran 3D s'allume à son arrivée (`dialOn` : de l'ombre à la lumière, bref halo cuivré).
- **Pourquoi des classes sur `<html>`** : le bloc `v-html` de la boucle est recréé pendant le démarrage (≈ 0,6 s en production, ≈ 2 s en développement ; constat antérieur, cause non trouvée), ce qui relançait les animations CSS et faisait durer le voile 2,5 à 4 s dans la première version. Les classes survivent à cette recréation ; le voile est retiré (`display:none`) dès la fin de son fondu.

**Vérifié** (Chromium, serveur de développement puis build de production local) : voile visible dès le premier affichage, retiré à 1,2 s, entrée du titre puis fin des animations à ≈ 1,8 s ; un geste à 0,4 s l'écourte ; rechargement dans la même session → pas de voile ; mouvement réduit → ni voile ni masquage ; jour, nuit, 390 × 844 ; aucune erreur console ; 290/290 tests.

**Lighthouse mobile** (build de production local, 2 passes, Lighthouse 12.6.1) : sans voile (mouvement réduit forcé) 31 / 34, LCP 7,4 / 7,1 s ; avec voile 34 / 37, **LCP 16,1 / 13,0 s**. Le score ne baisse pas dans le bruit, mais **le LCP double** : le titre ne compte comme affiché qu'une fois révélé. Ces chiffres locaux sont très en dessous des 88–91 du 25/11 même sans voile (TBT 5 à 10 s) : environnement ou régression antérieure à éclaircir **avant** de mettre le voile en production (PageSpeed sur un déploiement de prévisualisation). Repli prévu si la régression se confirme : garder l'entrée orchestrée, retirer le voile (option « Entrée seule »).

## Structure des titres (28/11/2026)

Audit : « supprimer ou renseigner les h2 vides, un seul h1 par vue, ordre des titres cohérent avec la narration ». Relevé (accueil animé et vue statique, 9 pages, une fiche projet) : un seul h1 par vue partout, aucun saut de niveau. Corrigé sur l'accueil (`loop.html`) :

- **Titres vides renseignés** : `#scT` (panneau d'étape) « Étape du parcours », `#toolT` (fiche d'offre ou de projet) « Fiche », `#toolPh` « Prestations » (et `loop.js` ne le vide plus), `#dlgT` (fenêtre Mentions / Accessibilité) « Informations ». Le JavaScript remplace ces textes à l'ouverture, comme avant.
- **Panneau d'étape en h3** (`#scT`, était un h2) : c'est le détail d'une étape de la carte, sous « Un parcours, des projets » (h2), au même rang que les étapes de la liste.
- **Bloc masqué « Mes instruments »** (`#eqB`, désactivé depuis le 23/11/2026) : son titre devient un paragraphe (`p.eq-b-t`, même style ; `applyLoopContent` y pose toujours le titre saisi dans /admin), « Mes instruments » aussi (`p.lab-h`) ; il n'apparaît plus dans le plan entre L'atelier et Les réalisations.

Plan obtenu (vue statique) : h1 « Trouver le cap… » → h2 L'atelier (4 offres en h3) → h2 Les réalisations (étapes en h3) → h2 Le parcours (Le Randonneur, Le Carnet en h3) → h2 La prochaine cordée (Un projet, Une cordée en h3) ; puis les fenêtres (h2). Tests mis à jour (`loopMarkup`, `loopTexts`), 290/290.

**Remarque hors périmètre** : la fiche `/projects/click2sellsite-accessibilite` affiche le titre « YEPGARAGE » (donnée Mongo à vérifier dans /admin › Projets).

## 01 → 02 « l'aiguille donne le cap » (30/11/2026)

Brief : rendre la transition « Le cap » → « L'atelier » narrative et guidée par l'aiguille, en s'inspirant de la fluidité de Lusion (référence d'intention, rien de copié), sans détourner le défilement ni ajouter de bibliothèque.

**Audit (avant)** : défilement natif → progression `p` (table `WK_*`, lissage `pS`, aimant directionnel du 27/11). Grand écran : accroche en simple fondu (p .075 → .10), compas qui glisse de droite à gauche (`hkMove`, .09 → .125) **aiguille restée au nord** (ou sur la souris), cadran sur « 01 LE CAP », instant vide (p ≈ .10 : ni texte ni contenu), puis L'atelier d'un bloc (.105 → .125) et cascade des offres ; décor immobile. Contraintes : l'aiguille doit être au nord à la plongée (la trace de la carte part sous son pivot) ; `head2.style.opacity` est lu par une dizaine de mécanismes (cascade, cadran, liens, ghostGuard, texte de plongée) ; sur téléphone les deux textes occupent la même place.

**Déroulé (après)**, tout piloté par le défilement, donc réversible, et rien qui joue tout seul :
1. **L'aiguille amorce** (grand écran p .035 → .095, téléphone .02 → .07) : elle quitte la souris et pivote vers l'est (090°), côté où L'atelier va apparaître ; la lecture du cadran défile (000° → 090°) et le cadran annonce « 02 L'ATELIER » dès le cap pris. L'aimantage aux points cardinaux (cartes N/E/S/O) s'arrête à ce moment-là. L'aiguille revient au nord entre p .18 et .205, avant la plongée.
2. **Tout suit le cap** (`--pan`, 0 → 1) : l'accroche glisse vers la gauche en s'effaçant (surtitre 24 px, lignes du titre 40 / 56 px pour un léger décalé, accroche et bouton 32 px), la photo du rocher dérive (1,5 % à gauche, 3 % d'agrandissement) ; le compas traverse (mouvement existant).
3. **L'atelier entre par la droite** (`--pin`) : surtitre → titre → phrase → offres (cascade existante) → lien, 40 px de glissement, décalés. Grand écran : les deux textes se croisent (accroche .065 → .10, L'atelier .09 → .125), plus d'instant vide.
4. **Arrêt au milieu du passage** : le mouvement se termine dans le sens du geste (glissement 360–700 ms, interrompu par tout nouveau geste) ; en remontant, il faut être réellement entré dans le passage (un petit ajustement depuis L'atelier n'y renvoie pas).

**Technique** : `translate` / `scale` et `opacity` seulement (pas de reflow), variables `--pan` / `--pin` posées par `loop.js` (une écriture seulement quand la valeur change), CSS en fin de `loop.source.css` ; cible de l'aiguille dans `updateCompass` (même ressort qu'avant). Mouvement réduit, vue statique, mode Terrain : la page est en vue statique, rien ne bouge (`--pan` 0, `--pin` 1, règles `body.static`).

**Vérifié** (Chromium) : aller-retour .0004 ↔ .135 (valeurs identiques dans les deux sens) ; défilement rapide (saut direct) ; pavé tactile lent (60 × 12 px) ; molette 7 crans (arrêt dans le passage → glisse jusqu'à L'atelier) ; Page suivante (→ L'atelier) ; geste inverse pendant le glissement (reprend la main) ; 1 cran vers le haut depuis L'atelier (y reste) ; téléphone 390 × 844 ; mouvement réduit et mode Terrain (vue statique) ; visite guidée (passe par L'atelier, s'y pose) ; plongée (aiguille revenue à 359° N, « 03 LES RÉALISATIONS ») ; aucune erreur console ; 290/290 tests. Performance : 25 à 46 fps pendant un aller-retour continu forcé, **identique avec ou sans le panoramique** (le plafond vient de la scène 3D en environnement de développement, sans GPU réel). **Non vérifié** : vrai pavé tactile (inertie macOS), vrai téléphone, portable milieu de gamme.

## Le Cap → L'Atelier : la montagne devient l'établi (30/11/2026)

Prolonge « l'aiguille donne le cap » (même fenêtre de défilement, mêmes garanties : réversible, rien ne joue seul). **Existant réutilisé** : la boussole 3D (aucun nouveau modèle, aucune nouvelle caméra), `isoLines` (les mêmes courbes de niveau que le ciel du bivouac et la carte des étapes), le panoramique `--pan` / `--pin`, la cascade des offres en HTML.

**Déroulé** (grand écran p .06 → .115, téléphone .035 → .095, `atIn` dans `loop.js`) :
1. La photo du rocher **bascule en arrière** (`rotate: x` jusqu'à 38°, depuis son bord bas) en s'effaçant : le relief se couche.
2. **L'établi** apparaît dessous (`#atelier`, calque décoratif `aria-hidden` au-dessus de `#hphoto`) : table bleu nuit / crème, halo de lampe cuivrée en haut à gauche, **feuille topographique** inclinée en perspective CSS (vue légèrement plongeante, de 42° à 36°) dont les courbes se déploient depuis le point où le compas va se poser (masque radial), quadrillage kilométrique, trace pointillée qui file vers L'atelier.
3. **Le compas** quitte la roche, décrit un léger arc (montée puis descente, `stand.position.y`) et se **couche sur la carte** (`group.rotation`, ≈ 35°) ; son ombre portée (ellipse CSS placée sur le centre du cadran projeté) s'élargit et pâlit quand il est soulevé, se resserre quand il se pose.
4. Les quatre offres entrent par la droite, à côté de la carte (cascade existante).
5. Avant la plongée (p .19 → .235), l'établi s'efface et le compas se redresse face à la caméra ; la montagne **ne revient pas** (la photo reste effacée). L'aiguille est au nord (vérifié : 000° N).

**Technique** : la caméra 3D n'est pas touchée (la plongée dans le cadran et la carte en dépendent) ; la vue plongeante est obtenue en CSS sur la feuille. Carte dessinée **une seule fois par thème** (canvas 2D 1200 × 840) ; pendant le défilement seules `opacity` / `transform` et quatre variables (`--atk`, `--atl`, `--dx/--dy/--dr`) changent, écrites seulement quand elles varient. Jetons `--at-table`, `--at-table2`, `--at-lamp`, `--at-shadow` dans les deux palettes (test de symétrie). Vue statique, mouvement réduit, mode Terrain : établi masqué, rien ne change.

**Vérifié** (Chromium, jour et nuit, 1440 × 900 et 390 × 844) : contrastes mesurés sur les pixels réels de l'établi — surtitre 4,6:1 (jour) / 6:1 et plus (nuit), titre et phrase ≥ 10:1, lien ≥ 10:1 (le jour, la table a été éclaircie après une première mesure à 4,0:1) ; aller-retour, molette, Page suivante, pavé lent, mobile, mouvement réduit, mode Terrain, visite guidée, plongée ; 43 fps pendant un aller-retour forcé (développement, sans GPU réel, comme avant) ; aucune erreur ; 290/290 tests. **Non vérifié** : vrai téléphone, vrai pavé tactile, Lighthouse.

**À noter** : les intitulés des offres affichés viennent de /admin › Profil (ou de `data/loopServices.ts`) ; ils n'ont pas été modifiés. Le surtitre de L'atelier affiché en ligne (« S'équiper · Les outils de développement ») est un texte saisi dans /admin.

### Photo de l'établi (30/11/2026, remplace la feuille dessinée)

La feuille topographique dessinée (canvas `#atMap`, `isoLines`) et le halo de lampe sont remplacés par la photo fournie par Adri (`cordee_atelier_background_v2.webp`, image générée par IA) : `public/loop/atelier-table.webp` (1090 × 868, 139 Ko).
- **Recadrage** (`cwebp -crop 790 0 1090 868`) : l'image d'origine avait le décor à droite (carte, carnet, tasse) ; on garde la carte et le carnet, sans miroir (le texte de la carte resterait inversé). Le carnet reste posé sur la carte : il n'a pas pu être « repoussé vers les extrémités » sans régénérer l'image.
- **Fondus cuits dans la transparence** de l'image (droite 62 → 92 %, haut 0 → 14 %, bas 90 → 100 %, faits avec le canvas de Chromium) : un masque CSS équivalent coûtait ≈ 7 images/s pendant le passage, l'image avec alpha ne coûte rien de mesurable (≈ 39 contre 41 images/s, dans le bruit de mesure).
- **Mise en page** : calque `.at-photo` aux proportions de l'image, plafonné à 66 % de la largeur, image calée à droite (sur écran étroit, c'est la marge de bois à gauche qui est rognée) : décor dans les ~60 % gauche, rien sous les offres, surface unie `--at-table` à droite. Le compas 3D se pose sur la carte (inclinaison ramenée à ≈ 24° : la photo est prise presque à la verticale).
- **Nuit** : même photo, `filter: var(--at-filter)` (`brightness(.3) saturate(.8)`) ; jour : `none`.
- **Téléphone (< 900 px)** : photo masquée, les offres couvrent l'écran avec des cartes translucides et la photo derrière gênait la lecture.
- **Chargement** : l'image n'est demandée qu'au premier défilement (classe `.atelier.on`, posée par `loop.js`) ; rien au premier écran, rien sur téléphone, rien en vue statique ni sous mouvement réduit.
- **Contrastes mesurés sur les pixels réels** : surtitre 4,9:1 (jour) / 8:1 (nuit), titre et phrase ≥ 13:1, lien ≥ 11:1.


## Transition 02 → 03 : l'aiguille clignote tout du long (30/11/2026)

À la demande d'Adri, l'éclat de l'aiguille (et son halo cuivré) couvre toute la transition 02 → 03 : `transW` = trap(p, .14, .16, .30, .32) dans `loop.js`, dès qu'on quitte L'atelier jusqu'à l'arrivée sur la carte (avant : seulement pendant la plongée, p .20 → .32). Rien au repos sur L'atelier (p .135). Fréquence inchangée (`BLINK_HZ` .55, un éclat toutes les 1,8 s, bien sous le seuil de 3 éclats par seconde) ; fixe sous mouvement réduit, en pause, et si `NEEDLE_BLINK = false`.

Vérifié : aiguille estompée sur une capture à p .17 (éclat en cours), luminosité du cadran qui varie à p .22 et .29, stable au repos à p .135 ; aucune erreur, tests unitaires.

**Mise à jour du 02/12/2026 (Adri)** : le clignotement s'arrête au début de l'étape 3 : `transW` = trap(p, .14, .16, .245, .262), éteint quand la carte arrive (p .262) au lieu de .30 → .32. Sur la carte, l'aiguille ne clignote plus.


## Plongée 02 → 03 : la phrase entre dans le verre (30/11/2026)

Retour d'Adri : « Chaque cairn du sentier est un projet. » n'était pas lisible (posée à 24 % de la hauteur, elle chevauchait la lunette cuivrée et ses graduations).

- **Texte** : « Un cairn, un projet. » Cinq mots, lisibles d'un coup d'œil pendant un mouvement, en écho au geste de la carte (un cairn = une étape = un projet). Pas de « livré » : certains projets sont personnels.
- **Sous-titre retiré** : « 02 → 03 · Les réalisations » (le verre affiche déjà « 03 Les réalisations »).
- **Emplacement** : dans le verre, entre le N et l'aiguille, centré sur le cadran réel (`--dmx`, `--dmy` = centre − 0,4 × rayon, `--dmr` posés par `loop.js` depuis `DIAL`), taille proportionnelle au cadran (28 à 56 px), fond uni (émail ivoire de jour, verre sombre de nuit). Affichée seulement quand le rayon du verre dépasse 150 à 210 px, pour ne jamais déborder sur la lunette.

Vérifié : captures 1440 × 900 jour et nuit (p .222 à .242), contraste réel 11,9:1 de jour et 13,9:1 de nuit, aucune erreur. Non vérifié : téléphone, où la phrase n'apparaît pas (L'atelier y reste visible pendant la plongée, la condition existait déjà avant).


## 01 → 02 : scroll cinématique (01/12/2026)

Brief d'Adri (« Le scroll cinématique — priorité absolue », inspiration Lusion) : le défilement devient une mise en scène. Le compas commence à bouger avant que la section suivante soit visible, le décor accompagne le mouvement, le titre sort progressivement, le nouvel environnement apparaît par couches, le compas reste le point de continuité et se stabilise.

**Constat avant** (captures image par image, aimantage suspendu) : le compas restait immobile jusqu'à p .08, puis traversait l'écran d'un bloc (.08 → .11) ; les deux photos se superposaient en fondu ; le titre pâlissait sur place ; les cartes arrivaient après coup.

**Après** (grand écran ; sur téléphone, la mise en page verticale est conservée) :
1. **Le titre part en premier** (`--pan` dès p .03) : sous-titre, lignes du titre, texte et bouton glissent vers la gauche à des vitesses différentes (64 à 144 px), puis s'effacent (.05 → .095).
2. **Le compas migre tôt et se stabilise** : départ à p .04, accélération douce, traversée, léger dépassement (7 %), retour et arrêt à .125. Son petit arc et la levée de son ombre suivent la même courbe. Position mesurée à l'écran : 1030 → 402 → 430 px, sans saut.
3. **Profondeur** : la photo du rocher avance vers la caméra (agrandissement de 14 %, dérive de 3 %) en s'effaçant ; la table de l'Atelier arrive de plus loin (échelle 1,1 → 1).
4. **Couches dans l'ordre** : le fond, puis l'en-tête de l'Atelier (glissé de 64 px), puis les cartes **depuis la droite**, une par une (120 ms d'écart), pendant que le compas se stabilise, et non plus après.

L'aimantage du passage (arrêt au milieu → fin du mouvement dans le sens du geste) commence avec la migration (p .045). Mouvement réduit et vue statique : rien ne bouge.

Vérifié : captures 1440 × 900 de p .03 à .135, position du compas relevée tous les .005, aucun débordement horizontal (390 et 1440 px), aucune erreur, tests unitaires. Non vérifié : la sensation à vraie vitesse sur ta machine, vrai téléphone, cadence (l'agrandissement de la photo est un effet de composition, sans nouveau calcul).

## 02 → 03 : scroll cinématique (01/12/2026)

Même brief que 01 → 02 (« le scroll cinématique, priorité absolue ») : un mouvement orchestré plutôt qu'un changement de diapositive. Grand écran seulement, tout suit le défilement et se rejoue à l'envers ; téléphone, mouvement réduit et vue statique inchangés.

Avant : L'atelier disparaissait d'un coup (bloc `#head2` effacé entre p .19 et .20, soit 1 % du défilement) pendant que le compas revenait au centre en ligne droite et que le zoom commençait.

Maintenant, par couches décalées :
1. **Les cartes partent d'abord** : variable `--pout` (0 au repos → 1, p .155 → .20, posée dans `draw` de `loop.js`). Chaque carte glisse de 40 px vers la droite en s'effaçant, de la dernière à la première (écart .08). Le fondu passe par `filter: opacity()` : `opacity` porte déjà la transition de 750 ms de la cascade d'entrée et aurait suivi le défilement en retard.
2. **L'en-tête suit** (sur-titre, titre, phrase, lien) : léger rétrécissement et fondu (`--q`), puis le bloc entier s'efface entre .178 et .205.
3. **Le compas revient au centre** plus tôt et avec une accélération douce (p .16 → .21, courbe cubique ; avant : linéaire .17 → .21), pendant qu'il se redresse de la table et que l'aiguille revient au nord. Position mesurée à l'écran : 433 → 462 → 576 → 690 → 713 → 721 px, sans saut.
4. **La plongée** démarre plus en douceur : petit recul de 7 % de l'échelle (p .172 → .212). Il ne se voit pas comme un recul, car le compas qui se redresse grandit à l'écran en même temps ; il adoucit l'entrée du zoom.

Inchangés : plongée dans le verre, phrase « Un cairn, un projet. », arrivée sur la carte, clignotement de l'aiguille.

Fichiers : `assets/loop/loop.js` (`--pout`, retour du compas, `ant`), `assets/loop/loop.source.css` (règles `--pout` après `#head2 .eyebrow{--d:0}…`), `loop.css` régénéré.

Vérifié : captures jour et nuit 1440 × 900 de p .135 à .25 ; position et rayon du cadran relevés tous les .005 ; aucun défilement horizontal à 390 et 1440 px ; aucune erreur ; 290 tests unitaires. Non vérifié : sensation à vraie vitesse, vrai téléphone, cadence, Lighthouse.

### 02 → 03, deuxième temps : arrivée sur la carte par couches (01/12/2026)

Avant : à p .26, la stèle du Départ, le titre « Un parcours, des projets », la frise des cairns et la fiche du Départ apparaissaient dans le même fondu, puis plus rien ne bougeait jusqu'à .30.

Maintenant :
1. **La stèle** se voit à travers le verre pendant la plongée (inchangé), puis le cadran s'efface autour d'elle.
2. **Le titre et la frise** arrivent ensuite (`--hd` .262 → .292) ; le titre monte de 16 px en se posant (`#s2 .head`, `translate`).
3. **La fiche du Départ** n'arrive qu'une fois la caméra posée (p ≥ .288, `mapCardOK` dans `draw`, condition ajoutée dans `updateCard`), avec sa cascade habituelle (`#stopCard.rev`).

Mouvement réduit et vue statique : inchangés (fiche sans attente, titre sans glissement). Vérifié : captures de nuit 1440 × 900 de p .255 à .30, aucune erreur, 290 tests unitaires. Lien direct `/#ascension` vérifié : la fiche s'affiche. Non vérifié : téléphone, sensation à vraie vitesse, visite guidée.

## Le compas a du poids (01/12/2026)

Brief « la physique des objets » : le compas ne suit pas la souris mécaniquement, il réagit comme un objet réel, avec inertie et poids. Code : `updateCompass` dans `assets/loop/loop.js`.

- **Inclinaison au curseur** : ressort plus lent et plus lourd (`tiltS`, raideur 16, amortissement 5,2, soit un rapport ≈ ,65 : une légère surcourse, puis il se pose ; avant : 38 / 9, presque immédiat). Le compas tourne moins vers le curseur (lacet × ,32, avant × ,6) et **s'incline** de son côté (roulis `stand.rotation.z`, curseur à gauche → penche à gauche). Curseur en haut → le haut bascule vers l'arrière (existant).
- **Retour au repos** : curseur immobile depuis ,8 s → l'inclinaison revient doucement à zéro (≈ 1,5 s). Elle reprend dès que la souris bouge.
- **Inertie au défilement** : la position horizontale du compas suit sa cible par un ressort (`scrS`, raideur 60, amortissement 12, il se pose en ≈ ,6 s) ; sa vitesse le fait pencher (le haut traîne derrière le mouvement, au plus ,12 rad). Un saut de défilement (lien direct, menu) le recale net.
- **L'aiguille** garde son propre ressort (inchangé).
- Sur la roche du premier écran, l'inclinaison reste retenue (`mk`, objet posé). Rien sous mouvement réduit ni en vue statique.

Mesure (passage vers L'atelier, centre du cadran à l'écran) : 1029 → 1054 (le compas penche avant de partir) → 809 → 559 → 477 → 440 → 449 px, posé en ≈ ,8 s, sans saut. Vérifié : captures curseur à gauche puis immobile (retour au repos visible après quelques secondes), aucune erreur, 290 tests unitaires. Non vérifié : sensation à la souris sur ta machine, téléphone (pas de curseur : seule l'inertie au défilement s'applique), cadence.

## Titres de scène : entrée par mots (01/12/2026)

Brief « les titres ne doivent pas simplement apparaître » : par mots, jamais lettre par lettre, et subtil, pour garder la serif élégante.

- **Titres concernés** : le titre du premier écran (`#h1`), L'atelier (`#h-svc`), la carte (`#h-map`), l'étape 4 (`#h-flaque`) et le bivouac (`#h-biv`).
- **Découpage** : `twStep()` dans `assets/loop/loop.js` (appelée par `draw`) découpe chaque titre en mots (`span.w`, index `--i`). Le texte reste dans le titre, donc il est lu normalement, et les `.sr-only` ne sont pas touchés. Le découpage n'est fait qu'une fois ; le titre est recherché de nouveau s'il a été remplacé au démarrage.
- **Entrée** : quand la scène devient visible (opacité ≥ ,35), le titre reçoit `.tw-in`. Chaque mot monte de ,42 em en se redressant de 2,5°, ralentit (cubic-bezier(.22, 1, .36, 1), ,95 s) et se pose, 75 ms après le précédent. Ensuite, plus rien ne bouge.
- **Retour** : sous 3 % d'opacité, le titre revient à l'état caché sans animation, pour rejouer au retour dans la scène.
- **Premier chargement** : le titre du premier écran garde l'entrée du préchargeur (lignes masquées) ; l'entrée par mots joue quand on remonte au premier écran.
- Rien en vue statique ni sous mouvement réduit (les mots sont forcés visibles en CSS).

Vérifié : captures dans le temps (250 ms, 600 ms, 1,1 s, 2,2 s) de L'atelier, de la carte et du bivouac (les mots montent et se redressent, puis sont immobiles à partir de 1,1 s) ; l'étape 4 a été vue posée seulement (pendant un saut de défilement, son entrée s'est jouée avant la capture) ; texte du titre intact (« Trouver le cap. Concevoir le chemin. ») ; aucune erreur ; 290 tests unitaires. Non vérifié : lecteur d'écran (VoiceOver / NVDA : lecture du titre découpé en mots), téléphone, sensation à vraie vitesse.

## Micro-interactions au survol : vérifiées à la souris (01/12/2026)

Question d'Adri : « je ne suis pas sûr que les micro-interactions au survol aient vraiment lieu ». Audit avec une vraie souris (Playwright, styles calculés avant et pendant le survol), élément par élément du brief :

| Élément | Avant | Maintenant |
|---|---|---|
| Carte d'offre | Effet écrit (élévation 3 px) mais **jamais déclenché** : `#head2` laisse passer la souris vers la 3D (`pointer-events: none`), seul « Voir les prestations » la captait | `#head2 .svc-i{pointer-events:auto}` ; au survol ou au focus : élévation de 4 px, ombre cuivrée douce, filet de lumière cuivre qui fait le tour de la bordure (`.svc-i::after`, dégradé conique sur `--svc-a`, 2,4 s par tour ; fixe sous mouvement réduit) |
| Cairn (carte) | Survol détecté (curseur main) mais **sans effet visible** : le soulèvement lisait `hoverIdx`, jamais renseigné | `hoverIdx = ptrIdx` dans `pick` (remis à -1 en quittant le canvas) : la pierre gravée se soulève et se tourne vers la caméra |
| Images de la fiche d'étape | Aucun effet | L'image se rapproche (× 1,04), sa légende passe à l'accent ; rien sous mouvement réduit |
| Boutons d'action | Main | Petite flèche de direction cuivre à liseré clair (SVG en `data:`, autorisé par `img-src` de la CSP ; repli : main) sur `.cta`, `.eq-cta`, `.svc-cta`, « Voir les prestations », `.pcard .route`, boutons de la fiche, `.biv-go`, `.cnt-send`, `#plMore` |
| Points cardinaux | Le compas réagit déjà (aiguille aimantée, lettre allumée, carte HUD) | Inchangé |
| Navigation d'étape | Le point et l'étiquette du cairn s'allument ; la barre de droite montre les noms | Inchangé ; **non fait** : aperçu de la ligne de parcours qui progresse jusqu'au cairn survolé |

Vérifié : styles calculés au survol (offre : élévation et bordure cuivre ; image : × 1,04 ; curseur flèche sur le bouton d'offre), captures du cairn avant / pendant le survol et de la carte d'offre survolée, 290 tests unitaires. Non vérifié : Safari (masque de la bordure animée, `@property`), écran tactile (pas de survol : rien ne change), sensation à la souris sur ta machine.

## Pied de page : « Back-office (démo) » (01/12/2026)

L'icône clé du pied de page de l'accueil (`.ft-admin`, lien vers `/admin`) s'appelle désormais « Back-office (démo) » au lieu de « Admin » : infobulle (`data-tip`) et nom accessible (`.sr-only`) dans `assets/loop/loop.html`. Le mot « démo » dit au visiteur qu'il peut consulter le back-office en lecture seule (voir `docs/admin-lecture-seule.md`). Les pages n'ont pas de bouton admin visible (`AdminNavButton.vue` n'est utilisé nulle part). Le libellé étant plus long, l'infobulle de cette icône s'ouvre vers la gauche, alignée sur son bord droit (`footer.perma .ico.ft-admin::after`) : dès l'étape 2, le pied de page glisse à droite et l'infobulle centrée sortait de l'écran. Vérifié à 1440 px aux étapes 1, 2 et 4 : l'infobulle reste entière (de 1254 à 1416 px sur 1440).

## Un seul message : onglet, hero et descriptions (01/12/2026)

Vérification demandée par Adri : l'onglet, le hero et la meta description doivent dire la même chose. Constat : l'onglet, le sur-titre et le JSON-LD disaient « développeur front-end Vue 3 / TypeScript, accessibilité » ; le texte du hero (saisi en base) parlait de « conception d'expériences numériques » sans le métier ; la meta description ajoutait les durées et « outils » (ancien nom de l'étape 02) ; `og:description` ne disait pas le métier.

Aligné :
- texte du hero (base, `loopLede`, déjà le texte par défaut de `data/loopTexts.ts`) : « Je développe des interfaces Vue 3 et TypeScript accessibles (RGAA, WCAG), de la maquette à la mise en production. » ;
- meta description et `og:description` (`components/loop/LoopHome.vue`) : « Adrien Neyron, développeur front-end Vue 3 et TypeScript : des interfaces accessibles (RGAA, WCAG), de la maquette à la mise en production. Prestations, projets et parcours. » (les durées restent sur /about).
Inchangés : onglet « Adrien Neyron — développeur front-end · Vue 3, TypeScript, accessibilité », sur-titre, titre « Trouver le cap. Concevoir le chemin. » (accroche), JSON-LD.

Note : une fois, le HTML serveur contenait le texte du hero par défaut au lieu de celui de la base ; trois essais suivants étaient corrects (incident passager, à surveiller).

## Identité en moins de 5 secondes (02/12/2026, corrections 01 à 04)

Objectif : comprendre qui est Adrien et ce qu'il fait sans déchiffrer la métaphore, tout en donnant envie d'explorer.

**01, hiérarchie du métier** (`assets/loop/loop.html`, `#head1`) :
1. surtitre « Adrien Neyron · Développement web » (`.who`, admin `loopEyebrow`) ;
2. accroche « Trouver le cap. Concevoir le chemin. » (`h1`, inchangée) ;
3. **ligne métier** « Développeur front-end · Vue 3 · TypeScript » (`p.role`, nouvelle : Inter 600, palier 20 px, 16 px sur mobile, 14 px sous 370 px ; séparateurs orange `--cta-line` décoratifs, `aria-hidden`, virgules `.sr-only` pour la lecture vocale). Texte fixe dans `loop.html`, pas de champ admin ;
4. promesse « Je conçois des interfaces web accessibles et des applications métier fiables, de la conception à la mise en production. » (`.lede`, admin `loopLede`) ;
5. deux actions (`.hacts`) : « Explorer le portfolio » (`#cta`, bouton fantôme existant = visite guidée, libellé court « Explorer » sous 900 px, nom accessible « Explorer le portfolio en visite guidée ») puis « Voir les réalisations → » (`#ctaAlt`, lien souligné secondaire : vrai lien `/projects` sans JavaScript ou ouvert dans un nouvel onglet, sinon vol direct vers l'étape 03 de la boucle, même cible que le menu Étapes).

**Attention** : les textes du surtitre et de la promesse enregistrés dans /admin › Profil (`loopEyebrow`, `loopLede`) priment sur ces valeurs par défaut. Le 02/12/2026, la base contenait encore les anciens textes : il faut les remplacer (ou vider les deux champs) dans /admin › Profil pour que le site en ligne change. Les valeurs par défaut (`data/loopTexts.ts`) sont à jour.

**02, moins de concurrence avec le texte** :
- relief au curseur (`utils/heroRelief.ts`) : derrière le bloc `#head1` (uniform `uTxt`, bords fondus), la lumière tombe à 12 % ; le relief vit autour de la boussole, plus sous le titre ;
- aimantage du cadran (`sectorAt` → `overHeadText` dans `loop.js`) : la souris sur le texte (marge 24 px) n'ouvre plus de carte HUD. Avant, la colonne de gauche étant à l'azimut « O », la carte Ouest recouvrait la fin du titre ;
- l'anneau d'invitation sur « E » et l'invitation à défiler `#scue` attendent la fin de l'entrée du texte (`alt-end` / `alt-skip`).

**03, démarrage** :
- préchargeur plafonné à **0,8 s** (était 1,2 s ; compteur et barre .75 s), toujours interrompu au premier geste ; entrée en cascade : surtitre, lignes du titre, métier (.3 s), promesse (.4 s), actions (.52 s) ;
- 3D toujours chargée après le contenu (démarrage différé de 1,2 s ou au premier geste, scènes suivantes préparées à l'approche : inchangé) ;
- **indication de progression réelle** `.hload` sous les actions (`aria-hidden`, en absolu : aucun décalage) : `loop-on` (page montée, 30 %) → `loop-wake` (téléchargement de la 3D, 60 %) → `loop-live` (boucle lancée, 85 %) → `loop-ready` (première image dessinée, 100 %, puis fondu). Libellé « Boussole en préparation » ;
- **le bouton n'attend plus** : il était masqué jusqu'au calage de l'aiguille (`LOAD_MS`, ≈ 5 s mesurées) ; il est visible dès l'entrée du texte. Cliqué pendant le chargement, il est mis en attente (`window.__loopTour`, `html.tour-wait`, libellé « La visite démarre dès que la boussole est prête ») et la visite part à la première image. « Voir les réalisations » cliqué pendant le chargement pose `#ascension`, ouvert dès la première image ;
- **passer l'introduction / aller directement aux sections** : « Voir les réalisations » saute toute l'introduction (premier écran, atelier, plongée) jusqu'aux projets ; le menu « Étapes » reste l'accès direct à chaque scène ; tout geste interrompt le préchargeur.

**04, premier écran mobile** : `layoutTools` (`loop.js`) pose la boussole **sous** le bloc de texte (bas de `#head1` + 16 px) au lieu d'une hauteur fixe (57 % de l'écran), et la réduit si la bande libre manque (rayon visible ≈ ,68 × `Rs`). Sous 700 px de haut (Safari avec ses barres), l'invitation `#scue` est masquée. Mesuré (haut → bas du bloc texte + actions, hauteur utile) : iPhone 13 Safari 390 × 664 → 70–337 px ; iPhone SE Safari 375 × 548 → 70–357 px ; Android 360 × 640 → 70–354 px ; nom, titre, métier et les deux actions sont visibles sans défiler partout, actions sur une seule rangée.

Vérifié (dev, Chromium) : captures 1440 × 900, 1280 × 720, 390 × 844 / 664, 375 × 667 / 548, 360 × 640, jour et nuit ; clic précoce sur les deux actions (visite lancée, carte ouverte) ; souris sur le texte (pas de carte, pas de lumière) et sur la photo (relief actif) ; axe sur `#head1` : 0 violation (contraste « à vérifier » à cause de la photo) ; contraste mesuré sur les pixels, ordinateur : métier 18,2:1 nuit / 15,5:1 jour, lien secondaire 18,0 / 15,0, surtitre 11,8 / 5,7, promesse 12,6 / 7,5 ; cibles 318 × 56 et 189 × 44 (150 × 56 et 168 × 44 sur mobile) ; `npm test` 293/293, lint 0 erreur.
Non vérifié : Lighthouse (LCP avec le préchargeur raccourci), vrai iPhone / Android, VoiceOver et NVDA, `npm run test:e2e` (le test du hero a été mis à jour : `.lede + .hacts > #cta + #ctaAlt`).


## Aiguille de chargement = aiguille signature (02/12/2026)

Demande d'Adri : « dès la phase de chargement tu dois avoir l'aiguille utilisée sur la suite de la navigation. Il ne faut pas de moment de changement d'image perçu. » L'aiguille HTML du préchargement (`#preload .pre-needle`, `loop.html`) tourne au centre de l'écran pendant le chargement de la 3D, puis `preSync` (`loop.js`) la fait glisser sur le cadran, où l'aiguille 3D prend le relais en fondu. Elle avait encore l'ancienne forme (quatre triangles plats) : elle est redessinée à l'identique de l'aiguille signature (losange Dauphine, facette éclairée et facette ombrée, chanfreins, sud en titane à deux pans percé de l'ajour en losange, moyeu, gorge, rubis et son reflet). Couleurs relevées sur le rendu 3D du cadran, de jour et de nuit (classes `.pn-*`, `loop.source.css`). Le dessin suit les proportions de la 3D (1 unité SVG = 0,01 de l'aiguille) : viewBox `-12 -50 24 90`, pivot en (12 px, 50 px), décalage `oy-50` dans `preSync`.

Vérifié : captures image par image du chargement (rotation au centre, glissement, relais), jour et nuit ; silhouette, ajour et moyeu identiques au relais. Limite connue : l'ombre douce de l'aiguille 3D sur le cadran n'est pas dessinée sur l'aiguille HTML ; elle apparaît pendant le fondu du relais (opacité .42, discrète). À la première visite, le voile « Cordée » recouvre l'écran pendant le chargement : l'aiguille HTML ne se voit qu'aux visites suivantes de la session.

## Nouveaux textes du hero et de L'atelier (02/12/2026)

- **Hero** : surtitre « Adrien Neyron · Front-end Vue 3 & TypeScript · RGAA / WCAG » (le nom reste visible : identité en 5 secondes ; demande initiale « Accessibilité RGAA / WCAG · Front-end Vue 3 & TypeScript », même longueur), titre « Garder le cap. Construire juste. », ligne `.role` « Interfaces accessibles · Applications métier · Automatisation », promesse « Spécialisé en Vue 3, TypeScript et conformité RGAA/WCAG, j’accompagne vos produits de la première ligne de code jusqu’en production — avec des bases saines et durables. » (03/12/2026 : ne répète plus la ligne `.role` ; était « Je conçois des interfaces accessibles, des applications métier et des automatisations fiables… »)
- **Actions inversées** : principale « Voir les réalisations » (`#ctaAlt`, style `.cta`, lien `/projects` → étape 03), secondaire « Explorer le parcours » (`#cta`, style `.cta-alt`, visite guidée). Les id gardent les comportements (file d'attente du clic précoce, interception du lien).
- **L'atelier** : titre « Du socle technique aux gains concrets. », chapeau « D’abord des interfaces accessibles et robustes… », offres « Interfaces & sites web », « Accessibilité & qualité », « Applications métier », « Automatisation & IA » avec leurs nouvelles phrases (`lead`) ; descriptions, prestations et technologies inchangées.
- **Aiguille d'attente sur mobile** (`.pre-needle`, `preSync`) : elle tournait au centre de l'écran, donc sur les boutons d'action depuis que la boussole se pose sous le texte ; sous 900 px, elle part de `max(57 %, 490 px)` (même calcul en CSS et dans `preSync`). Mesuré : plus de chevauchement à 390 × 664 ni à 375 × 548.
- **Base** : /admin › Profil garde les anciens textes tant qu'ils ne sont pas remplacés (surtitre, titre, promesse, titre et chapeau de L'atelier, titres et phrases des 4 offres).

## Contrôles de navigation allégés (02/12/2026)

- « Explorer le parcours » (`#cta`) : icône ▶ (`.pl`, `--cta-line`) devant le texte ; plus de soulignement permanent, soulignement orange + voile au survol et au focus clavier. « Voir les réalisations » garde sa flèche →.
- Invitation à défiler `#scue` : plus de pilule grise ; trait vertical, point qui descend et petite flèche (16 px, opacité .72, orange au survol / focus). Bouton 44 × 64 inchangé.
- Barre de droite : repères cliquables, voir `docs/wayfinder.md` (« Repères de la barre cliquables »).
- Pied de page : « CV » et « Contact » allégés (texte 12 px, icône 16 px, marges 12 px, bordure à 40 %) : 65 × 44 et 104 × 44 px (cible de 44 px conservée). Noms accessibles vérifiés : « CV (PDF, téléchargement) », « Contact », « Mentions légales », « Accessibilité », « Back-office (démo) » ; axe 0 violation jour et nuit.


## Hero : textes et actions harmonisés (03/12/2026)
- **Paragraphe** : « Spécialisé en Vue 3, TypeScript et conformité RGAA/WCAG, j’accompagne vos produits de la première ligne de code jusqu’en production — avec des bases saines et durables. » (`loop.html` + `data/loopTexts.ts`). Il ne reprend plus mot pour mot la ligne `.role` (« Interfaces accessibles · Applications métier · Automatisation », inchangée). **La valeur enregistrée dans /admin › Profil (`loopLede`) l’emporte** : la mettre à jour ou la vider pour voir le nouveau texte.
- **Actions** : même niveau typographique (Inter 16 px / 14 px sous 900 px, 500, sans capitales), même cible (48 px de haut), même marge, icône à 10 px du texte, même soulignement + voile `--cta-tint` au survol / focus, contour `--focus` 3 px au clavier. Ordre du récit : « ▶ Explorer le parcours » (`#cta`, visite guidée) puis « Voir les réalisations → » (`#ctaAlt`, lien `/projects` ; flèche après le texte ; « Réalisations → » sur mobile). L’icône ▶ s’aligne sur la colonne de texte en grand écran. Vue statique : seul « Voir les réalisations » (pas de visite). CSS : bloc « Hero : deux actions au même niveau » à la fin de `loop.source.css`.
- **Contraste mesuré sur les pixels de la photo** (fond capturé sans le texte, couleur et opacité réelles composées ; 1440 × 900 et 390 × 844) : paragraphe nuit ≥ 11,3:1 ; jour 6,1:1 au pire pixel à l’opacité .8 → **opacité portée à .9 en jour**, ≥ 8,0:1 (AAA) ; ligne `.role` ≥ 9,1:1 ; actions ≥ 10,7:1. Mesure faite avec l’ancien texte du paragraphe (même style, texte en base).


## Hero : contraste de la colonne de gauche (03/12/2026)

Demande d'Adri : le paragraphe d'accroche et le sur-titre en petites capitales reposent sur un dégradé sable proche de la couleur du texte ; garantir au moins 4,5:1.

Mesure (pixel par pixel sur la photo réelle, texte masqué et halo retiré, 5 % des pixels les plus défavorables), avant → après :

| Texte | Jour, 1440 × 900 | Jour, 1280 × 720 | Jour, 390 × 844 | Nuit (pire cas) |
|---|---|---|---|---|
| Sur-titre (« ADRIEN NEYRON · … ») | 5,0 → 6,9 | 4,9 → 6,7 | **4,3** → 5,9 | 7,9 (inchangé) |
| Paragraphe d'accroche | 9,2 → 12,3 | 9,2 → 12,3 | 8,5 → 11,3 | 11,5 → 13,6 |

Corrections : le sur-titre de jour passe par son rôle `--hero-eyebrow` (cuivre profond `#7C3A16`), qu'un `#9A4A1B` écrit en dur écrasait ; le paragraphe passe en opacité pleine de jour (.92 de nuit, était .84) ; le voile clair derrière la colonne (`#head1::before`) est un peu plus dense, dans un nouveau rôle crème chaud `--hero-veil` (`#FCF7EE`), car `--bg` (`#F4F8FA`) bleuissait la photo. La photo n'est pas modifiée.

Vérifié : mesures ci-dessus, axe sur `#head1` (0 violation de jour et de nuit), captures, tests unitaires.


## Hero : rythme titre → ligne métier → paragraphe (03/12/2026)

Demande d'Adri : la ligne métier (« Interfaces accessibles · Applications métier · Automatisation ») avait presque le même poids visuel que le paragraphe ; la phrase d'intro, avec son tiret cadratin, était dense.

- **Trois niveaux** : titre en serif italique (le caractère) ; ligne métier traitée en libellé (Inter 20 px demi-gras, couleur pleine, séparateurs « · » cuivre), collée au titre (12 px, 8 px au téléphone) ; paragraphe traité en texte courant (Inter 16 px normal, ton adouci, interligne 1,8, lignes de 42 caractères au plus), séparé du groupe titre par un blanc de 40 px (24 px au téléphone).
- **Contraste du paragraphe adouci**, mesuré sur la photo (pire cas) : jour ≥ 7,8:1 (opacité .86), nuit ≥ 10,5:1 (.8).
- **Texte allégé** : « Je conçois des produits web accessibles et faciles à faire évoluer. De la première ligne de code jusqu’en production. » Deux phrases courtes, sans tiret, qui ne répètent plus la ligne métier (texte par défaut dans `loop.html` et `data/loopTexts.ts`, et en base ; l'ancien texte de la base est sauvegardé).
- **Correctif** : au téléphone, l'altimètre apparaissait au premier écran (règle de masquage moins spécifique que la règle d'affichage).

Vérifié : styles calculés (tailles, graisses, écarts) sur 1440 × 900 et 390 × 844, captures jour et nuit, mesures de contraste, axe sur `#head1`, tests unitaires.


## Hero : boussole ancrée, reflets adoucis, altimètre lisible sur la roche (03/12/2026)

Revue d'Adri : légère rupture d'intégration entre la boussole très nette et la photo voilée ; boussole qui paraît « posée en suspension » ; altitudes « 1200 » et indicateur perdus dans la texture de la pierre.

- **Équilibre** : mesuré, la colonne de gauche est centrée à 450 px et la boussole à ≈ 455 px sur un écran de 900 px : l'alignement vertical est déjà juste. L'impression de suspension venait de l'ombre.
- **Ancrage** (`shadeDraw`) : l'ombre portée, poussée vers la droite par le soleil rasant, se cachait presque entièrement derrière le boîtier. Ajouts : une pénombre ambiante sous le bord avant (indépendante du soleil), une occlusion de contact plus marquée (.6 → .8) et une traîne d'ombre allongée vers la droite ; ombre portée un peu plus dense (.40 / .36). Mesuré sur le calque `.rshade` : opacité 100 à 250 sur ≈ 30 px sous le bord, pénombre ≈ 60 % jusqu'à droite du boîtier.
- **Lumière de jour** (`applyDialTheme`) : reflets du boîtier × .68 (était .85), lumières × .8 (était .88), cadran ivoire réchauffé d'un sable clair : la boussole prend la lumière douce et chaude du canyon au lieu d'éclater en blanc. La nuit ne change pas.
- **Altimètre** : chaque altitude sur une petite plaque translucide (`--hero-veil`, flou de 3 px) ; graduations, aiguille et pastille numérotée cernées du même voile.
- **Non retenu** : un filtre CSS de brume sur le canvas 3D (coût à chaque image) ; à envisager seulement si la rupture se voit encore.

Vérifié : captures jour et nuit (1440 × 900), mesures de l'ombre sur le calque, tests unitaires.


## En-tête épuré : « Étapes » et « Projets » retirés sur grand écran (03/12/2026)

Demande d'Adri : ces deux entrées faisaient doublon. Sur grand écran, boucle en marche, la corde de droite porte la navigation entre les étapes (repères cliquables, « défiler ») et « Voir les réalisations » mène aux projets : l'en-tête ne garde que la marque « Cordée » et « Outils ».

Restent inchangés, pour l'accessibilité : la vue statique (mouvement réduit, mode terrain), où la corde est masquée et le menu « Étapes » reste la navigation ; la page sans JavaScript, où « Projets » est l'un des liens visibles dès le premier affichage ; le téléphone, où le bouton « Menu » regroupe tout (la corde n'y est pas cliquable). Le masquage s'appuie sur les classes posées avant le premier affichage par le script d'en-tête (`alt-run` / `alt-skip`) : pas de clignotement. Le menu « Étapes » reste dans le code : les repères de la corde déclenchent ses boutons. Le carnet reste accessible sur grand écran par la carte « Le Carnet » de l'étape 04 et la page /carnet.

Vérifié : visibilité des entrées en grand écran, mouvement réduit, sans JavaScript et au téléphone ; capture de l'en-tête ; tests unitaires. Test e2e « ne clignotent pas » adapté (« Projets » retiré de la liste surveillée) ; tests e2e non relancés.


## Menu « Outils » : réglages, accessibilité et back-office au même endroit (03/12/2026)

Demande d'Adri (regard UX) : regrouper en haut l'accessibilité et les outils avec le back-office (démo). Le menu « Outils » de l'en-tête devient le point d'accès unique aux réglages et aux pages de service : « Instruments » (Pause, Mode nuit, Son, Réglages), puis un intertitre « Site » avec « Accessibilité » (ouvre la déclaration, `data-dlg="a11y"`) et « Back-office (démo) » (lien `/admin`, `data-site`). Le menu se referme quand on choisit l'une d'elles, comme pour « Réglages » ; nom du groupe : « Outils : réglages d'affichage, accessibilité et back-office ». Le pied de page ne garde que le contact (CV, Contact) et les mentions légales. Au téléphone, ces entrées apparaissent dans le panneau « Menu », sous Instruments.

Cela revient sur la décision du 23/11/2026 (lien d'administration retiré du menu « Outils », gardé dans le pied de page). Les pages intérieures (`TrailNav.vue`, `AppFooter.vue`) ne changent pas.

Vérifié : menu ouvert de jour et de nuit, ouverture de la déclaration d'accessibilité et fermeture du menu, lien `/admin`, pied de page, panneau du téléphone, axe sur le menu (0 violation), tests unitaires.

**Mentions légales à côté de « Outils » (même jour, demande d'Adri)** : l'icône (balance) quitte le pied de page pour l'en-tête, juste après « Outils » (`.top-ico`, `data-dlg="legal"`) : bouton de 44 px, nom « Mentions légales » (texte masqué), infobulle au survol et au focus, contour de focus `--focus`. Au téléphone, elle apparaît en dernière ligne du panneau « Menu », avec son libellé. Le pied de page de l'accueil ne garde que CV et Contact. Vérifié : jour et nuit, ouverture des mentions légales, panneau du téléphone, axe sur l'en-tête (0 violation).

**Pied de page : « Contact » puis « CV » (même jour, demande d'Adri)** : l'action principale vient en premier. « Contact » garde sa capsule ; « CV » devient un lien texte avec son icône, sans capsule (souligné au survol et au focus, cible de 44 px de haut conservée). Vérifié : grand écran jour et nuit, téléphone, axe sur le pied de page (0 violation).


## « Aller au contenu » intégré à la barre d'en-tête (03/12/2026, demande d'Adri)

En navigation au clavier, le lien d'évitement apparaissait en pastille sombre en haut à gauche et décalait l'en-tête (et le titre au téléphone) de 60 px. Désormais rien ne bouge : sur grand écran, le lien s'affiche dans la barre d'en-tête, à droite (place libre depuis le retrait de « Étapes » et « Projets »), dans le style de l'en-tête (capitales espacées en JetBrains Mono, liseré cuivre, capsule de 44 px, contour de focus `--focus`) ; au téléphone, il prend la forme de la barre et la recouvre le temps du focus. Entrée déplace toujours le focus sur le titre de la scène en cours. Remplace « Le lien d'évitement ne recouvre jamais le contenu » du 23/11/2026.

Vérifié : positions de l'en-tête et du titre avant et pendant le focus (inchangées), grand écran jour et nuit, téléphone, Entrée → titre, axe (0 violation).



## Cadran : lettres N E S O centrées sur leurs azimuts (03/12/2026)

Les lettres cardinales du cadran étaient décalées par rapport aux graduations (vers le haut, et à droite au premier dessin). Cause : dans `makeDial` (`loop.js`), l'instruction `x.textAlign='center';x.textBaseline='middle';` était placée après le commentaire `//` de la ligne précédente, donc jamais exécutée (le piège déjà noté dans `CLAUDE.md`). Correction : l'instruction est sur sa propre ligne, avant les lettres ; la ligne de base par défaut est rétablie juste après, pour l'azimut (« 000° N ») et l'étape (« 01 LE CAP »), positionnés pour elle. Vérifié sur capture : chaque lettre est centrée sur sa graduation cardinale, l'azimut et l'étape n'ont pas bougé.


## Menu « Outils » en haut à droite, sans collision (03/12/2026)

Le panneau « Outils », centré sous un bouton centré, recouvrait la fin de la ligne métier (« Interfaces accessibles · Applications métier · Au… ») et du surtitre. Grand écran (≥ 900 px) : « Outils » et l'icône des mentions légales passent en haut à droite de la barre (place habituelle des réglages) et le panneau s'ouvre aligné sur ce bord, au-dessus de la boussole (décor). Un voile léger (`--bg` 24 %, pseudo-élément `header.top::before`, sans élément ajouté) atténue la page tant qu'il est ouvert. Entre 900 et 1023 px, le hero est centré et aucun côté n'est libre : le panneau devient un tiroir latéral (bord droit, toute la hauteur sous la barre, entrée par la droite) sur un voile plus dense (62 %, flou 2 px). Fermeture inchangée : clic dehors, Échap (le focus revient au bouton « Outils »), sortie du focus au clavier. Le lien d'évitement s'affiche au centre de la barre (il ne couvre plus « Outils »). Téléphone : inchangé (bouton « Menu »).

Vérifié : aucun texte du hero sous le panneau de 1024 à 1920 px (mesure ligne par ligne) ; Échap rend le focus au bouton ; Tab parcourt les six entrées du menu puis le ferme en sortant ; lien d'évitement sans chevauchement ; axe 0 violation sur la barre et le menu ; captures jour (1440, 1024, 960) et nuit (1200). Non vérifié : lecteur d'écran.


## « Me contacter » accordé au hero (03/12/2026)

Le bouton « Contact » du pied de page de l'accueil devient « Me contacter » (première personne, comme la voix du hero : « Je conçois… » ; infobulle et nom accessible identiques). Typographie des actions du hero (Inter 14 px demi-gras, plus la mono 12 px) ; de jour, capsule crème chaude `--hero-veil` cernée de cuivre (`--acc-text` 70 %) au lieu du gris bleuté de `--card`, qui détonnait sur la roche ; de nuit, verre sombre inchangé ; survol de jour inchangé (remplissage cuivre). Le lien « CV » voisin prend la même police. Jamais sur deux lignes : sur téléphone la capsule prend sa largeur (`auto 1fr 44px 44px`), et sous 360 px l'enveloppe est masquée (texte 12 px). Vérifié à 320, 390 et 1440 px, jour et nuit : 44 px de haut, aucun débordement ni chevauchement, axe 0 violation sur le pied de page.


## Bouton « Outils » en verre liquide (03/12/2026)

Brief d'Adri « Liquid Glass » : une lentille de verre minéral posée sur la barre. Grand écran (≥ 900 px) : capsule `9999px`, `padding: 0 18px 0 14px`, `gap: 10px` ; fond translucide `--glass-bg` (jour `rgba(251,248,243,.58)`, nuit `rgba(18,24,34,.52)`) avec `backdrop-filter: blur(16px) saturate(160%)` ; liseré `--glass-edge`, reflet intérieur `inset 0 1px 1px --glass-hi`, ombre portée `0 4px 16px --glass-shadow`. Libellé « Outils » en Inter 13 px 500, `letter-spacing: .02em`, encre `--fg`. Icône : trois tirets de 4 × 1,5 px espacés de 2,5 px (`.dash`, `aria-hidden`) qui, à l'ouverture (`aria-expanded="true"`), s'étirent et fusionnent en un trait de 17 px (même largeur : aucun décalage), 280 ms `cubic-bezier(.22, 1, .36, 1)`, instantané sous mouvement réduit. Transparence réduite (`prefers-reduced-transparency`) et mode terrain : fond opaque `--glass-solid` (jour `#F7F3EC`).

Écarts assumés avec le brief : hauteur 44 px au lieu de 40 (règle du projet : cibles ≥ 44 px) ; focus 3 px `--focus` comme les autres boutons de l'accueil (au clavier, le viseur WAYFINDER le remplace) ; couleurs posées en rôles `--glass-*` ; `aria-controls` garde l'identifiant existant `#menuTools`. Téléphone : inchangé (« Outils » est dans le panneau « Menu »).

Vérifié : contraste du libellé mesuré sur les pixels de la capsule ≥ 14,7:1 de jour, ≥ 15,7:1 de nuit, sur quatre scènes ; 98 × 44 px fermé comme ouvert ; tirets 4/4/4 → 17/0/0 ; axe 0 violation sur la barre, jour et nuit. Non vérifié : `prefers-reduced-transparency` (non émulable dans le navigateur de test), coût du flou d'arrière-plan.


## Hero fidèle à la maquette (03/12/2026 soir)

Brief d'Adri : reprendre le premier écran pour tendre vers une maquette (image générée), en gardant la cohérence du site. Comparaison faite sur le rendu réel (1344 × 756, jour) : la montre, le titre, le rail en corde, la photo et le texte étaient déjà alignés ; quatre écarts ont été repris, tous dans le dernier bloc de `loop.source.css`.

| Écart | Avant | Après |
|---|---|---|
| En-tête | transparent, ≈ 52 px | barre pleine au premier écran : voile `--hero-veil` 88 %, filet bas, 76 px ; fondu au défilement. La hauteur de 76 px vaut pour toutes les scènes (sans elle, logo et « Outils » sautaient en quittant le premier écran) |
| Action principale | « ▶ Explorer le parcours » en texte, au même niveau que « Voir les réalisations → » | pastille cuivre pleine (`--cta-bg-1/-2`, texte `--cta-fg`), 44 px ; le lien reste secondaire |
| Pied de page | « Me contacter » en pastille, « CV » en texte, sans fond commun | dock : capsule crème collée au bord bas, coins hauts arrondis, au premier écran seulement |
| Texte | centré dans la hauteur de la fenêtre | descendu de 24 px (centré sous la barre plus haute) |

Décisions : pas de `backdrop-filter` sur la barre ni sur le dock (au-dessus du canvas WebGL, coût à chaque image, cf. `docs/performance.md`) ; ni rôle nouveau pour la barre et le dock (on réutilise `--hero-veil`, `--rail-ink`), seuls les cinq rôles du bouton sont nouveaux (`--cta-bg-1`, `--cta-bg-2`, `--cta-fg`, `--cta-hi`, `--cta-sh`, jour et nuit) ; le bouton principal est un cuivre plus profond que celui de la maquette (`#BE5128` → `#A8401B` contre ≈ `#CF6944`) car le blanc sur `#CF6944` ne fait que 3,65:1 (AA exige 4,5:1).

Non repris : compas ≈ 45 px plus bas (réglage lié à `sceneryCalc` et à l'ombre `shadeDraw` : à refaire avec ses mesures), trois pastilles ○ ● ▶ dans « Outils » (le brief « verre liquide » garde trois tirets), icône des mentions légales absente de la maquette (gardée), rail un peu plus court dans la maquette.

Vérifié : captures 1344 × 756 jour et nuit, 375 × 812 jour ; menu « Outils » ouvert (panneau bien sous le bouton) ; défilement vers « L'atelier » (barre et dock s'effacent, aucun saut) ; contrastes du bouton calculés (jour 4,78 / 6,15, nuit 9,32 / 6,79, bord 5,76 jour / 7,18 nuit). Non vérifié : `npm test` et axe / Playwright (les modules natifs de `node_modules` sont ceux du Mac, pas ceux de la VM : à lancer sur ton poste), Lighthouse, lecteur d'écran, focus clavier à l'œil sur le nouveau bouton (règle `:focus-visible` 3 px `--focus` posée).

## Outils ○ ● ▲ et invite à défiler (03/12/2026 soir)
Deuxième maquette d'Adri. « Outils » : trois pictogrammes (cercle creux, cercle plein, triangle cuivre qui se retourne à l'ouverture) à la place des trois traits. Corde : « Défiler » (texte vertical) remplacé par piste pointillée + poignée cuivre animée + flèche (≥ 900 px ; poignée fixe sous `prefers-reduced-motion`). Nom accessible du bouton inchangé. Vérifié : captures jour / nuit. Non vérifié : axe, tests unitaires, Lighthouse, mobile.

## « Outils » en réglette horizontale (03/12/2026 soir)
Voir CLAUDE.md (même date). Remplace le panneau vertical et le tiroir 900–1023 px. Vérifié : clic et survol en jour. À vérifier : nuit, 900–1099 px, parcours clavier, axe.

## Rangée légale du pied de page (03/12/2026 soir)
Voir CLAUDE.md (même date). Liens : mentions légales, déclaration d'accessibilité, plan du site (nouvelle page). À vérifier : nuit grand écran, 900–1099 px, axe.

## Carte du cadran en micro-étiquette (04/12/2026)
Revue d'Adri : la carte s'ouvrait à droite de la boussole, chevauchait le rail `03`–`04` et portait trop de texte. Désormais : « EST · 090° » + mot-clé (« Écoute active »), posée sous le cadran, centrée, à 132 px au moins du bord droit. Le chapô et le paragraphe restent lus par les lecteurs d'écran (`aria-describedby`, masqués visuellement). Code : `HOT` / `placeHot` dans `loop.js`, `.tip` dans `loop.source.css` (puis `node scripts/scope-loop-css.cjs`).

## Mentions légales en « ligne de cote » (04/12/2026)
Plus de pilule : typographie brute alignée sur la marge du titre (voir CLAUDE.md). Vérifié : capture jour 1344 × 756, alignement à 48 px (frame 800) avec « Garder le cap ». Non vérifié : nuit, autres largeurs, contraste mesuré sur la photo, axe.

## L'atelier : lisibilité de la colonne d'offres (04/12/2026)
Voile doux derrière la colonne, cartes plus opaques, textes secondaires plus foncés (voir CLAUDE.md). Vérifié : capture jour 1344 × 756 à l'état de repos, contrastes calculés sur les couleurs calculées. Non vérifié : nuit, autres tailles d'écran, mesure pixel par pixel sur la carte, axe, Lighthouse.

## L'atelier allégé (04/12/2026)
Voir CLAUDE.md. Vérifié : capture jour (offre principale, flèche seule sur les cartes compactes). Non vérifié : nuit, mobile, tests unitaires (à lancer : `npm test`), axe, Lighthouse.
Bouton « Décrire votre projet » en pilule cuivrée, casse naturelle (04/12/2026) : voir CLAUDE.md. Vérifié en capture jour ; nuit, mobile et axe non vérifiés.
L'atelier : cadran et rail passent à 02 au même seuil (p .07), boussole décalée à gauche (xr −1,12) — 04/12/2026, voir CLAUDE.md. Vérifié en capture jour ; nuit, mobile, tests non vérifiés.
Brume du rail réduite à 72 px dès L'atelier (cartes à nouveau nettes) — 04/12/2026, voir CLAUDE.md. Vérifié en capture jour 1344 × 756.
Icônes des cartes de L'atelier : « </ > » alterné et barres en boucle au survol (04/12/2026), voir CLAUDE.md.
L'atelier : « + » rotatif à la place des flèches (04/12/2026), voir CLAUDE.md.
L'atelier : cartes plus premium, « + » fin sans rotation (04/12/2026), voir CLAUDE.md.
Curseur personnalisé retiré (04/12/2026), pointeur système conservé : voir CLAUDE.md.

## L'atelier descendu sous la bande « Outils » (04/12/2026)
Voir CLAUDE.md : `#head2` descend de ≈ 16 px (`top` base `clamp(24px,4vh,48px)`, palier ≤ 820 px `+ 20px`) pour dégager la bande « Outils » dépliée. Vérifié en jour à 1344 × 756 ; nuit, mobile et hauteurs ≤ 760 px non vérifiés.

## Offre principale : 4 points en bénéfices (04/12/2026)
Voir CLAUDE.md. Les 4 points sont visibles sur la carte 01 ; `.svc-main .svc-p li:nth-child(n+4)` supprimé.

## Étape 02 : passe accessibilité (04/12/2026)
Voir CLAUDE.md : nom des boutons « + », étape courante du rail renforcée ; contrastes et cibles mesurés.

## « Un cairn, un projet. » gravé sur le cadran (05/12/2026)
Voir CLAUDE.md : phrase dessinée sur le cadran 3D (`drawMsg`) au lieu d'un overlay HTML.

## « Un cairn, un projet. » plus haut et plus contrasté (05/12/2026)
Voir CLAUDE.md : y .80, dessinée après le verre, halo + contour.

## Carte des étapes : intitulé, noms de projets sur la ligne des cairns, recul (05/12/2026)
Voir CLAUDE.md.

## Carte : intitulé (anciens défauts) et ligne des cairns cliquable (05/12/2026)
Voir CLAUDE.md.

## Trace estompée sous le titre de la carte (05/12/2026)
Voir CLAUDE.md (`FATMASK`, `FAT_F`).

## Voile sans grain (05/12/2026)
`.veil::after{display:none}` (`loop.source.css`, `loop.css` régénéré) : plus de grain animé sur le voile de `#s2` / `#s3`, notamment pendant la chute de la goutte (3 → 4). Le JS `veilInit` dessine encore le motif, inutilisé. Non vérifié visuellement.

## Cairn Bivouac dans la ligne des cairns (06/12/2026)
Suppression de `.pl-stages li.biv .dot` (×2) et `.pl-stages li.biv .pj{display:none}` dans `loop.source.css` : le bivouac a la taille et le libellé des autres points.

## Mobile : le rail ne recouvre plus les cartes de L'atelier (12/12/2026)
Revue webdesigner sur la production (375 × 812) : le rail de progression (`.altrail`, `right: 4px`, 16 px de large, donc de 355 à 371 px) touchait le liseré droit des cartes d'offres (bord à 359 px). Règle ajoutée en fin de `assets/loop/loop.source.css` : `@media (max-width:899px){#svcList{margin-inline-end:12px}}` (`loop.css` régénéré par `node scripts/scope-loop-css.cjs`). Mesuré en injectant la règle dans la production : bord des cartes à 347 px, 8 px de dégagement avec le rail. Non vérifié : tests unitaires (vitest ne démarre pas dans l'environnement de travail, binaire rollup natif absent), axe, Lighthouse, thème jour, appareil réel.

## Mobile : l'étape courante dans l'en-tête (12/12/2026)
Revue webdesigner sur la production (375 × 812) : sur écran tactile la barre de droite n'affiche aucun nom d'étape (`@media (hover:none)`, noms au survol seulement) ; le visiteur ne voyait que des nœuds de corde. Ajout : `p#hdrStep.hdr-step` (`aria-hidden`, décoratif) dans `header.top` avant `#mnavBtn` (`assets/loop/loop.html`), alimenté par `railMark` (`assets/loop/loop.js`, mêmes données que `#railNum` / `#railName`) : « 02 / 05 » en `--acc-text`, nom de l'étape en `--fg` dessous, 12 px mono, aligné à droite du bouton « Menu ». Visible sous 900 px, hors premier écran (`html:not(.at-hero)`), hors vue statique ; nom masqué sous 340 px, largeur bornée à `100vw − 236px` (ellipse). Aucune information nouvelle pour les lecteurs d'écran : la scène reste annoncée par `#live` et marquée `aria-current` dans le menu. Mesuré en injectant le bloc dans la production : à 375 px, « La prochaine cordée » (le plus long) tient sans coupure, 7 px avant le logo ; contraste du numéro en nuit (cuivre `#E26D3B` sur fond d'en-tête sombre) non recalculé sur pixels. Non vérifié : thème jour, 320–360 px, tests unitaires et e2e (vitest ne démarre pas dans l'environnement de travail), axe, Lighthouse, appareil réel.


## Étape courante permanente, toutes tailles (12/12/2026)
Le libellé `#hdrStep` (« 03 / 05 · Les réalisations ») apparaît dès le premier geste de défilement (`html.wf-nav`) sur téléphone, tablette tactile et bureau. Écran large : dans la barre, juste après le logo ; il remplace le nom vertical de la corde (`.wcur`). Détails : `CLAUDE.md` (« Étape courante permanente »).

### Lenis : molette lissée, défilement natif conservé (12/12/2026, branche `feat/lenis`, à valider à la main)
Objectif : une molette aussi fluide que sur les sites primés, sans quitter le défilement natif (sticky, ancres, clavier, lecteur d'écran). Constat sur lusion.co (mesuré dans le navigateur) : `html` / `body` en `overflow: hidden`, hauteur de page = hauteur de fenêtre, ni classe ni variable Lenis : défilement virtuel maison. On ne le reproduit pas (il supprimerait le défilement natif).
`lenis` (^1.3.30) est importé par `assets/loop/loop.js` et créé par `lenisSet(on)` : `smoothWheel` seul (`lerp` .1, `syncTouch: false` donc le doigt reste natif), `autoRaf: false` (`lenis.raf(ts)` appelé dans `frame()` juste avant la lecture de `scrollY`), `prevent` = `<dialog>`, `[data-lenis-prevent]` et tout élément qui défile (card d'étape), `respectReducedMotion`. Absent en vue statique, sous mouvement réduit, en mode Terrain (`setStatic` appelle `lenisSet(!v)`) ; détruit avec la boucle. Règles minimales dans `assets/css/main.css` (`html.lenis…`).
Cohabitation : `wheelGate` (capture, `stopImmediatePropagation`) garde la carte : Lenis ne voit pas les crans absorbés. Tout défilement programmatique appelle d'abord `lenisSync()` (`cinematicTo`, `jumpTo` y compris la reboucle, boutons du rail et du menu via `smoothTo`) : sans cela Lenis continuerait vers son ancienne cible. `pRate` passe de 9 à 14/s quand Lenis est actif (deux lissages en série sinon : Lenis puis la scène).
Réglages à ajuster au ressenti : `lerp` (plus bas = plus de glisse), `pRate` actif (14), `wheelMultiplier`.
Non vérifié : rendu et fluidité réels, thème jour, Safari, conflit éventuel avec la visite guidée (`TOUR` défile par `scrollTo` : Lenis est resynchronisé par ses événements de défilement natifs), tests unitaires / e2e / axe / Lighthouse (voir le bilan de la branche).
