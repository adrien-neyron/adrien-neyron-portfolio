# WAYFINDER — signature de navigation clavier

Mis en place le 18/11/2026 sur `dev`. La navigation clavier devient une expérience d'instrument de navigation outdoor, sans jamais remplacer le focus natif ni changer l'ordre du DOM.

## Où est le code

| Partie | Fichiers |
|---|---|
| A. Viseur et B. Trace (tout le site) | `utils/wayfinder.ts` (logique + fonctions pures testées), `plugins/wayfinder.client.ts` (lancement), `assets/css/wayfinder.css` (déclaré dans `nuxt.config.ts › css`) |
| Couleurs de l'accueil | `assets/loop/loop.source.css` : `html{--wf-c:var(--wpt);--wf-halo:var(--bg);--wf-bg:var(--card);--wf-fg:var(--fg)}` |
| C. Altitude (accueil) | `assets/loop/loop.html` (`#railCur` dans `.altrail`), `assets/loop/loop.js` (`railMark`, appelé par `announce`), `assets/loop/loop.source.css` |
| Tests | `tests/unit/wayfinder.test.ts`, `tests/unit/loopTokens.test.ts` (contraste `--wpt`), `tests/unit/loopMarkup.test.ts` (rail), `tests/e2e/wayfinder.spec.ts` |

## Règles de cohérence (revue du 18/11/2026)

Revue « webdesigner » demandée par Adri : discret, fluide, homogène, sans action en double.

| Doublon ou incohérence constaté | Règle appliquée |
|---|---|
| Deux indicateurs sur le même élément : contour natif (ou anneau rond des zones du cadran, crochets `[ ]` de l'onglet actif) **et** viseur | Un seul à la fois : tant que le viseur est affiché, `html.wf-on` retire le contour natif (`outline-style: none` : un contour ne prend pas de place, rien ne bouge ; pas `outline-color: transparent`, qui s'animait ~150 ms avec la classe `transition-colors` de Tailwind) et masque l'anneau `.hot` et les crochets de l'onglet qui a le focus. Le viseur absent (hors écran, contraste élevé, pas de JavaScript), le contour natif revient. |
| Nom affiché par-dessus un texte déjà visible (« → ALLER AU CONTENU » au-dessus de « Aller au contenu ») ou en plus d'une infobulle (icônes du pied de page, zones du cadran qui ouvrent leur carte) | Nom seulement pour un bouton-icône sans texte visible, sans `data-tip` ni `aria-describedby` ; jamais sur un champ (son libellé est visible). |
| Longues lignes pointillées d'un bout à l'autre de l'écran, trace entre deux onglets voisins (déjà montrés par la sélection), trace qui traverse une fenêtre | Remplacé le même jour par la trace « carte topographique » (section B) : de bord à bord, coupée sur le contenu, rien dans un groupe d'onglets ni au-delà de 75 % de la diagonale, effacée à l'entrée et à la sortie d'une fenêtre. |
| Viseur sur une cible de focus programmé (titre après un changement de page, `main`), volontairement sans contour | Pas de viseur sur un élément non interactif en `tabindex="-1"`. |
| Glissement à travers tout l'écran sur un grand saut | Deux mouvements seulement : **glisser** vers un voisin, **se verrouiller** (les équerres se resserrent de 5 px en 0,18 s) après un saut lointain. |
| Tempos et plaques différents (0,2 s / 0,25 s / 1,6 s / 1,8 s ; deux styles de plaque) | Un seul tempo `--wf-t` (0,18 s) et une seule courbe `--wf-ease` ; nom 1,4 s, trace 1,2 s ; même plaque pour le nom du viseur et les repères du rail (11 px mono, `--wf-bg` / `--wf-fg`, liseré orange `--wf-c` = « ici »). |

## A. Le viseur

- Quatre équerres de 10 px (6 px sur un petit élément, 30 % de son plus petit côté ; 2 px d'épaisseur) à 6 px autour de l'élément actif, un cran de visée au milieu du bord haut (jamais sur le texte de l'élément), couleur de repérage orange `--wf-c` ; liseré `--wf-halo` en ombre portée pour rester lisible sur la photo et la 3D.
- Suit **le vrai élément actif** (`document.activeElement`) : événement `focusin`, puis suivi image par image tant qu'il a le focus (défilement, montre 3D qui bouge, carte qui glisse). Masqué si l'élément sort de l'écran ou devient invisible (`checkVisibility`).
- Glisse vers un voisin en 0,18 s (`--wf-ease`), se verrouille après un saut lointain, puis colle à l'élément sans retard.
- Nom de la destination (11 px, `--wf-fg` sur `--wf-bg`, seulement pour un bouton-icône) pendant 1,4 s après l'arrivée, au-dessus du viseur (dessous en haut de page, aligné à droite près du bord). Nom calculé comme un nom accessible simplifié : `aria-labelledby`, `aria-label`, `<label>`, texte, `title`, `alt`, `placeholder` ; 40 caractères au plus.
- **Le focus natif reste le repli** : le contour `:focus-visible` des pages (`main.css`) et de l'accueil (`loop.css`) n'est pas supprimé, il devient seulement transparent pendant que le viseur l'entoure. Sans JavaScript, en contraste élevé (`forced-colors`, calque masqué) ou quand le viseur n'est pas affiché, c'est lui qu'on voit.

## B. La trace

Revue du 18/11/2026 (demande d'Adri) : « harmonieuse, ne coupe pas d'informations, bien visible et design ». Le modèle est la carte topographique : une courbe de niveau s'interrompt là où passe une cote.

- **De bord à bord** : la trace part du bord de l'élément quitté et arrive au bord du nouvel élément, 6 px à l'extérieur (`edgeAnchor`), jamais dedans. L'élément quitté est relu à sa position actuelle (le focus a pu faire défiler la page).
- **Ne coupe aucune information** : la courbe est échantillonnée tous les 5 px (`sampleCurve`) ; chaque point est testé sur toute la pile d'éléments sous lui (`elementsFromPoint`, les calques décoratifs du dessus comme le grain ou un canvas ne masquent rien ; les textes « sans clic » comptent, le temps du test `html.wf-probe`). Un point est « couvert » s'il est sur une lettre (rectangles de ligne des nœuds texte) ou sur un contrôle / une image (`INFO_SEL`). Des deux courbes possibles (`trailCtrl`, d'un côté ou de l'autre de la ligne droite), on garde celle qui traverse le moins d'informations ; les points couverts sont effacés par un masque (`knockRuns`, 7 px de part et d'autre), et les bouts de moins de 3 pointillés entre deux coupures aussi (`dropShort`), pour ne pas laisser de miettes entre deux lignes de texte. Si tout le trajet est couvert, pas de trace. Coût mesuré : ≈ 0,04 ms par point (≈ 11 ms pour 300 points).
- **Bien visible** : sentier de points ronds de 3 px tous les 7 px en `--wf-c`, chacun cerclé d'un halo de 6 px couleur du fond (`--wf-halo`) : lisible sur la photo, la 3D et les deux thèmes ; la trace se dessine du départ vers l'arrivée en 0,32 s (`--wf-ease`) ; un repère cerclé (rond + point) marque le waypoint quitté, s'il n'est pas sur du contenu.
- **Harmonieuse** : le tronçon précédent s'estompe à 40 % quand un nouveau arrive (3 au plus) ; chaque tronçon reste 1,26 s puis s'efface en 0,54 s (1,8 s en tout) ; au défilement (> 24 px) ou au redimensionnement, la trace s'efface en 0,2 s plutôt que de rester décalée.
- **Quand** : à chaque déplacement dont l'écart bord à bord dépasse 24 px, sauf entre deux éléments d'un groupe qui montre déjà sa sélection (onglets, menus : `GROUP_SEL`) et sauf au-delà de 75 % de la diagonale de l'écran ; effacée à l'entrée et à la sortie d'une fenêtre.
- Elle relie seulement deux positions réelles successives du focus : aucun ordre simulé. Décorative (`aria-hidden`, aucun clic). Coupée sous `prefers-reduced-motion`.

## C. Altitude (barre de droite de l'accueil)

- La barre `.altrail` reste la progression de défilement ; son curseur suit la scène **réellement affichée** (`announce` ← `sceneIndex(p)`).
- **Permanente dès le premier déplacement** (18/11/2026, demandes d'Adri) : à la première touche de navigation (Tab, flèches, Espace, Page haut/bas, Début/Fin) **ou au premier défilement** (molette, pavé tactile, doigt, barre de défilement : événements `wheel`, `touchmove`, `scroll`), `html.wf-nav` est posée et n'est plus retirée de la visite, même après un clic ; sur l'accueil on navigue surtout en faisant défiler au clavier, sans que le focus bouge, et le mode viseur (`wf-kb`, Tab seulement, éteint au clic) ne suffisait donc pas. Seul le premier écran, tant que le visiteur n'a ni défilé ni appuyé sur une touche, reste épuré (barre masquée).
- Avec `wf-nav`, un repère vertical posé sur le trait, sous le curseur (au-dessus quand le curseur est bas) : « 02 / 05 S'ÉQUIPER ». Numéro et total viennent des 5 étapes du menu « Étapes » (total connu, pas de pourcentage inventé). Avec `wf-nav`, la barre reste visible dès le premier écran.
- Au survol de la barre (le repère vertical s'efface alors : pas de doublon) : le nom de chaque repère (« 01 La trace » … « 05 Le bivouac »), l'actif encadré, les passés atténués, le **suivant** signalé « · suivant ». Échap masque ces noms jusqu'à ce que la souris quitte la barre (WCAG 1.4.13) ; ils restent affichés tant que la souris est dessus.
- Décoratif (`aria-hidden`) : la même information est dans le menu « Étapes » (`aria-current`) et annoncée dans `#live`. Masquée en vue statique et sans survol (`hover: none`).

### Deux niveaux sur la carte « L'ascension » (19/11/2026)

Proposition d'Adri, reprise en web design : **la barre globale = l'expédition (5 étapes), la ligne secondaire = les cairns de l'étape 03, WAYFINDER = le système qui guide.**

- **Entrée sur la carte** : la pastille globale glisse puis se fige sur le repère **03** (`RAIL_J` dans `loop.js`, lu sur le 3ᵉ `.tk`, donc une seule source) ; le « 03 / 05 L'ascension » reste affiché (avant, il disparaissait sur la carte). La proposition parlait du waypoint 04 : les projets sont l'étape 03 du menu, la barre suit le menu.
- **Déploiement** (classe `.on` sur `.pl-stages`, posée par `trkSet` dès que la carte est à moitié entrée ; transitions CSS courtes, indépendantes de la vitesse du défilement) : 1. un coude orange part du repère 03 vers la gauche (0,2 s) ; 2. la ligne des cairns, parallèle à la barre et décalée de `--trk-gap` (32 px, 28 px sur téléphone), se déploie vers le haut **et** vers le bas depuis la jonction (0,45 s) ; 3. les points apparaissent du plus proche de la jonction au plus lointain (`--d`, petit rebond) ; 4. le nom du cairn actif (« Départ », « Étape 03 »…) se pose au-dessus de la ligne (`#trkH`, même plaque verticale que le repère global).
- **Tracé GPS** : le chemin parcouru sur la ligne des cairns est un trait orange plein (`--wf-c`, la couleur du niveau actif), le reste en pointillé, comme la trace de la carte (parcouru plein, à venir pointillé). Sa longueur suit `--trk-q` (même calcul que l'ancienne pastille des cairns).
- **Sortie** : tout se replie vers la jonction (0,2 s), puis `visibility: hidden` : aucun bouton invisible dans l'ordre de tabulation.
- **Couleurs de la barre globale sur la carte** : givre et émeraude de nuit (inchangé) ; de jour, ardoise foncée (`RT_BL`), le givre étant illisible sur la carte claire.
- Le panneau d'étape s'écarte de la ligne (`.stop-card` à 88 px du bord, 70 px sur téléphone) : 16 px d'écart mesurés à 1440 px, 8 px à 390 px.
- Mouvement réduit : aucune transition (l'accueil passe de toute façon en vue statique, où la carte n'a pas de rail). Les libellés sont masqués sous 700 px de hauteur et sur téléphone (place).
- Accessibilité : les traits et la plaque sont `aria-hidden` (testé) ; la navigation reste la liste de boutons « Cairns du sentier » (`aria-current`).

## Comportement clavier

- Rien n'est intercepté : pas de `preventDefault`, pas de `stopPropagation`, aucun `tabindex` (testé). Tab, Maj+Tab, Entrée, Espace, Échap et les flèches gardent leur rôle natif ou celui des composants (onglets de « S'équiper », menus).
- **Activation** : à la première touche Tab, ou quand le focus bouge moins de 0,4 s après une touche de navigation (flèches dans un menu, Entrée qui ouvre une fenêtre). **Extinction** : au premier clic ou toucher (`pointerdown`). La souris seule ne déclenche jamais le viseur.
- Fenêtres modales (`<dialog>`) : le calque est dans la couche supérieure (API `popover`) et repasse au-dessus d'une fenêtre ouverte après lui ; sans `popover`, il est fixe, `z-index` maximal.

## Contrastes

- `--wpt` (orange de repérage de l'accueil) sur `--bg` : ≥ 3:1 jour et nuit (testé, `loopTokens.test.ts`). Pages : `--color-accent` (4,8:1 sur `--color-bg`).
- Nom du viseur et du rail : `--fg` sur `--card` (≥ 4,5:1, déjà testé) ; pages `--color-text` sur `--color-surface`.

## Vérifié (18/11/2026)

- Chrome 1440 : accueil (en-tête, visite guidée, onglets de « S'équiper » aux flèches, pied de page), fenêtre « Mentions légales » (viseur au-dessus de la modale, retour sur le bouton après Échap), `/projects` ; viseur aligné à ±0 px sur l'élément actif ; mouvement réduit : pas de trace ; clic : tout s'éteint.
- 249 tests unitaires (revue de cohérence et trace comprises) ; e2e `wayfinder.spec.ts` (4/4) sur le build de production ; reste de la suite e2e : pas de nouvel échec (les 7-8 échecs de la vue statique de l'accueil existaient déjà en prod, voir CLAUDE.md).

## Non vérifié

VoiceOver / NVDA (le calque est `aria-hidden`, rien ne devrait changer), Safari et Firefox (API `popover` : Safari 17+, Firefox 125+), un vrai téléphone avec clavier, mode nuit en capture, Lighthouse.

## Indicateur de progression redessiné (EVOL Compas, 23/11/2026)
Revue design : « ligne fine, marqueur circulaire terracotta, petite capsule numérotée, flèche au survol, qui évolue au fil des cinq étapes ». Choix d'Adri : **refaire la barre de droite** (`.altrail`) plutôt qu'ajouter un second indicateur ; le bouton central `#scue` reste l'invitation du premier écran.
- Ligne 1 px, partie parcourue 1,5 px ; repères d'étape en cercles de 7 px, pleins une fois l'étape passée (`.tk.past`, posé par `railMark`).
- Marqueur `.rmk` : rond terracotta `--wf-c` (≥ 3:1 sur les deux fonds) à la place de la flèche-curseur.
- Capsule `#railCap` à gauche du marqueur : numéro `#railCapN` (« 02 ») ; au survol de la barre, une flèche apparaît ; un clic déclenche le bouton suivant du menu `#railNav` (même défilement, même vue statique). Cible pointeur de 44 px (`::before`), pas de flèche à l'étape 05 (`.altrail.last`), inerte au premier écran et sur écran tactile, masquée sur la carte (la jonction vers la ligne des cairns occupe cet espace).
- Libellé vertical `.wcur` : hors carte, seul le nom de l'étape (la capsule porte le numéro) ; sur la carte, « 03 / 05 » inchangé. Au survol, le repère courant de la liste `.wl.on` s'efface (la capsule en tient lieu).
- La barre reste décorative (`aria-hidden`) : la capsule est un raccourci souris du menu « Étapes », pas un contrôle (non focalisable).
Vérifié : `npm test`, captures jour et nuit (L'atelier, survol, clic → étape 03, carte).

## Test du 22/11/2026

Le test e2e « Tab : le viseur entoure l'élément qui a vraiment le focus » comptait comme « texte visible » le texte masqué (`.sr-only`) ajouté aux liens sociaux de `ContactsAccess.vue`. Il ignore désormais `.sr-only` et `[aria-hidden]`, comme `visibleText()` de `utils/wayfinder.ts` : le comportement du viseur n'a pas changé.

## Cibles tactiles de la frise des cairns (27/11/2026)

Audit : cibles de 18 × 18 px sur la frise (WCAG 2.5.8 : 24 px minimum, 44 recommandé par la règle du projet). Cause mesurée : pendant l'apparition en cascade, chaque `li` de `.pl-stages` était réduit (`transform: scale(.4)`), ce qui ramenait le bouton de 44 px à ≈ 18 px alors qu'il restait cliquable.

- **Zone cliquable** : pseudo-élément transparent `.pl-stages button::after` de 48 × 48 px centré sur le point ; le point visible ne change pas (14 px, 10 px pour le bivouac).
- **Cascade** : l'agrandissement porte maintenant sur le seul point (propriété `scale`, qui se compose avec ses `transform` d'état : actif, survol) ; le `li` n'est plus réduit, la cible garde sa taille.
- Tant que la ligne n'est pas déployée (`.pl-stages:not(.on)`), les points ne réagissent pas au pointeur.

**Vérifié** (Chromium, 390 nuit et jour, 1440 nuit) : aucune cible interactive sous 24 px sur six positions de défilement ; chaque point répond dans un rayon de 23 px autour de son centre ; un toucher à 18 px du centre sélectionne bien le cairn ; rendu de la frise inchangé ; 290/290 tests. **Non vérifié** : vrai téléphone.

## Repères de la barre cliquables (02/12/2026)

La barre `.altrail` reste décorative (`aria-hidden`). Ses repères deviennent interactifs par une **nav sœur** `#railJump` (« Accès direct aux étapes »), créée par `railMark` dans `loop.js` et posée juste avant la barre : un `<button>` par repère, aligné sur le trait (cible 44 × 44), nom « Étape 02 sur 05 : L'atelier », `aria-current="step"` sur l'étape affichée (anneau orange `--wf-c`), clic délégué au bouton correspondant du menu « Étapes » (même saut, fin de la visite, vue statique). Survol ou focus d'un repère : la liste des noms `.wl` s'affiche (`.railjump:is(:hover,:focus-within)+.altrail`). `data-tip` = nom de l'étape, pour que le viseur n'ajoute pas d'étiquette en double. Visibles quand la barre l'est : jamais au premier écran avant la première navigation (`html.at-hero:not(.wf-nav)`), jamais en vue statique, ni sous 900 px ou sur écran tactile (le bouton « Menu » donne les étapes).
Vérifié : Tab atteint les repères après le pied de page, Entrée sur « 04 » mène au parcours et déplace `aria-current` ; axe 0 violation, jour et nuit.


## Altimètre (03/12/2026, brief d'Adri « montagne alpine et instruments de précision »)

La barre de progression de droite devient un altimètre. La logique ne change pas (repères, curseur, liste des noms au survol, repères cliquables `.railjump`, ligne des cairns de la carte) : seul le rendu change.

- **Rail en laiton brossé** (stries fines et modelé cylindrique), partie parcourue en cuivre lumineux. Rôles de couleur `--al-*` définis pour le jour et la nuit ; reflets chauds en haut des volumes, comme la lumière de fin d'après-midi sur la roche et la boussole.
- **Graduations topographiques** côté contenu : petites tous les 100 m, longues tous les 400 m.
- **Altitudes** 800, 1 200, 1 600 et 2 000, petites et discrètes (12 px, chiffres tabulaires, halo de lisibilité). Elles sont décoratives, comme toute la barre (`aria-hidden`). Elles s'effacent sur la carte (la ligne des cairns occupe cette bande), au bivouac (la carte « Posons le sac » longe la barre), là où passe le curseur, pendant l'affichage des noms au survol, et sous 900 px.
- **Repères d'étapes** en laiton bombé, cuivrés et lumineux une fois franchis ; les boutons `.railjump` (44 px) gardent le saut direct, avec un halo au survol et au focus.
- **Curseur** : aiguille cuivrée posée en travers du rail, pivot ivoire, halo ambré, pointe vers le contenu ; la pastille numérotée (`.rcap`) recule pour laisser la place à la pointe.
- **L'altitude monte** : le rail, ses boutons et la ligne des cairns sont retournés ensemble (`scale: 1 -1`, positions calculées par `loop.js` inchangées). Le parcours commence en bas et finit en haut ; sur la carte, la ligne des cairns monte aussi depuis le Départ. Les textes sont redressés un à un, ancrés sur leur repère. L'ordre du clavier reste 01 → 05.
- **Visible dès le premier écran** sur grand écran (le curseur y indique le départ du parcours) ; toujours masquée au premier écran sur téléphone.

Vérifié : captures jour et nuit (premier écran, L'atelier, carte, étape 4, bivouac) ; noms au survol et focus clavier alignés sur les repères ; axe sur `.altrail` et `#railJump`, 0 violation de jour comme de nuit ; tests unitaires. Non vérifié : lecteur d'écran (la barre reste masquée aux technologies d'assistance, les boutons gardent leurs noms « Étape 0n sur 05 : … »), téléphone réel.


## Barre de progression : règle graduée (03/12/2026, inspiration safeworld.ai, remplace le rendu « altimètre » du même jour)

Demande d'Adri : s'inspirer de la barre de progression de safeworld.ai (capture du 03/12/2026). Ce qui est repris : une règle fine aux graduations serrées, un trait long et un numéro au début de chaque section, un crochet « [ » qui encadre la section en cours, les autres sections en ton atténué, le numéro au-dessus du nom.

- **Graduations** tous les 7 px ; elles s'allument en cuivre (`--wf-c`) à mesure qu'on avance (`.ln.done`, hauteur posée par `loop.js` comme avant).
- **Début de chaque étape** : trait long et numéro 01 → 05 (compteur CSS). Le numéro de l'étape en cours est cuivré et gras. Masqués sur la carte (la ligne des cairns occupe cette bande) et sous 900 px.
- **Crochet cuivré** autour de l'étape en cours, de son repère au suivant (`.brk`, posé par `railMark`).
- **Curseur** : un court trait cuivré. **Nom de l'étape en cours** : à la verticale le long de la règle, sur un voile.
- **Survol ou focus** : tous les noms, le numéro au-dessus du nom (comme SafeWorld), l'étape en cours en cuivre ; les boutons `.railjump` (44 px) restent sur les traits longs.
- **Sens de lecture** : de haut en bas (01 en haut), comme le menu « Étapes » et SafeWorld, puisque les numéros forment une liste. Le retournement, le laiton, les altitudes et l'aiguille de l'altimètre sont désactivés.
- **Adaptation** : chez SafeWorld, les noms sont affichés en permanence dans une colonne dédiée ; ici la barre longe le contenu (cartes de L'atelier, carte du bivouac), donc seuls les numéros restent visibles en permanence.

Vérifié : captures jour et nuit (premier écran, L'atelier, carte, bivouac), liste au survol, boutons alignés sur les traits longs, axe sur `.altrail` et `#railJump` (0 violation), tests unitaires.

Correctifs du même jour (retour d'Adri) : le survol ne réagissait que sur la règle elle-même (16 px) alors que les traits longs et les numéros dépassent à gauche ; la zone de survol de `.railjump` couvre maintenant tout l'instrument (`::before`, 44 px à gauche). Le nom de l'étape en cours (`.wcur`) reste affiché à la verticale en permanence, dès le premier écran et pendant le survol (avant : seulement après une première touche ou un premier défilement, masqué au survol). Vérifié au pointeur réel : règle, 12 px à gauche, zone des numéros, repères.


## Barre de progression : la corde et ses nœuds de huit (03/12/2026, brief d'Adri ; remplace la règle graduée du même jour)

Brief : une progression fondée sur le nœud de huit d'alpinisme, sans mousqueton ni échelle graduée ; la boussole reste le seul instrument de la scène. Choix d'Adri : noms d'étapes du site conservés (01 Le cap … 05 La prochaine cordée) ; en-tête et barre basse traités plus tard.

**Comment le nœud de huit structure la progression** : la corde est le parcours. À chaque étape, la corde forme un nœud de huit : elle entre par le haut, sa boucle haute croise la boucle basse (dessus-dessous, un petit jour au croisement), puis elle ressort par le bas et continue vers l'étape suivante. Les nœuds ne sont pas des pastilles posées sur un trait : c'est le fil lui-même qui fait le nœud (la ligne de la corde est interrompue à l'intérieur de chaque nœud). Comme en cordée, chaque nœud est un point d'assurage : franchi, il passe en cuivre avec la corde ; celui de l'étape en cours est plus épais et légèrement lumineux ; les suivants restent discrets jusqu'à ce qu'on y arrive.

- Corde : 1,25 px, cuivrée jusqu'au point atteint (`.ln.done`), ton atténué au-delà.
- Nœuds : masque SVG (`.tk::after`), 1,25 px ; 1,75 px et halo pour l'étape en cours.
- Numéros 01 → 05 à gauche des nœuds ; nom de l'étape en cours à la verticale, à gauche des numéros ; liste complète au survol.
- « défiler ↓ » au bout de la corde : vrai bouton (« Défiler vers l'étape suivante », 44 px), même action que le menu « Étapes », masqué à la dernière étape ; il remplace l'invitation centrale sur grand écran (elle reste au téléphone, où la corde n'est pas interactive).
- Lisibilité sans boîte : halo du voile de l'écran (`--hero-veil`) autour des traits, du ciel clair au rocher ocre.

Vérifié : captures jour et nuit (premier écran, L'atelier, étape 4), clic sur « défiler » (mène à 02 L'atelier), axe sur `.altrail` et `#railJump` (0 violation), tests unitaires. Non vérifié : lecteur d'écran, téléphone réel.


## Corde sur la carte : deux niveaux lisibles (03/12/2026, brief d'Adri)

Sur « Un parcours, des projets » (étape 03), la barre porte une double navigation : les étapes (corde, nœuds 01 à 05) et les cairns de l'étape 03.

- **Une seule étiquette active** : les deux étiquettes verticales empilées (« DÉPART » en haut, « 03 / 05 LES RÉALISATIONS » le long de la corde) sont retirées sur la carte. Le repère actif est le nœud 03, plus épais et cuivré, avec son numéro « 03 » en cuivre, à l'horizontale. La carte du cairn nomme déjà l'étape en cours.
- **Niveau principal** : la corde garde ses cinq nœuds, numérotés à l'horizontale, avec un espacement constant ; sur la carte, elle se replie (01, 02, 03 en haut ; 04, 05 en bas) pour ouvrir la place du sous-niveau. Corde cuivrée jusqu'au nœud 03.
- **Sous-niveau** : les cairns sur un fil secondaire plus fin, décalé de 22 px à gauche, rattaché au nœud 03 par un coude, entre 03 et 04. L'avancement dans les réalisations reste porté par ce fil (plein cuivré jusqu'au cairn atteint, pointillé au-delà).
- **Cibles** : 44 × 44 px partout ; le sous-niveau occupe 31 % → 77 % de la corde, pour que les zones de clic des cairns ne chevauchent jamais celles des nœuds 03 et 04 (mesuré : 331 / 332 px et 608 / 609 px ; 46 à 47 px entre deux cairns). Noms accessibles : « Étape 03 sur 05 : Les réalisations », « Départ · Le camp de base, 2010–2021 »…
- **Marges** : la carte du cairn passe à `right: 112px` (≈ 70 px entre sa bordure et le fil des réalisations).
- **Défiler** : flèche descendante « ↓ » au bout de la corde (inchangée).

Vérifié : captures jour et nuit, noms et cibles des boutons, axe (0 violation) sur la corde, les cairns et les boutons, tests unitaires. Non vérifié : téléphone (règles inchangées sous 900 px), lecteur d'écran réel.

Plus de survol (03/12/2026, demande d'Adri) : la liste des noms ne s'affiche plus au passage de la souris sur la corde ni sur les nœuds ; elle reste affichée au clavier (focus visible sur un bouton d'étape), où elle sert de repère. « défiler » ne change plus au survol. Les nœuds restent cliquables et le nom vertical de l'étape en cours reste affiché. Vérifié au pointeur réel (corde, nœud) et au clavier.


## Barre de progression en mode clair : contraste (03/12/2026, demande d'Adri)

En mode clair, la corde et les nœuds à venir (encre à 46 %) se perdaient sur le ciel clair et le rocher ocre. Corrections, mode clair seulement : corde et nœuds à l'encre (`--fg`) à 85 %, halo crème (`--hero-veil`) renforcé autour des traits ; numéros à l'encre pleine (opacité .9) ; nom vertical sur un voile plus dense ; « défiler » à l'encre. La nuit ne change pas.

Mesure (barre visible, chaque pixel de la corde comparé aux pixels voisins à 5 px, coupures volontaires dans les nœuds exclues), contraste médian en mode clair : premier écran 5,2:1, L'atelier 9,0:1, carte 9,1:1, étape 4 4,9:1, bivouac 4,2:1 (seuil WCAG 1.4.11 pour les éléments d'interface : 3:1). Nuit, pour comparaison : 3,8 à 7,6:1.

Note de méthode : une première mesure (fond capturé barre masquée) donnait des valeurs fausses (lecture des couleurs `color(srgb …)` de `color-mix` et capture du fond peu fiable) ; elle a été remplacée par la mesure sur les pixels rendus.

**Banc de nuages (même jour, préférence d'Adri, d'après son image de référence)** : en mode clair, sur grand écran, le bord droit de l'écran se fond dans une brume crème (`.railmist`, décorative : plusieurs masses de nuages en dégradés radiaux sur un fondu `--hero-veil`, pleines contre le bord, effacées vers la gauche, ≈ 96 à 140 px de large). La corde, ses nœuds et ses numéros se lisent dessus sans boîte, et la falaise du premier écran semble se perdre dans les nuages. La brume s'arrête avant le contenu ; elle est retirée sur la carte (elle pâlissait le fil des cairns, qui vit dans la scène, sous la barre ; le fond y est déjà clair). Le numéro de l'étape active reste cuivré en mode clair. Mesure (médiane, hors coupures des nœuds), mode clair : premier écran 9,1:1, L'atelier 9,6:1, carte 9,7:1, étape 4 5,0:1, bivouac 5,0:1.

**Couleur accordée à la page (même jour, demande d'Adri)** : l'encre bleutée de la charte (`--fg`) détonnait sur la palette chaude du premier écran. Nouveau rôle `--rail-ink`, dans les deux palettes : jour, brun profond `#5B3F2B` (famille du sur-titre cuivré et du texte anthracite bronze) ; nuit, sable doux `#E2CCAD` (celui de la photo). La corde (88 % de jour, 62 % de nuit), les nœuds à venir, les numéros, le nom vertical et « défiler » le prennent ; le cuivre de la progression et du numéro actif ne change pas. Contraste médian de la corde, hors coupures des nœuds : jour 5,0 à 6,3:1, nuit 4,6 à 7,7:1 (seuil 3:1).

**Nom vertical au survol aux étapes 01 et 02 (même jour, proposition d'Adri)** : « LE CAP » et « L'ATELIER » doublaient le titre de la scène, visible à l'écran. À ces deux étapes, le nom vertical est masqué au repos et apparaît au survol de la corde ou au focus clavier d'un repère (`.altrail.nm-hover`, posée par `railMark` pour les étapes 01 et 02). Étapes 04 et 05 : nom toujours affiché ; carte (03) : déjà masqué. Vérifié au pointeur et au clavier.

Numéros toujours visibles (03/12/2026, précision d'Adri) : aux étapes 01 et 02, seul le nom vertical de l'étape passe au survol ; les numéros 01 → 05, la corde, les nœuds et « défiler » restent affichés.

**Nom de chaque étape au survol de son numéro (même jour, demande d'Adri)** : au survol d'un repère (numéro et nœud) ou à son focus clavier, seul le nom de cette étape s'affiche, en infobulle sur la ligne du repère, à gauche du numéro, sans le répéter (`.wl[data-i]`, `data-i` posé par `railMark`, sélection CSS `:has(button[data-i]:is(:hover, :focus-visible))`). Remplace la liste complète qui s'affichait au clavier. Sur la carte, les infobulles suivent les nœuds repliés. Vérifié : survol des repères 01 et 04 (hors carte et sur la carte), pointeur ailleurs (rien), clavier sur 02, axe (0 violation).

**Infobulles au modèle vertical (même jour, Adri : « pourquoi elles ne s'affichent pas de la même façon ? »)** : l'infobulle de survol d'un repère (`.wl`) reprend la forme du nom de l'étape en cours (`.wcur`) : texte vertical, même plaque `--hero-veil`, même encre `--rail-ink`, mono 12 px en capitales, à gauche des numéros ; elle descend depuis son nœud. Pendant le survol ou le focus d'un repère, le nom courant s'efface (règle prioritaire) : un seul nom vertical à la fois. Vérifié : étape 02 au repos, survol du repère 04, étape 04 au repos.

**Un seul nom à la fois (même jour, Adri : « deux noms qui se chevauchent »)** : mesuré image par image en passant d'un repère à l'autre : l'infobulle quittée s'effaçait en fondu pendant que la suivante apparaissait, et le nom courant revenait entre deux repères (deux noms visibles un instant, à toutes les étapes). Correction : bascule instantanée des infobulles, nom courant masqué tant que le pointeur est sur la barre ou qu'un repère a le focus, « · suivant » retiré de l'infobulle. Mesure après correction : au plus un nom visible, à chaque image, sur 35 passages (5 étapes × 7 repères).

**Brume plus naturelle (même jour, Adri : « pas assez naturelle »)** : le bord gauche de `.railmist` était une ligne verticale nette (dégradé linéaire + taches régulières), très visible à l'étape 04. Désormais : cœur dense contre le bord (lisibilité de la corde gardée), puis deux couches de volutes irrégulières (bruit fractal SVG `feTurbulence` en masque, sans image externe) qui s'effilochent vers la gauche et dérivent très lentement vers le haut (90 s et 140 s en sens inverse ; figées sous mouvement réduit). Largeur `clamp(200px, 17vw, 300px)` ; au bivouac, largeur d'origine (la carte « Posons le sac » va presque jusqu'au bord). Contraste de la corde mesuré (médiane, mode clair) : 5,0 à 6,3:1, identique ou meilleur qu'avant (4,96 à 6,32:1). Non mesuré : coût en images par seconde (masques animés sur un calque fixe).
