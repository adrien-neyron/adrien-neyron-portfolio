# Admin → accueil « L'ascension »

L'accueil (boucle 3D, `components/loop/LoopHome.vue` + `assets/loop/loop.js`) lit désormais le contenu saisi dans `/admin`. Mis à jour le 19/10/2026 (trace en étapes, voir « Étapes de la trace »).

## Principe

- Le balisage `assets/loop/loop.html` et les tableaux de `loop.js` (`TOOLS`, `TOOL_INFO`, `PROJECT_INFO`, `PROJECTS`, `ARTICLES`, `CONTACT`) restent la version **de repli** : ils s'affichent sans JavaScript, tant que la 3D n'a pas démarré, si l'API échoue ou si un champ admin est vide.
- À la première interaction, `LoopHome.vue` appelle `GET /api/loop-content` en parallèle du chargement de three.js (3 s maximum, jamais bloquant) et passe le résultat à `initLoop(THREE, { GLTFLoader, content })`.
- `server/api/loop-content.get.ts` n'envoie que ce qui est réellement saisi en base. Réponse mise en cache 60 s côté CDN (`stale-while-revalidate` 5 min) : une modification dans l'admin apparaît en moins d'une minute. En erreur : `{}` avec `no-store`.
- Toute chaîne venue de l'admin passe par `esc()` avant `innerHTML`, et les liens par `okUrl()` (http, https, mailto uniquement).

## Qui alimente quoi

| Admin | Champ | Endroit sur l'accueil |
|---|---|---|
| Profil | `loopEyebrow` | surtitre du premier écran |
| Profil | `loopTitle` | titre (h1) du premier écran |
| Profil | `loopLede` | sous-texte du premier écran |
| Profil | `loopDialName`, `loopDialRole` | cadran de la montre : nom (vide → « FIND YOUR DIRECTION », depuis le 17/11/2026) et ligne de titre (vide → « DÉVELOPPEUR × TRAILEUR × FORMATEUR »), réduits automatiquement s'ils sont trop longs |
| Profil | `loopDialXpLabel`, `loopDialXpValue` | cadran : libellé et valeur d'expérience (vides → « DÉV. 5 ANS » / « TERRAIN 20 ANS » ; la seconde valeur se calcule : année en cours − 2006, début dans le sport) |
| Profil | `loopToolsEyebrow`, `loopToolsTitle`, `loopToolsLede` | texte de l'étape « S'équiper » (vides → texte de `loop.html`) ; injecté côté serveur dans `#head2` |
| Profil | (formulaire) | `loopEyebrow`, `loopTitle`, `loopLede` et `loopTools*` : un champ jamais saisi affiche le texte en ligne (`data/loopTexts.ts`, copie de `loop.html` vérifiée par `tests/unit/loopTexts.test.ts`) ; à l'enregistrement il est écrit en base, et un champ vidé reprend le texte par défaut |
| Profil | `loopLead` (« Accueil » → accroche) | fiche « Profil » : paragraphe d'accroche |
| Profil | `loopFacts` | fiche « Profil » : phrase de synthèse |
| Profil | `cvUrl` | bouton « Télécharger le CV » |
| Profil | `email` | bouton e-mail et formulaire de contact du bivouac |
| Profil | réseaux (LinkedIn, GitHub) | boutons LinkedIn et GitHub du bivouac |
| Profil | `bookingUrl` | bouton « Prendre rendez-vous » (masqué tant qu'il est vide) |
| **Étapes** | `kind`, `order`, `period`, `title`, `place`, `summary`, `figure`, `figureLabel`, `projects` | **la trace de la carte** : cairns, stèles, panneau d'étape, liste statique `#pList`, annonces `#live` (voir « Étapes de la trace ») |
| Profil | `trailStats` | bandeau de chiffres sous le titre de `/projects` (un chiffre vide n'est pas affiché) |
| Projets | `type` (`mission` / `perso`) | filtre « Missions / Projets perso » de `/projects` ; vide → repli par slug (`DEFAULT_PROJECT_TYPES`) |
| Projets | `title`, `tagline`, `technologies`, `place` | carte de l'atelier, titre des liens « Fiche … » des étapes |
| Projets | `description`, `challenge`, `solution`, `result`, `impact`, `technologies`, `link`, `code` | fiche détaillée (Défi / Solution / Résultat / Impact, liens) |
| Projets | `stats` (fiche topo → chiffres clés) | fiche détaillée : chiffres clés sous le titre (3 au plus). Vide → ceux de `data/projects.ts` s'il y en a, sinon aucun bloc (rien d'inventé) |
| Projets | `cover`, `coverCredit`, `coverCreditUrl` (photo d'ambiance) | fiche détaillée : photo sous verre (inclinaison 3D au survol de la souris, coupée en mouvement réduit) et crédit. Vide → photo de `data/projects.ts` s'il y en a, sinon pas de photo |
| Projets | `order` | ordre des fiches renvoyées par `/api/loop-content` (n'agit plus sur la trace) |
| Outils IA | nom, accroche | carte « Équipement IA » (nombre d'outils, liste, étiquettes) |
| Carnet | titre, extrait, catégorie, date | liste du carnet (du plus récent au plus ancien), filtres |

## Étapes de la trace (source unique, octobre 2026)

La trace n'a plus un cairn par projet : elle suit des **étapes** éditables dans `/admin/stages` (collection Mongo `Stage`, repli `data/stages.ts`). Ordre chronologique, tracé continu (pas une boucle) :

| Rang | Type | Période | Titre | Chiffre | Fiches liées |
|---|---|---|---|---|---|
| 0 | Départ | sept. 2010 – oct. 2021 | UCPA / Decathlon | 500+ personnes formées | — |
| 1 | Étape 01 | oct. 2021 – déc. 2023 | Développeur web freelance (Haute-Savoie) | 3 missions pour des PME locales | StockPulse, C+Paie, HelloStay (lien dès que la fiche existe) |
| 2 | Étape 02 | déc. 2023 – oct. 2025 | DGFiP, mission via BeTeam (Paris) | −50 % de temps de traitement | OCTAVE |
| 3 | Bivouac | oct. 2025 – mai 2026 | Projets personnels | — | RunFit Advisor, CoachFlow |
| 4 | Étape 03 | mai – oct. 2026 | Mission Tyredating / YepGarage (Lyon) | 30 → 52 % de conformité RGAA · 100+ sites corrigés | YepGarage |
| 5 | Cairn final | — | Étape à écrire ensemble | — | lien vers `/contact` |

- **Un seul calcul** : `utils/stages.ts` → `buildStageView(stages, projets)` donne le libellé (« Départ », « Étape 01 », « Bivouac », « Cairn final »), le numéro, l'abscisse `t`, les km et le D+, le résultat clé (`figure` + `figureLabel`, vide sans chiffre : **rien n'est inventé**) et les liens (seulement vers les fiches qui existent : pas de lien mort). Il sert à `/api/loop-content` (`stages`), à la liste serveur de l'accueil, à `loop.js`, à `/projects`, à la fiche et à la liste admin.
- **Jalons** : Départ, étapes et cairn final se partagent la trace à intervalles égaux (`TRAIL_TOTAL` ≈ 180 km et 10 200 m D+ → 0, 45, 90, 135, 180 km ; 2 550 m de D+ par étape). Le bivouac se pose entre ses deux voisins (km 113), sans numéro, en **petit marqueur** (stèle et cairn à `SMALL_K` = 0,62, point réduit sur le rail). Le D+ est maintenant linéaire (`gainAtT`), comme les km : la liste serveur et la stèle affichent les mêmes chiffres.
- **Liens sans 3D** : `utils/loopMarkup.ts` (`renderStageList`) écrit côté serveur toutes les étapes dans `#pList` : étiquette et période, titre, lieu, résumé, chiffre, km / D+ et **vrais `<a href>`** vers `/projects/<slug>` (`/contact` pour le cairn final). La liste est affichée en vue statique et donc en `prefers-reduced-motion` (qui démarre en vue statique). `loop.js` ne la reconstruit plus.
- **Carte 3D** : le panneau `#stopCard` affiche étiquette · période, titre, résumé, le chiffre (s'il existe) et un lien par fiche liée (`.sc-cta` puis `.sc-code`) ; « Fiche complète » est masqué. Le bouton du bas, `#plMore`, est devenu un **lien** vers la première fiche (« Écrire la suite : Contact » au cairn final). Un clic sur la stèle de l'étape affichée suit le même lien.
- **Annonces** : chaque changement d'étape est annoncé dans `#live` (« Étape 02 : DGFiP, mission via BeTeam, Déc. 2023 – Oct. 2025, −50 % de temps de traitement. Kilomètre 90, … »). En entrant sur la carte, l'annonce de scène et celle de l'étape sont jointes (`sceneSay`) au lieu de s'écraser.
- **Trace qui se dessine** : pas de point lumineux qui parcourt la trace. Le triangle nord de l'aiguille (relais de l'aiguille du cadran pendant la plongée) ne disparaît plus (30/10/2026) : entre `NEEDLE_OUT` = 0,004 et 0,03 il passe de l'opacité pleine à `NEEDLE_SUB` = 0,8, puis reste, petit (échelle 0,45) et discret, en tête du faisceau jusqu'au dernier cairn, qu'il rejoint à l'abscisse 1 ; la lueur part du départ (`uV0` = 0 pour le passage lumineux) et s'arrête à l'abscisse atteinte. Le câble mat garde le tronçon jusqu'au prochain cairn.
- **En-tête** : lien « Projets » (`.top-link`, `/projects`) entre les deux menus, seul élément de l'en-tête visible avant le démarrage de la 3D (`html:not(.loop-live)`), cible 44 px.
- **Admin** : `/admin/stages` (liste dans l'ordre de la trace avec libellé, km et résultat clé calculés), « Importer les étapes par défaut » (insertion seulement, par `key`), `components/admin/StageForm.vue` (prop `readonly` comme les autres formulaires). Fiches liées : cases à cocher parmi les projets publics, plus « Autres slugs » pour une fiche pas encore créée (HelloStay). API : `GET /api/stages`, `GET/POST /api/admin/stages`, `PUT/DELETE /api/admin/stages/[id]`, `POST /api/admin/stages/seed` (toutes derrière `requireAdminWrite`, champs filtrés par `normalizeStage`).
- **Saisie d'une étape (nouvelle / modification)** : le **numéro ne se saisit pas**, il découle de l'emplacement. Le formulaire propose un select « Emplacement sur la trace » (« Après « Étape 01 · … » », « Après « Bivouac · … » », « Au tout début » tant qu'il n'y a pas de Départ ; jamais après le cairn final) et affiche en direct « Cette étape sera : Étape 03 · km 90 · D+ 5 100 m » avec la précision que les suivantes sont renumérotées. Départ et cairn final n'ont pas d'emplacement à choisir (toujours premier / dernier). Le rang `order` est calculé (`orderForPlacement` : milieu entre l'étape choisie et la suivante, donc aucune autre étape n'est réécrite) ; en modification, un emplacement inchangé garde son rang. La clé est proposée d'après le type et le titre (`stageKeyFromTitle`) et reste modifiable.
- **Réorganiser la trace** (`/admin/stages`) : chaque étape se déplace par **glisser-déposer** (poignée, HTML5 natif, trait épais au point de dépose) **et** par les boutons « Monter / Descendre » (cibles 44 px, `aria-label` avec le titre, désactivés aux bornes) : le clavier et le tactile ont donc l'équivalent. Le Départ reste premier et le Cairn final dernier (`isPinnedStage`, `moveWithinTrace`, `traceOrderError` dans `utils/stages.ts`). L'affichage change tout de suite, puis `PUT /api/admin/stages/reorder` (`{ ids }` = toutes les étapes dans le nouvel ordre) renumérote les rangs 0, 1, 2… avec un seul `bulkWrite` ; 409 si la liste a changé entre-temps, 422 si l'ordre viole la règle Départ / Cairn final. En cas d'échec l'ordre revient à l'état précédent et un message explicite s'affiche (`role="alert"`) ; chaque déplacement réussi est annoncé (« … est en position 3 sur 6 : Étape 02, kilomètre 90 »). Le numéro, les km et le D+ se recalculent partout par `buildStageView` ; l'accueil (`/api/loop-content`, cache CDN 60 s) et `/projects` suivent en une minute environ.
- **Erreurs explicites** : `validateStage` (`utils/stages.ts`, même fonction côté formulaire et côté serveur) renvoie un message par champ qui dit ce qui ne va pas et quoi faire (titre ou clé manquants, format de clé, clé déjà portée par « telle étape », un seul Départ / cairn final, emplacement disparu). Le formulaire affiche un récapitulatif `role="alert"` focalisé avec un lien vers chaque champ, plus le message sous le champ (`aria-invalid`, `aria-describedby`) ; `novalidate` pour ne pas dépendre des bulles du navigateur. `POST`/`PUT /api/admin/stages` répondent 422 (liste des champs), 409 (clé en double) ; `utils/apiError.ts` (`apiErrorMessage`) transforme 401 / 403 / 404 / 409 / 422 / 5xx / réseau en phrase actionnable. Les erreurs ne reposent pas sur la couleur seule (texte + bordure 2 px, token `--color-accent`).
- **Aperçus d'image du panneau d'étape** : une image par projet lié (capture saisie dans /admin, sinon repli `data/projects.ts`, sinon photo d'ambiance, sinon `data/stageImages.ts` par slug), puis les images de l'étape elle-même (champ `images` de l'étape, saisi dans /admin › Étapes, valeur par défaut dans `data/stages.ts` ; 3 aperçus au plus, affichés avant ceux des projets liés). Le Départ (« UCPA / Decathlon ») n'a pas de fiche projet : il affiche les captures de ucpa.com/formations (passage texte, sans visage reconnaissable) et de la page du magasin Decathlon de Villebon-sur-Yvette ; C+Paie (`Service-Gestion de paie`) montre une capture de cpluspaie.vercel.app. Fichiers dans `public/recentprojects/` (webp, 16:10), captures du 27/10/2026 à refaire si les sites changent. Les marques appartiennent à leurs propriétaires : les images sont décoratives (`alt=""`) et n'illustrent que le parcours.
- **Mise en ligne** : tant que la collection est vide, les étapes de `data/stages.ts` s'affichent. Pour les éditer, cliquer une fois « Importer les étapes par défaut » dans `/admin/stages`.

## Fiche projet (carte des projets)

Ouverte par « Voir la fiche » à un arrêt de la carte (`openStop` → `openProject` → `showSheet`, classe `is-proj` sur `#dlgTool`) : surtitre complété par le kilomètre et l'altitude de l'étape sur la trace (`Km … · Altitude … m`, mêmes calculs que la carte), titre en Cormorant italique, chiffres clés (`#toolStats`), photo sous verre (`#toolM`), badges techno gravés (lueur cuivre en cascade à l'ouverture, coupée en mouvement réduit). Pendant l'arrêt, le relief autour du bloc du projet s'allume en rouge cuivré (uniformes `uF` / `uFk` du shader du terrain, réglés dans `rig()`).

### Panneau d'instrument (habillage de la fiche projet)

La fiche projet est habillée comme un instrument d'expédition (`#dlgTool.is-proj`, fin de `loop.source.css`) :

- **Forme** : coins haut gauche et bas droit coupés en biseau (`clip-path`), fond en verre sombre translucide (`--panel-glass`, `backdrop-filter: blur(16px)`). Le liseré laiton brossé (`::before`) est un cadre de 1,5 px qui suit aussi les biseaux.
- **Défilement** : c'est le corps de la fiche qui défile, pas la fenêtre. Le cadre et l'en-tête restent en place.
- **En-tête** : une seule ligne fine en monospace, `f.e · km et altitude · f.st`, par exemple « Étape 03 · Paris · Développeur Front-End · Km 46 · Altitude 2 165 m · 2023–2025 ». Elle passe à la ligne sur petit écran plutôt que de déborder. Le statut séparé (`#toolS`) est masqué.
- **Fermeture** : bouton rond en métal encastré (`.sh-xr`, 44 px, icône ✕). Son nom accessible est « Fermer la fiche (touche Échap) », avec `aria-keyshortcuts="Escape"`. Échap ferme la fiche (`<dialog>` natif) et le focus revient sur le bouton qui l'a ouverte. Le même bouton sert aux fiches de l'atelier.
- **Chiffres clés** : reliés à la photo par des micro-lignes de fuite filaires (`#toolLeads`, SVG `aria-hidden`, `drawLeads`). Chaque ligne part d'un nœud dans la marge gauche du chiffre, descend dans cette marge (elle ne traverse jamais un texte), puis rejoint un point réparti sur le haut de la photo. Elles sont recalculées à l'ouverture, au chargement de la photo et au redimensionnement (`ResizeObserver`, débranché au démontage). Elles se tracent en 0,9 s, sans animation en mouvement réduit.
- **Photo** : fenêtre d'altimètre aux quatre coins biseautés, cadre laiton fin, graduations sur le bord haut. L'inclinaison 3D et le reflet sous la souris sont conservés.

Couleurs : rôles `--panel-*`, `--brass-*`, `--steel-*` (voir `docs/charte-graphique.md`). axe : 0 violation sur la fiche ouverte, en mode jour et en mode nuit.

## Cairns (blocs des projets sur la carte)

Chaque projet est un cairn sobre posé **sur** la trace, en une seule matière (pierre mate, `STONE` ; les `mat` cuir / pierre / métal ne servent plus, `paintBlock` peint toujours la pierre) : 2 galets facettés sous le wire, un jeu de `GAP` = 0,28 unité (≈ 3 px à l'arrêt) où passe le wire, 2 galets au-dessus, puis la pierre gravée au contour irrégulier (`stoneShape`). **Gravure** (`paintBlock`, canvas 768 × 576 dessiné en 512 × 384) : de haut en bas, l'étape en capitales espacées, le lieu et l'année (`yearOf` : période du projet, sinon un statut daté comme « 2026 – en cours », sinon rien) et un petit trait, le nom du projet en grand serif italique (deux lignes équilibrées si le nom est long), le kilomètre et le dénivelé cumulés (`kmLine`, ex. « KM 62 · D+ 4 350 M »), l'altitude (`altAt`), puis les technos sur une ligne séparées par des points (4 au plus ; si la ligne ne tient pas, les dernières partent). Encre pleine et arête claire décalée, comme une gravure. Le reste est dans la carte d'étape `#stopCard` : rien n'est écrit deux fois à l'écran. La stèle est décorative (`aria-hidden`) : la carte redonne aux lecteurs d'écran, en texte masqué, ce qui n'est que gravé (`h3#scT` = nom, `#scSr` = étape, lieu, année, altitude, kilomètre, dénivelé, toutes les technos). **Cairn du Départ (étape 00)** : le Départ a aussi son cairn, avec les mêmes pierres, gravé « Étape 00 », « Grandes Platières · 2009–2021 », « Départ », « KM 0 · D+ 0 M », l'altitude, Management · Formation · Outdoor. Il n'a pas de fiche projet, mais il a sa **carte d'étape** comme les autres (`#stopCard`, `fillCard` sans `PROJECT_INFO`) : « Éducateur, Formateur, Directeur dans le secteur sportif », sans bouton « Fiche complète ». Il n'est **pas sous l'aiguille** mais à côté, pour une image nette : la pointe de l'aiguille marque seule le départ de la trace, et le cairn est décalé dans `placeBlocks` (`depOff`, aussi pour le cairn de la dernière étape, à gauche de la fin de trace ou au-delà du bout sur écran étroit) de `DEP_SIDE` = 17 unités à gauche de la trace sur écran large, ou de `DEP_BACK` = 20 unités derrière l'aiguille sur écran étroit (`cam.aspect < 0,9`, sinon il sortirait de l'image). Le wire ne le traverse donc pas. Rien n'existant avant la trace, sa pierre est orientée vers le prolongement de la trace en arrière, et sa perle se pose juste **après** lui. Vu de dessus pendant le Départ (vue alignée sur le cadran), il est lisible de face. **La trace part droit dans l'axe de l'aiguille** : sur ses `START_STRAIGHT` = 18 premières unités, les points de `P` sont posés exactement sur l'axe `hd` (celui de l'aiguille, qui indique le nord pendant la plongée), puis ils rejoignent en douceur le tracé réel jusqu'à `START_BLEND` = 50 unités. L'aiguille la recouvre donc sans qu'elle sorte par un flanc. **L'aiguille recouvre le départ de la trace** : pendant la plongée dans le verre, l'aiguille indique le nord et le départ de la trace (`P[0]`) est placé sous son **pivot** (base du triangle nord) : le triangle recouvre le début de la trace. Le centre du cadran correspond au point `C0`, reculé de `PIV = RFIN × NEEDLE_PIV / DIAL_R` dans l'axe de la trace (`hd`) ; `C0` sert au relief gravé dans le verre (`topoInfo`) et à la caméra de dessus (`rig`). Calage fin : à chaque image, `rig` décale la caméra de dessus pour que `P[0]`, à sa vraie hauteur, tombe exactement sous le pivot mesuré à l'écran (`NDL.piv`), sans jour. L'aiguille grandit autour de son pivot en s'effaçant : elle recouvre un peu plus la trace. Les galets ont dessus et dessous plats (`rockGeo`), donc le jeu reste net ; tout est placé dans `placeBlocks()`.

États (réglés dans `rig()`) : **un seul repère à lire à la fois**. Le cairn de l'étape en cours est à 100 % ; le suivant (la destination) à `CAIRN_NEXT` = 35 % ; le précédent reste à 35 % le temps de le quitter, puis s'efface. Tous les autres sont masqués (`visible = false`, ombre et perle comprises) et ne réagissent pas au survol (`pick` ignore les cairns sous 10 %). Le cairn suivant passe sous 3:1 de contraste : c'est acceptable parce que la même information (étapes, étape courante) est donnée en texte par la liste des étapes, le panneau d'étape et l'annonce `#live`. Au survol ou à l'arrêt, la pierre gravée se soulève légèrement. Pas d'anneau au sol.

## Cadrage aux arrêts

À l'arrêt sur un cairn (`rig`, poids `mw`), la caméra ne reste plus derrière l'aiguille, dans l'axe moyen de la trace (dans un virage, le cairn sortait de l'image ou se collait à la caméra). Elle se place **face à la stèle**, dans l'axe où celle-ci regarde (`faceYaw`), à distance fixe : `STOP_D` = 70 unités sur grand écran, 80 sur téléphone, `STOP_H` = 26 au-dessus de la pierre, jamais à moins de 14 unités du sol. Sur grand écran, la visée est décalée vers la droite de `STOP_SIDE` = 0,35 × le recul : la stèle passe dans le tiers gauche, à l'écart de la carte d'étape. Sur téléphone, la visée descend de `STOP_LOW` = 9 unités : la stèle remonte au-dessus de la carte, en bas. Sans carte (dernière étape, ou cartes masquées), la stèle est centrée. Entre deux arrêts, la caméra revient en douceur à la vue de vol derrière l'aiguille. Le Départ garde sa vue de dessus calée sur le cadran.

## Fiche d'étape (résumé automatique)

À l'arrêt sur un cairn (caméra posée depuis 0,5 s, `updateCard()` appelé par `updateUi`), le **panneau d'étape** `#stopCard` apparaît à droite de la 3D (en bas sur téléphone). C'est un panneau en verre sombre dans les deux thèmes :
- **Dimensions et style** : 420 px de large au plus, 80 vh de haut au plus, avec défilement interne. Fond `--exp-glass` flouté à 16 px, bord cuivre `--exp-edge`, coins de 16 px, ombre douce.
- **Accessibilité** : c'est un `<aside aria-label="Détails du projet <nom>">`.
- **Contenu, de haut en bas** :
  - méta en monospace, année · catégorie (`yearOf`, catégorie `f.cat` venue de l'admin ou de `data/projects.ts`) ;
  - titre `h2` en serif ;
  - résumé (`brief`, 260 signes) ;
  - jusqu'à 3 points clés en liste `<ul>` ;
  - toutes les technos en badges.
- **Actions** :
  - « Voir le site ↗ » : bouton principal cuivre, premier lien public qui n'est pas un dépôt de code ;
  - « Code source ↗ » : bouton secondaire transparent, lien GitHub, GitLab ou Bitbucket ;
  - un lien discret « Fiche complète → » qui ouvre la fiche détaillée ; sans site ni code publics, il devient le bouton principal (classe `solo`).
- **Texte** : `--exp-ink` #F8FAFC, interligne 1,6, au moins 7:1 (AAA) même quand le verre est posé sur la page claire.
- **Fermeture** : un ✕ discret en haut à droite (cible de 44 px, `aria-keyshortcuts="Escape"`) ou **Échap** ferme le panneau pour cette étape seulement (`cardShut`). Il revient à l'étape suivante. Si le focus était dans le panneau, il passe sur « Voir la fiche ». Échap ne le ferme pas pendant la visite guidée, ni quand une fenêtre ou un menu est ouvert : son écouteur, en phase de capture, passe avant celui de la visite.
- **Lecteurs d'écran** : la stèle étant décorative, ce qu'elle seule porte (étape, lieu, altitude, km, D+) est redonné en texte masqué (`#scSr`).

Aspect : verre dépoli léger (fond `rgba(5,8,17,.7)` la nuit / `rgba(252,247,238,.8)` le jour, `backdrop-filter: blur(16px)`) ; le texte garde ≥ 4,5:1 même au-dessus d'un trait de relief cuivre.

**Titre de section** : « Chaque projet, une étape avec sa preuve » n'est plus un grand titre centré qui passait sur la stèle, mais un sur-titre discret en haut à gauche (`#s2 .head` : monospace 12,5 px, capitales espacées), toujours le `h2` de la section.

Ce n'est **pas** une fenêtre modale : une modale à chaque arrêt bloquerait le défilement et volerait le focus (changement de contexte non demandé, RGAA 7.4 / WCAG 3.2.2). C'est un `aside` étiqueté par son titre, sans prise de focus ; l'étape est déjà annoncée par `#live`. Sur téléphone, les points clés sont masqués et le panneau ne dépasse pas 46 % de la hauteur (il défile). Hors vue statique uniquement ; mouvement réduit : simple fondu.

## Trace apaisée (lissage)

Le tracé GPS (290 points, ≈ 10 unités chacun) est lissé deux fois : `smoothPath` (fenêtre courte, ≈ 400 m) enlève le bruit du GPS, puis `calmPath` (gaussienne large, σ = `TRACE_SIGMA` = 15 points, ≈ 1,5 km) efface les lacets du sentier, en plan et en hauteur. Les extrémités restent fixes (fondu sur 4 points) : le Départ reste sous l'aiguille. Ce lissage raccourcit la trace d'environ 23 % ; elle est remise à sa longueur d'origine en plan (mise à l'échelle autour du départ), sinon les étapes se rapprochent et la caméra, 92 unités derrière l'aiguille, bute sur le cairn précédent. Le relief est reconstruit autour de la trace et la suit ; les chiffres (altitude, D+) gardent les altitudes GPS (`alt`). Résultat mesuré : −58 % de virages cumulés, mêmes pentes qu'avant (médiane 0,33).

## Étapes datées, appuyées sur le CV (historique, remplacé)

> Jusqu'au 19/10/2026, la trace avait un cairn par projet, rangé par date. Elle suit maintenant les étapes de l'admin (voir « Étapes de la trace ») ; `CV_FACTS` ne nourrit plus que les fiches de l'atelier. Section gardée pour l'historique des sources de dates.


**Ordre** : les étapes de la carte sont rangées par **date de début**, de la plus ancienne à la plus récente, puis réparties à égale distance sur la trace et renumérotées (« Étape 01 » …). La date vient du champ `startDate` de l'admin (texte libre : « Mai 2026 », « déc. 2023 », « 2023 », « 2023-12 », lu par `dateKey`). Sans date dans l'admin, elle vient de `CV_FACTS` (`assets/loop/loop.js`), tiré du CV en ligne (« CV-AdrienNeyron-DeveloppeurFrontEnd.pdf », profil de l'admin). Un projet sans aucune date se place en fin de trace, avant « À déterminer ».

**Contenu** : `CV_FACTS` donne pour chaque étape la période affichée, le rôle (repris dans le surtitre de la fiche : « Étape NN · lieu · rôle ») et les puces du CV. Ces puces passent en tête des points clés, sans répéter une puce de l'admin qui dit la même chose. La description de l'admin reste le résumé. Les chiffres du CV ne servent que si l'admin n'en a pas. Le Départ reprend la période et les deux puces UCPA / Decathlon du CV.

**Sources des dates** (octobre 2026) :

| Projet | Date | Source |
|---|---|---|
| Départ | sept. 2009 – mai 2021 | CV |
| StockPulse | 2021 – 2023 | carte d'origine (le CV le place dans le freelance, juin 2021 – oct. 2025) |
| DressMeUp | 2023 | création du dépôt public (juillet 2023) ; absent du CV. Remis en ligne en octobre 2026 (web Vercel + Expo Go SDK 57) ; fiche de repli `dressmeup` dans `data/projects.ts` |
| HelloStay | déc. 2023 – janv. 2024 | CV 2025 |
| OCTAVE (DGFiP) | déc. 2023 – oct. 2025 | CV |
| C+Paie | 2024 | premier commit du dépôt (février 2024) |
| RunFit Advisor, CoachFlow | oct. 2025 – mai 2026 | CV (« Projets personnels ») |
| L'ascension | 2026 | création du dépôt (avril 2026) |
| YepGarage (Tyredating) | mai 2026 – en cours | CV |
| Job Search Automator | sans date | à saisir dans l'admin (`startDate`) |

**Panneau** : résumé coupé à 260 signes et points à 170 signes, au mot près (`cap`). La fiche complète garde le texte entier.

## Fluidité du défilement entre les étapes

- **Caméra** : entre deux arrêts, elle glisse du cadrage de la stèle A à celui de la stèle B (`frameOf`), en arc léger (`STOP_ARC` = 18), et garde l'aiguille dans le champ à mi-trajet. Elle n'alterne plus entre une vue « derrière l'aiguille » et une vue « face à la stèle », ce qui faisait pivoter l'image jusqu'à 90° sur une courte portion du défilement.
- **Aiguille** : entre deux cairns, elle accélère puis ralentit (`param`, interpolation adoucie) au lieu de partir et s'arrêter sec.
- **Poids d'arrêt** : il monte et descend sur `STOP_RAMP`, au plus une moitié de trajet. Deux arrêts voisins ne se chevauchent plus.
- **Défilement** : il est un peu plus amorti sur la carte (6/s au lieu de 9/s), pour que la molette ne fasse plus de sauts.

**Mesure**, en défilant régulièrement sur toute la carte (navigateur de test, rendu logiciel) :

| Mesure | Avant | Après |
|---|---|---|
| Rotation de la caméra par image (99ᵉ centile) | 16° | 6,5° |
| Rotation maximale par image | 18° | 8° |
| À-coups de la visée (99ᵉ centile) | 28 | 1,1 |

## Plus de plaque de métriques

La plaque `.pl-metrics` (étape, période, intitulé) qui s'affichait sous la carte entre deux arrêts, par exemple du Départ à l'étape 01, a été supprimée : elle répétait la stèle et le panneau d'étape. Seul le bouton « Voir la fiche » reste dans `.pl-dock`. Elle était décorative (`aria-hidden`) : les lecteurs d'écran gardent la liste des étapes, le panneau et l'annonce `#live`.

## Un cran = un projet

Sur la carte des expériences, chaque geste de défilement emmène au projet suivant ou précédent, avec une transition animée de 0,6 s (`cinematicTo`, mode `out` : la carte bouge dès le cran, puis se pose en douceur). On ne s'arrête plus entre deux cairns. Pour que la réaction soit rapide :
- pendant la transition, la scène suit le défilement presque sans retard (lissage 20/s au lieu de 9/s) ;
- la caméra rejoint le cadrage en ≈ 0,1 s (lissage 9/s) ;
- le panneau d'étape s'affiche 0,12 s après l'arrêt (au lieu de 0,5 s).

Mesure, navigateur de test à 10–15 images/s : mouvement dès la première image après le cran (≈ 80 ms), projet atteint et panneau affiché en 0,73 à 1 s. Avant : transition de 1,1 s qui démarrait lentement, puis 0,5 s d'attente, soit environ 2 s avant le panneau.
- **Molette** : un cran (au moins 24 px) suffit.
- **Pavé tactile** : les petits événements d'un glissé s'additionnent jusqu'à 24 px, puis une seule transition part. Pendant la transition, et tant que la traîne d'inertie continue (un événement moins de 280 ms après le précédent), tout est absorbé : jamais deux projets pour un seul geste.
- **Doigt** : un glissé d'au moins 40 px fait passer d'un projet à l'autre ; le défilement natif est bloqué sur la carte.
- **Aux deux bouts** (avant le Départ, après la dernière étape), la page défile normalement, vers la montre ou vers la pluie et la flaque.
- **Panneau d'étape** : s'il a du contenu à faire défiler, il défile d'abord.
- **Inchangé** : clavier (flèches, Page suivante), menu « Étapes », visite guidée, fenêtres et menus ouverts, vue statique (donc mouvement réduit). Zoom avec Ctrl + molette laissé au navigateur.

Le filtre des événements de molette est une fonction pure, `utils/wheelStep.ts` (`wheelGate`), testée dans `tests/unit/wheelStep.test.ts` : crans espacés, rafale de pavé tactile de 0,7 s, inertie de 2 s, deux gestes rapprochés, crans pendant une transition, bout de carte. Son écouteur est en phase de capture et arrête la propagation, pour que l'annulation des transitions (`stopCine`) ne coupe pas la sienne.

## Un tronçon de trace à la fois

Comme les cairns, la trace ne se montre que **d'un cairn au suivant**. Le shader du câble (`FAT_F`) reçoit la fenêtre `uV0`..`uV1` (abscisse t) et ne dessine rien en dehors, avec un fondu de 6 unités (`uVF`) au-delà de chaque bout. La fenêtre est réglée dans `rig()` :
- en temps normal, du cairn où l'on est (ou que l'on vient de quitter) jusqu'au suivant ;
- à l'approche d'un cairn (12 unités), elle passe au tronçon suivant, en gardant le bout sous l'aiguille ;
- à la dernière étape, de l'avant-dernier cairn jusqu'au bout.

Elle glisse en douceur d'un tronçon à l'autre (`trWin`, lissage 3,5/s ; immédiat en mouvement réduit). Le relief, lui, reste entier.

## Câble et pulse lumineux (trace des projets, « ISO »)

La trace est un câble technique (`FAT_V` / `FAT_F`, spline lisse issue de la `CatmullRomCurve3`, traits d'épaisseur constante à l'écran), en deux passes :
- **câble inactif** sur toute la trace, 3 px, bleu ardoise mat `#1E293B` (trait plein non éclairé : la « rugosité 0,8 » n'a pas d'effet sur une ligne sans lumière). Attention : la nuit, `#1E293B` sur `#050811` donne ≈ 1,4:1, le parcours à venir est donc très discret ; c'est acceptable seulement parce que la liste des étapes, la plaque et `#live` donnent la même information. Le jour, contraste élevé ;
- **pulse actif** sur la partie parcourue (`glow`) : cyan électrique `#00F2FE` à la tête qui évolue vers le bleu glacier `#38BDF8` derrière ; couleur émissive ×2,5 (`uBoost`), cœur blanc-chaud, halo et « bloom » (trois profils gaussiens en travers du câble, 26 px) et ondes d'énergie qui courent vers la tête (`uTime`). Pas d'éclat renforcé à la tête ni d'aura dans le sol autour de la boule (retirés à la demande d'Adrien : la boule reste nette). Mélange additif la nuit ; le jour, mélange normal en `#0891B2` → `#0369A1`, sans surbrillance.
- **Bloom** : pas de post-traitement. Un `EffectComposer` + `UnrealBloomPass` demanderait d'embarquer 6 modules d'exemples r128 (comme `GLTFLoader`), un rendu supplémentaire plein écran à chaque image et ferait perdre la transparence du canevas (la carte est posée sur le ciel CSS). Le halo est donc calculé dans le shader du câble : même effet « fibre sous tension », sans coût.
- **Avancement** : `uT` (l'« uProgress » de la spec) est recalculé à chaque image depuis le défilement (`param(p)`), donc lié à 100 % au scroll, dans les deux sens. GSAP ScrollTrigger n'est pas utilisé : la boucle pilote déjà toute la scène au défilement, l'ajouter doublerait la source de vérité.
- Mouvement réduit : ondes figées (temps à 0), le pulse reste allumé. Vue statique : câble entièrement allumé.

**L'aiguille** remplace la boule (supprimée) : sur la carte, il ne reste que le **triangle nord** (braise, deux facettes, mêmes teintes de jour et de nuit que le nord de l'aiguille du cadran, arête centrale légèrement relevée), à l'échelle du sol (`RFIN / DIAL_R`) ; sa base est le pivot. Sa base et sa pointe sont toutes deux **sur** la trace (corde entre deux points de la courbe) : il la recouvre, même dans les virages, et ne dépasse jamais avant le départ. Au Départ, il recouvre le début de la trace ; ensuite sa pointe suit la tête de la progression, et à la dernière étape (t = 1) elle va exactement jusqu'au bout de la trace (pas de recul devant le cairn aux deux bouts). La lueur du câble s'arrête à la **base** du triangle (`uT` = base) : elle ne dépasse jamais sa pointe. Le câble et la lueur ne sont **jamais dessinés sous l'aiguille** : le shader écarte la portion de trace entre sa base et sa pointe (`uH0`..`uH1`), et au départ aussi le bout arrondi du câble avant la trace ; rien ne peut dépasser du triangle, même dans un virage. Elle est plus fine (18 px au lieu de 26), donc toujours plus étroite que la base du triangle. **Superposition exacte** pendant la plongée : à chaque image, la montre publie à l'écran la pointe et le pivot de son aiguille (`NDL`) ; tant que la caméra de la carte est en vue de dessus et que la trace n'a pas avancé (`t < 0,006`), et seulement tant que l'aiguille du cadran est visible (poids `NDL.w` = son fondu ; 0 quand la montre n'est plus affichée), `rig` ramène ces deux points sur le plan de la trace et y pose le triangle (position, angle et taille), puis il glisse sur la trace dès qu'elle avance. Sans passage par la montre (`NDL.ok` faux), il est directement sur la trace. Au Départ, il est dessiné devant la pierre gravée (`renderOrder` 11, sans test de profondeur, matériaux `transparent`), puis il rétrécit à 45 % en avançant. À l'arrêt sur un cairn de projet, sa pointe s'arrête 11 unités devant lui, côté caméra, et le désigne. La pierre gravée du cairn actif est dessinée au premier plan (`renderOrder` 10, sans test de profondeur) : le wire ne passe jamais sur son texte.

Supprimés : la boule (perle cuivre et ses bagues), halo émeraude, faisceau (`beam`), lueur (sprite) autour de la boule. L'ancienne carte SVG (`#mapSvg`, `pool`, `beamGlow`, `updateMap`) n'est plus appelée ; elle est conservée en attendant une décision de suppression.

## Pluie sur le dernier cairn : transition vers la flaque

Après la dernière étape (« À déterminer »), la carte ne s'éteint plus d'un coup : il se met à pleuvoir sur le cairn, puis on arrive à la flaque (« Persévérer »).

- **Progression** : `rainR = clamp((p − 0,478) / 0,062)` est passé à `PARC.update(l, dt, intro, rain)`. Bruine dès l'arrêt sur le cairn (p ≈ 0,486), averse ensuite.
- **Gouttes** : un `InstancedMesh` de 110 gouttes étirées, qui tombent dans un disque de 18 unités autour du cairn. Chaque goutte calcule son point d'impact à sa naissance (lancer de rayon sur la stèle et les pierres, sinon le sol). À l'impact, un anneau s'élargit et s'efface, orienté selon la normale de la surface.
- **Pierre mouillée** : la stèle et les pierres foncent et deviennent plus brillantes (rugosité 0,95 → 0,42). Elles reviennent à l'état sec quand on remonte.
- **Caméra** : à partir de `rainR` = 0,2, zoom avant sur la stèle (34 unités, 58 sur écran étroit), puis zoom arrière très haut au-dessus du cairn (175 unités). L'axe de vue reste celui de l'arrêt.
- **Fondu** : la carte reste visible jusqu'à 0,525 puis s'efface jusqu'à 0,555 ; la flaque apparaît de 0,53 à 0,56. Le défilement étiré (`WK_V`) va jusqu'à 0,555 : la pluie et les zooms se jouent dans la portion lente de la page.
- **Couleurs** : en mode nuit, gouttes et anneaux en eau claire (`#CFE8F2`) ; en mode jour, à l'encre de la carte (`#27465C`, rôle `--brand` du jour).
- **Mouvement réduit** : pas de gouttes ni de zoom. L'accueil passe de toute façon en vue statique.

## Textes du premier écran (rendu serveur)

Surtitre, titre et sous-texte ne passent pas par `loop.js` : `LoopHome.vue` appelle `/api/loop-content` côté serveur (`useFetch`, 2 s maximum) et remplace ces textes dans le HTML de `loop.html` avant l'envoi. Résultat : pas de clignotement entre le texte par défaut et le texte admin, et le texte reste lisible sans JavaScript (SEO, lecteurs d'écran). Champ vide, base indisponible ou délai dépassé : le texte de `loop.html` est conservé. Les valeurs sont échappées avant insertion. Après un enregistrement dans l'admin, compter jusqu'à une minute (cache CDN de l'API). Champs : Admin → Profil → « Accueil « L'ascension » » (limites : 80, 120 et 260 caractères).

## Rattachement des projets

> Ne concerne plus la trace (voir « Étapes de la trace ») : seulement les fiches de l'atelier (`PROJECT_INFO`).

Un projet admin est rattaché à un arrêt existant par mots du `slug` ou du titre (`CMS_ALIAS` dans `loop.js`) : dgfip, click2sell / c2s, hellostay, stockpulse, runfit, coachflow, job-search / automator, ascension / portfolio. Un projet qui ne correspond à aucun arrêt est **ajouté** au parcours (trois au plus), avant « L'ascension » ; les arrêts sont alors répartis à égale distance le long du tracé.

## Limites connues

- Sans JavaScript, ou avant la première interaction, on voit les textes du balisage (volontaire : SEO, lecteurs d'écran).
- Restent statiques (hors du premier écran) : les libellés des boutons de la visite guidée, la fiche du calculateur d'allure et de l'analyseur GPX (voir « Outils : même application ou non »), les quatre compétences de la fiche « Profil », le texte du bivouac.
- Les titres longs sont raccourcis pour les blocs 3D (texte avant « — »), la fiche garde le titre complet.

## Accessibilité

Aucun nouveau composant : les contenus injectés réutilisent les éléments existants (fiche `dialog`, listes, boutons), donc le comportement clavier, les libellés et le contraste sont inchangés. Les textes sont insérés en texte brut ou échappés.

## Outils : même application ou non

- **Calculateur d'allure** : déjà une page de cette application (`/outils/allure-denivele`), petit, sans données serveur, partage le design et l'accessibilité du site. Il reste ici.
- **Analyseur GPX** : à venir. Tant qu'il est léger (analyse côté navigateur), une page `/outils/…` convient. S'il demande un traitement lourd, des comptes ou son propre cycle de déploiement, il devient une application distincte, **intégrée par un lien**.
- Règle : l'accueil ne contient que la carte (nom, accroche, statut, lien). Pour une application externe, créer une entrée dans « Projets » (titre, accroche, `link`, `status`) comme RunFit, CoachFlow ou Job Search Automator : la carte suit l'admin sans toucher au code. Les deux cartes d'outils codées en dur dans `loop.js` pourront alors être remplacées par ce mécanisme.

## Cairn, card et liste : où s'affiche chaque information

Toute information visible à l'écran est stockée dans la collection `Stage` et modifiable dans /admin › Étapes. Le formulaire sépare « Sur le cairn » (stèle gravée, 3D décorative) et « Dans la card » (panneau), avec un aperçu texte de chacun et un tableau récapitulatif (`STAGE_DISPLAY_MAP` dans `utils/stages.ts`). La « liste » est la version HTML de l'accueil (vue statique, mouvement réduit, lecteurs d'écran).

| Information | Champ | Cairn | Card | Liste |
|---|---|---|---|---|
| Libellé (Étape 01…) | calculé de l'emplacement | oui | oui | oui |
| Titre de la card, période de la card | `title`, `period` | non (repris si les champs du cairn sont vides) | oui | oui |
| Titre du cairn, période du cairn | `steleTitle`, `stelePeriod` (vides = ceux de la card) | oui | non (redits aux lecteurs d'écran s'ils diffèrent) | non |
| Lieu | `place` | oui | lu aux lecteurs d'écran | oui |
| Kilomètre, D+ | `km`, `gain` (vide = calcul) | oui | lu aux lecteurs d'écran | oui |
| Altitude | `altitude` (vide = relevée sur le tracé) | oui | lue aux lecteurs d'écran | oui |
| Ligne du bas | `steleTags` (4 max ; vide = chiffre clé, sinon noms des fiches) | oui | non | non |
| Résumé | `summary` | non | oui | oui |
| Chiffre + libellé | `figure`, `figureLabel` | non | oui | oui |
| Images d'aperçu | `images` | non | oui | non |
| Fiches liées | `projects` | non | oui | oui |
| Texte du lien principal | `ctaLabel` (vide = « Fiche <projet> » ou « Écrire la suite ensemble ») | non | oui | oui |

Sémantique : `km`/`gain`/`altitude` à `null` = valeur calculée ; `images` absent = valeurs par défaut de `data/stages.ts`, `[]` = aucune image. « Importer les étapes par défaut » ajoute les images par défaut aux étapes existantes qui n'ont pas encore ce champ. Le compteur km/D+ continu de la carte (`#mapTot`) reste calculé. Cache de `/api/loop-content` : 60 s.

## Envoi d'images depuis l'admin (WebP)

Tout champ « Envoyer une image » (`components/admin/FileUpload.vue`) convertit l'image en **WebP** dans le navigateur avant l'envoi (`utils/imageWebp.ts` : grand côté ≤ 1600 px, qualité 0,82, jamais agrandie, nom `photo-ete.webp`). Le fichier est envoyé à `POST /api/admin/upload` (Vercel Blob) ; **l'URL obtenue est enregistrée en base Mongo** dans le champ concerné (image d'étape, capture de projet, couverture du Carnet, photo de profil). La conversion avant l'envoi évite aussi la limite de 4,5 Mo des fonctions Vercel (une photo d'appareil dépassait cette taille et l'envoi échouait). PDF (CV), SVG et GIF animés ne sont pas convertis. Si le navigateur ne sait pas encoder en WebP, l'original est envoyé. Retour visuel : message « Image envoyée en WebP : X → Y » (`role="status"`) ou erreur (`role="alert"`). Non couvert : conversion des images déjà en base (à renvoyer depuis l'admin).

### Image remplacée = ancienne image supprimée

Quand une image est remplacée par un nouvel envoi (ou retirée d'une étape avec « Supprimer »), l'ancien fichier est supprimé du Blob store **à l'enregistrement du formulaire**, pas avant : si on quitte sans enregistrer, la base pointe toujours vers l'ancienne image et rien n'est effacé (la file d'attente est vidée à chaque changement de page). Le nouvel aperçu s'affiche tout de suite à côté du champ (80 px, « Aperçu indisponible » si le fichier ne charge pas) et un message le rappelle : « L'ancienne image sera supprimée à l'enregistrement. » Seules les URLs `*.public.blob.vercel-storage.com` sont supprimables : les images du dépôt (`/recentprojects/…`) ou d'un autre site ne sont jamais touchées, ni une URL encore présente dans ce qui vient d'être enregistré. Limite connue : une image envoyée puis abandonnée sans enregistrer (formulaire fermé) reste dans le Blob store ; une image supprimée d'un projet ou d'un article entier (bouton « supprimer » des listes) n'est pas encore effacée du stockage.

### Aperçu des images d'étape dans l'admin

Dans le formulaire d'une étape, l'image envoyée apparaît tout de suite à deux endroits : en miniature dans sa ligne (« Image 1 »), et dans l'aperçu « Aperçu du texte de la card » (vignettes 16:10 avec leur titre, comme sous le résumé dans la card). Sans image d'étape, l'aperçu le dit : la card n'affiche alors que les images des projets liés.

### Mise en page du résumé (card et liste)

Le résumé d'une étape garde sa mise en page : une **ligne vide** sépare deux paragraphes, un **retour à la ligne** simple devient un saut de ligne (`summaryHtml` dans `utils/stages.ts`, utilisé par la card de `loop.js` et par la liste HTML `#pList`). Le texte reste échappé : aucun HTML saisi dans l'admin n'est interprété. Dans la card, les paragraphes sont séparés de 0,6 em (`.sc-l .par`, `loop.source.css` → `loop.css`). L'aperçu du formulaire respecte les mêmes sauts de ligne. Avant le 28/10/2026, les retours à la ligne étaient écrasés en un seul bloc.

### Défilement de la card ≠ défilement de la trace

Quand la card déborde (résumé long, beaucoup d'images) et que le curseur est dessus, la molette (ou le doigt) ne sert qu'à la faire défiler : en haut ou en bas de la card, le geste est absorbé et ne change **ni d'étape ni la position de la page** (`inScroller` dans `assets/loop/loop.js`, plus `overscroll-behavior: contain`). Pour passer à l'étape suivante, la molette se fait hors de la card (ou au clavier / menu « Étapes », inchangés). Une card qui ne déborde pas n'est pas concernée : un cran dessus change d'étape comme ailleurs. Avant le 28/10/2026, arrivé au bout de la card, le cran suivant (ou l'inertie) déplaçait la trace.

### Images de la card : sous le titre, avant le résumé

Dans le panneau d'étape, l'ordre est : meta (libellé · période), titre, **images d'aperçu** (`#scI`), résumé, chiffre clé, technologies, liens. Les images sont donc sous le titre et avant le texte descriptif ; le bouton ✕ (en haut à droite) ne passe plus sur une photo. Aucune image : le résumé suit directement le titre. Images décoratives (`alt=""`) : l'ordre dans le HTML suit l'ordre visuel.

### Inscription des technos : gravure fixe
La ligne des technos (`steleTags`) est gravée comme le reste de la stèle (encre sombre, arête claire), sans animation. Trois essais d'effet lumineux (guirlande bleu ciel, énergie qui sort de la pierre, lave bleu électrique/turquoise) ont été retirés le 28/10 : lisibilité insuffisante et rendu jugé non convaincant (le dernier laissait en plus un trait au-dessus du texte). Pour réessayer : redessiner la seule bande du texte depuis une copie du canvas, sur la stèle de l'étape en cours uniquement, avec une bande qui couvre tout le halo (sinon il s'accumule en trait), et rester fixe sous `prefers-reduced-motion`.

### Écran « Persévérer » : ondes d'eau translucides, sans consigne, carte au focus
Les deux cercles au sol (`inv` dans `loop.js`, un par chaussure) invitent au clic par **deux ondes d'eau translucides** (bord doux, texture en anneau dégradé, couleur eau : bleu-blanc pâle la nuit en fusion additive, bleu-vert sombre le jour en fusion normale — plus aucun halo orangé) qui partent du cercle et s'élargissent sur la flaque (≈ 3 s par cycle, fondu), sur un **voile d'eau** à peine plus clair. Le cercle de sélection reste en braise. Tout s'éteint pendant une interaction (`busy`). Survol ou focus de la zone : les ondes se renforcent (`fx.hv`). `prefers-reduced-motion` : une onde figée, pas de mouvement.

La phrase « Posez le pied dans l'eau : à gauche, le profil ; à droite, le carnet de trail. » n'est plus visible : elle reste dans le DOM en `sr-only`, avec « utilisez les deux boutons de la flaque, au clavier comme à la souris ». Toute la moitié gauche / droite de la flaque est cliquable (`#sideL`, `#sideR`) : cliquer « dans le halo » fonctionne sans viser. **Au focus clavier (ou au survol), la carte de la zone (`.pcard.lit`, « Le Randonneur » / « Le Carnet ») apparaît à sa place** : c'est le libellé visible de l'action, en plus du `aria-label` du bouton et du contour de focus `--acc`. (Un libellé `::after` ajouté en doublon a été retiré.)

### Persévérer : la carte avec son bouton d'accès (focus et survol)
Chaque zone de la flaque (`#sideL`, `#sideR`) affiche sa carte (« Le Randonneur » / « Le Carnet ») au survol ou au focus, **avec un vrai bouton d'accès** (`.route` : « Ouvrir le profil → » / « Ouvrir le carnet → », 44 px de haut, contour `--acc`, focus visible, texte lecteur d'écran « : Le Randonneur »). Même action que la zone (`stomp`).
- La carte reste affichée tant que la **zone ou la carte** est survolée ou a le focus (`lit`, délai de grâce de 700 ms au départ de la souris), pour pouvoir passer de la zone au bouton : au clavier, `Tab` depuis la zone atterrit sur le bouton de la carte. `.pwrap` ne capte aucun événement ; `.pcard.lit` redevient cliquable (`pointer-events:auto`) — c'était la raison pour laquelle la carte n'était pas atteignable à la souris.
- Écran tactile (sans survol) : les deux cartes restent visibles avec leur bouton.
- Vérifié en local (Chromium, build de production) : focus zone → carte visible ; `Tab` → focus sur le bouton, carte toujours visible ; souris sur la carte → carte visible et bouton cliquable. Non vérifié : l'ouverture de la fiche après le clic (l'animation de « pas » ne se termine pas dans le Chromium sans GPU de ce test, la zone seule se comporte de même).


### Sol et flaque de Persévérer : relief, sable mouillé, anneaux organiques (28/10)
Le sol de la scène Persévérer (`GFS` / `GVS` dans `assets/loop/loop.js`) n'est plus un plan plat avec un ovale peint :
- **Relief** : plan subdivisé (200² segments, 128² / 64² selon `QC.tier`) déplacé dans le vertex shader d'après une texture de hauteur tuilable 256² (`sandMaps()`, bruit de valeur périodique, déterministe : R = hauteur, B = grain). L'eau reste à y = 0 ; le sable monte en berge puis en dunes douces (`uAmp` = .26). Les normales sont recalculées dans le fragment shader (relief large + grain fin qui s'efface avec la distance).
- **Sable mouillé** : le rivage (`shoreD`) n'est plus une ellipse parfaite, son contour est irrégulier (même relief). Autour de l'eau, un masque d'humidité assombrit le sable et pilote une **rugosité** (sec = mat, mouillé = lisse, grain qui casse le reflet) : reflet du soleil et du ciel uniquement sur le sable mouillé. Le matériau reste un `ShaderMaterial` (eau, ondes et lampes sur mesure) : la texture de hauteur et le masque de rugosité y sont lus à la main au lieu des emplacements `displacementMap` / `roughnessMap` de `MeshStandardMaterial`.
- **Plus de cercle orange** : l'anneau `RingGeometry` orange est masqué (`material.visible = false`, il ne sert plus que de support). L'invitation est faite de vraies ondes dans le shader d'eau (`ripple()`, toutes les ~3 s au repos, ~1 s au survol / focus) et de deux ondes translucides au contour irrégulier (lobes 3 / 5 / 8, `wob()`).
- **Focus clavier** : l'ovale orange du bouton (`.pside:focus-visible`) est retiré quand la 3D est prête (classe `ring3d`) ; le cercle principal est un anneau irrégulier à trait net, **orange de la charte** (`--acc` : `#B23F27` de jour, `#E26D3B` de nuit), dessiné dans la scène : toujours visible au repos (opacité .78, 1,3× la taille de l'ancien cercle) pour montrer la zone à cliquer, plein au survol / focus (≥ 3:1 sur l'eau et le sable). Sans 3D, le contour d'origine reste.
- Mouvement réduit : plus d'onde ni de respiration, anneau de focus fixe.
**Vérifié en local** (Chromium, rendu logiciel) : rendu jour et nuit, focus clavier, 209 tests. **Non vérifié** : Lighthouse, contraste mesuré sur pixels réels, perf sur mobile réel (DPR et segments réduits par `QC.tier`), WebGL1 sans texture en vertex (rare).


### Textes fantômes entre deux scènes (28/10)
Quand le défilement s'arrêtait dans un fondu (ex. fin de la carte / début de la flaque), le texte de la scène voisine restait à 3-10 % d'opacité : filigrane de la carte (« Chaque projet, une étape avec sa preuve », « Km 180 · D+ 10 200 m », panneau « Cairn final ») à contraste ≈ 1,1:1, du bruit visuel qui échoue au RGAA 3.2 / WCAG 1.4.3. Correction : `crisp()` dans `assets/loop/loop.js` (juste avant `setVisible`) — la montée du fondu est plus raide (puissance 2, rien avant 15 %) et une scène sous 5 % d'opacité est retirée (`visibility: hidden`). Appliqué aux quatre scènes (`S[0]`..`S[3]`). Les barres de progression (`--hudk`, `railTone`) gardent le fondu linéaire.
**Vérifié en local** (Chromium, rendu logiciel) : en balayant le défilement dans le fondu carte → flaque, la carte passe de 17 % à 0 sans traîne ; 209 tests. **Non vérifié** : les trois autres fondus (accueil → carte, flaque → bivouac) par balayage, Lighthouse. **Limite connue** : s'arrêter pile au milieu d'un fondu montre toujours deux scènes superposées à opacité moyenne ; un calage du défilement sur la scène la plus proche règlerait ce cas (à décider).
**28/10, cercle orange rétabli** : après le retrait du cercle orange *rigide* (ellipse parfaite, contour DOM), le cercle principal revient en orange charte mais avec le contour irrégulier de l'anneau d'eau (`wob`), plus large et plus épais ; les ondes d'eau translucides restent bleues. Vérifié en local (jour et nuit). Non vérifié : contraste mesuré sur pixels réels.
### Chaussure : contre-jour doré et matériaux plus brillants (28/10)
La chaussure paraissait sombre et plate sur le sable clair. `init()` de la flaque (`assets/loop/loop.js`) ajoute une `DirectionalLight` dorée (`0xFFC27A`, `rimL`) en haut à droite, légèrement derrière, qui dessine un liseré sur l'empeigne, le talon et la semelle ; de jour (`dayK`), l'hémisphère, la clé et le contre-jour montent (+.5 / +.4 / +.8) pour compenser le fond lumineux. `fitModel` : matériaux du modèle GLB un peu plus brillants (rugosité × .85 plafonnée à .78, métal ≥ .1, `envMapIntensity` .9). Seul le modèle GLB est retouché ; la chaussure procédurale de secours profite des lumières seulement.
**Vérifié en local** (Chromium, rendu logiciel, modèle GLB, jour) : liseré doré et détails de semelle / texture visibles. **Non vérifié** : nuit après réglage, chaussure procédurale de jour (peut paraître claire), Lighthouse, GPU réel.


### Flaque : caustiques, déformation au curseur, micro-indicateurs orange (28/10)
Le grand ovale (contour DOM du bouton, puis anneau orange large) donnait l'impression d'un tracé vectoriel posé sur la 3D. Il n'y en a plus :
- **Shader d'eau** (`GFS`) : caustiques animées (`caust()`, réseau de lignes claires qui suit les ondes) et **déformation au curseur** : `SHOE.pointer(cx, cy, on)` envoie la position du curseur sur le plan d'eau (`uPtr`, lissée), le shader y ajoute une onde circulaire qui s'éteint avec la distance (normales et reflets du ciel déformés). Souris uniquement ; coupée sous `prefers-reduced-motion`.
- **Orange = micro-indicateurs** (`--acc` : `#B23F27` de jour, `#E26D3B` de nuit) : `foc`, petit anneau irrégulier fixe au focus clavier (indicateur de focus, ≥ 3:1) ; `pul`, petite onde qui s'élargit et s'efface au survol / focus. Rien d'orange au repos ; l'invitation reste celle des ondes d'eau translucides et des caustiques.
- Le halo cuivré en ovale autour de la flaque (nuit) est remplacé par un léger éclaircissement bleuté au centre de l'eau.
**Vérifié en local** (Chromium, rendu logiciel) : repos et survol, jour et nuit ; 209 tests. **Non vérifié** : coût GPU des caustiques (3 itérations par pixel d'eau) sur mobile réel, Lighthouse, contraste mesuré sur pixels réels, comportement au toucher (pas de déformation au curseur sans souris).

## Gouttes en suspension près des zones (Persévérer, 28/10)
Plus aucun cercle orange sur l'eau : `pul` (onde pulsante) et les ondes `rips` sont supprimés. Seul subsiste, au **focus clavier uniquement**, un petit anneau irrégulier **d'encre** (pas orange : `#12222B` de jour, `#F2EEE6` de nuit) pour WCAG 2.4.7 (≥ 3:1). Au survol souris, ce sont des gouttelettes qui marquent la zone.
- `InstancedMesh` de sphères (`dropInit` / `stepDrops` dans `SHOE`, `ND` = 56 / 40 / 24 selon `QC.tier`, une matrice par goutte, un seul draw call).
- Temps ralenti par la distance au centre de la zone : `ts = .04 + .96 · easeOutExpo(d / ZR)` (`ZR` = 1,7) → décélération exponentielle, goutte quasi suspendue au centre.
- Curseur proche (`ptrV`) : élévation très lente (0,2 u/s) et dérive organique en sinus ; sans curseur, les gouttes finissent par tomber et font une onde dans l'eau.
- `prefers-reduced-motion` : `count = 0`, aucune goutte. Gouttes décoratives (canvas `aria-hidden`).

Correctif (28/10, soir) : le ralentissement ne se voyait pas, car les gouttes tombaient vite sur presque tout leur trajet et ne ralentissaient que dans un rayon de 1,7. Maintenant `ZR` = 2,6, les gouttes naissent sur un anneau autour de la zone, **glissent horizontalement vers le centre** (vitesse × `ts`) et s'y figent ; gravité réduite, gouttes plus grosses (0,04–0,085), durée de vie 16 s.

Gouttes plus fines (28/10) : comme la pluie du dernier cairn, `MeshBasicMaterial` et sphère 6×4 étirée en trait (rayon 0,011–0,022, étirement `1,6 + ts × 5,5` : trait en chute libre, petite goutte quasi ronde quand elle se fige).

Slow-motion piloté par la souris (28/10, soir) : le temps des gouttes dépend maintenant de la position du curseur, où qu'il soit sur la scène (`SHOE.cursor`, écouteur `pointermove` global, souris seulement, coupé sous `prefers-reduced-motion`). Pluie ambiante sur toute la flaque (un tiers des gouttes) + gouttes de zone. Temps local = `min(bulle autour du curseur, zone cible)`, courbe `1 − exp(−4,5·x²)` (l'easeOutExpo pur saturait à 1 dès 30 % du rayon : l'effet était invisible). Bulle de 3,4 u ; la zone ralentit déjà à moitié au repos et jusqu'au quasi-arrêt quand le curseur en est proche. Mesure (Chromium, rendu logiciel) : temps moyen de la pluie ambiante 1,00 souris loin → 0,78 (minimum 0,34) souris sur la zone. Au clavier ou au tactile, la pluie garde son rythme.

Pluie dense et rapide, ralentie par la souris (28/10, 21:30) : toutes les gouttes sont désormais de la pluie ambiante (`ND` = 130 / 90 / 50 selon `QC.tier`) qui tombe à vitesse constante (11–14 u/s, comme `RAIN` du dernier cairn) sur toute la flaque et un peu autour. Plus de gouttes « de zone » : seule la souris pilote le temps (bulle de 4,2 u autour du curseur, courbe `1 − exp(−4,5·x²)`, plancher 0,025), les gouttes proches du curseur se figent en petites gouttes rondes, montent lentement et dérivent. Trait étiré `1,5 + ts × 9`. Une goutte qui touche l'eau (dans l'ellipse) fait une onde dans 30 % des cas. Sans souris (clavier, tactile, mouvement réduit) : débit plein, ou rien sous `prefers-reduced-motion`.

Ralentissement global près des zones (28/10, 22:00) : en plus de la bulle autour du curseur, toute la pluie ralentit d'autant plus que le curseur approche d'une zone cible (`G = 1 − 0,78 · exp(−d² / (2 · 2,4²))`, `d` = distance au centre de la zone la plus proche) : plein débit loin des zones, ~22 % du débit au centre d'une zone.

Ralentissement étendu à toutes les gouttes (28/10, 22:10) : bulle autour du curseur portée à 9 u (toute la flaque), ralentissement global de 20 % dès que le curseur est sur la scène, et ralentissement lié aux zones élargi (σ = 4,5 u) : environ 16 % du débit quand le curseur est sur une zone, quelle que soit la position de la goutte.

Ralentissement progressif et impacts dans la flaque (28/10, 22:15) : courbe plus douce `1 − exp(−2,2·x²)` sur un rayon de 14 u autour du curseur (au lieu de 4,5 sur 9) ; ralentissement lié aux zones sur σ = 7 u, global de 12 % dès que le curseur est sur la scène. Chaque goutte qui touche l'eau (ellipse de la flaque) crée un **anneau d'impact** (`InstancedMesh` d'anneaux plats, `ShaderMaterial` avec `aLife` par instance, 44 / 32 / 20 anneaux, 0,65 s, rayon 0,05 → 0,39) et, 4 fois sur 10, une onde dans le shader d'eau. Coupé sous `prefers-reduced-motion`.

Pluie et cartes pilotées par le défilement (28/10, 23:10) : dans Persévérer, la progression locale `l` (0 → 1, `drawPuddle`) ralentit la pluie : `SHOE.calm(sm(.3,.92,l))`, facteur `(1 − .9·calm)` appliqué à toutes les gouttes (presque figées en fin de scène). Dès `l > .8`, les deux cartes (Le Randonneur / Le Carnet) reçoivent la classe `.peek` et s'affichent d'elles-mêmes, sans survol, juste avant le passage au contact (`.pcard.on.peek:not(.lit)`, `pointer-events:auto`, bouton d'accès cliquable et atteignable au clavier) ; elles se masquent si on remonte. Vérifié en défilant (Chromium) : cartes visibles à partir de ~0,84 de la hauteur de page, pluie réduite à de petites gouttes quasi figées.

Sol du bivouac = sable de Persévérer (28/10, 23:20) : le gravier sombre (`gravelTex`) est remplacé par `sandTex()` (`CAMP`) : mêmes teintes que le sable de la flaque (base `#BDB09C`, ondulations douces, grain fin, petits cailloux), relief par normal map (`gravelMaps`, `normalScale` 0,7), matériau mat (`roughness` .92, sans roughnessMap). Teinte pilotée par `dayC` : nuit `0x4A5466` (boue bleutée sombre, comme le sol de nuit de Persévérer, éclairée par le feu), jour `0xE8E8E8` (sable clair). Le plan reste plat (pas de déplacement de sommets : les pierres du foyer et les bûches posent à y = 0). Vérifié en capture jour et nuit (Chromium) ; non vérifié : contraste du formulaire sur le nouveau sol (le formulaire a son propre fond `--card`, inchangé).

Sac de trail du bivouac plus abouti (28/10, 23:30) : `buildPack` (`CAMP`) — gris-bleu plus clair (coque `#3B4656`, bretelles `#465163`, filet `#1B2028`) pour se détacher du sable, dos légèrement galbé, liserés orange sur les bretelles, poignée de portage, poche basse zippée (fermeture + tirette), deux bâtons de trail repliés en carquois dans le dos (tube alu, grip orange, pointe) tenus par deux sangles élastiques, boucles noires sur les sangles de poitrine. Le sac est avancé (`x` −1,62, `z` −0,52) et agrandi de 15 % : il n'est plus coupé par le bord gauche de l'écran. Décoratif (3D `aria-hidden`). Vérifié en capture jour et nuit.

## Sac de trail façon gilet S/LAB Sense (28/10/2026)
`buildPack` (`assets/loop/loop.js`) reprend l'allure d'un gilet d'hydratation Salomon S/LAB Sense 6 : noir/anthracite sobre (`#262B33` / `#2F353F`, filet `#1D2229`), corps plus fin et enveloppant, **ailes latérales en filet** extensible tournées vers l'avant, cordon élastique noir en zigzag dans le dos avec petits arrêts de cordon orange, élastique orange qui retient le col de chaque flasque, poche zippée basse plus étroite. Flasques 500 mL, sangles de poitrine, bâtons en carquois conservés. Seul l'orange de la charte reste en accent. Vérifié : rendu jour et nuit (captures, Chromium logiciel), 209 tests. Non vérifié : rendu sur GPU réel, écrans étroits.

## Sac de trail retiré du bivouac (29/10/2026)
Le sac (puis le gilet type S/LAB Sense) était trop complexe pour paraître réaliste en primitives three.js : `buildPack` et son appel dans `CAMP.init` sont supprimés. Les sections précédentes sur le sac (28/10) sont historiques. `fabricTex` et `roundBox` restent (montre, tissu). Vérifié : syntaxe, 209 tests. Non vérifié : capture après retrait.

## Boutons de la montre du bivouac collés au boîtier (29/10/2026)
Dans `buildWatchGps` (`assets/loop/loop.js`), les quatre poussoirs étaient posés en x = ±0,54 : sur un boîtier rond (rayon 0,52) ceux qui sont en z = ±0,3 flottaient à ~0,08 du flanc. Ils sont maintenant placés sur le cercle du boîtier (angles ±35° de chaque côté, rayon 0,52), orientés vers l'extérieur, moitié rentrée dans le boîtier, arêtes arrondies (`roundBox`). Vérifié : capture jour et nuit (zoom sur la montre), 209 tests. Non vérifié : autres angles de caméra.

## Bracelet de la montre du bivouac finalisé (29/10/2026)
`buildWatchGps` : les deux brins n'étaient que des pavés coupés net. Ils sont maintenant extrudés depuis une forme (`ExtrudeGeometry`) et rentrent sous le boîtier, tenus par une barrette et deux cornes en acier/alu. Brin à trous : bout arrondi et rétréci, cinq trous, coutures fines sur les bords, passant orange. Brin à boucle : cadre en acier (deux montants, traverse, barre de charnière) et ardillon posé sur le brin. Vérifié : capture jour (zoom), 209 tests. Non vérifié : nuit, autres angles, la boucle (cachée derrière un rocher sur la capture).

## Proportions de la montre du bivouac (29/10/2026)
Mesures faites par rapport à une montre de trail réelle (~46 mm) : boîtier épaissi de 0,16 à 0,22 (21 % du diamètre au lieu de 15 %), bracelet élargi de 0,46 à 0,50 (≈ 48 % du diamètre), brins **inégaux** : brin à trous ≈ 1,9 diamètre au-delà du boîtier (`LL`), brin à boucle ≈ 1,2 (`LS`). Barrettes, cornes, boucle, passant et poussoirs recalés (poussoirs plus hauts sur le flanc). Montre tournée (`rotation.y` −1,0) et décalée (x −0,3, z 1,3) pour que le brin long reste dans le cadre à gauche, sans toucher la gamelle ni passer sous le pied de page. Vérifié : captures jour et nuit à 1440×900, 209 tests. Non vérifié : écrans étroits / mobile, autres hauteurs de fenêtre.

## Montre dégagée des pierres (29/10/2026)
Le brin court passait sous une pierre du cercle du foyer (les pierres vont jusqu'à ~1,2 du feu). Montre rapprochée de la caméra et tournée (`rotation.y` −1,15, position x −0,3, z 1,6) : le brin à boucle finit entre le cercle de pierres et la gamelle, le brin à trous reste dans le cadre. Brin long ramené à 1,65 diamètre (`LL`) pour ne pas sortir de l'écran à gauche. Vérifié : capture jour à 1440×900 (aucune pierre sur le bracelet), 209 tests. Non vérifié : nuit après ce réglage, écrans étroits.

## Courbes de niveau qui ne s'entremêlent plus (29/10/2026)
Trois fonds dessinaient chaque courbe comme une ellipse déformée avec une phase qui change d'un niveau à l'autre : elles se croisaient (en-tête de `/projects` via `TrailContourBackground`, ciel du bivouac `topoBg`, sprite de Persévérer). Elles sont maintenant de **vraies isovaleurs d'un même champ d'altitude** (marching squares), donc emboîtées par construction : `contourPaths` dans `utils/trail.ts` (SVG, déterministe, testé : boîtes englobantes strictement emboîtées) et `isoLines` dans `assets/loop/loop.js` (canvas). Le fond vivant `#topo` (`buildTopoBg`) utilisait déjà cette méthode. Vérifié : captures de `/projects` (jour) et du ciel du bivouac (nuit), 210 tests. Non vérifié : mobile, autres pages utilisant `TrailContourBackground` (`/projects/[id]`), sprite de Persévérer en capture.

## Frise des étapes de la carte : points lisibles (03/11/2026)
Les points de la frise (`.pl-stages .dot`, à droite de la scène « L'ascension ») étaient trop discrets (7 px, contour orange à 65 % d'opacité, quasi invisibles sur le fond clair du jour, WCAG 1.4.11). Désormais : point de 11 px, contour orange clair `#FF8A57` plein, centre sombre, anneau sombre de 3 px qui isole le point du fond (jour comme nuit) ; points passés pleins ; point courant 13 px, contour blanc et halo ; survol / focus = point blanc, focus clavier = anneau blanc de 3 px. Les libellés (`.stip`) restent affichés au survol et au focus. Règles ajoutées en fin de `loop.source.css`.

## Formulaire projet : textes plus parlants (03/11/2026)
`components/admin/ProjectForm.vue` : les libellés gardent leur nom explicite (« Défi », « Solution »…) et y ajoutent la section de la fiche qu'ils alimentent (« Défi · les passages délicats », « Résultat · l'arrivée »…), avec une courte aide entre parenthèses et des exemples en placeholder. Les libellés Titre, Slug, Tagline, Rôle, Description, Défi, Solution et Résultat sont maintenant associés à leur champ (`for` / `id` : RGAA 11.1). Les autres libellés du formulaire restent à relier.


## Frise des étapes : infobulle lisible (04/11/2026)
Au survol ou au focus clavier d'un point de la frise (`.pl-stages`, à droite de la scène « L'ascension »), une infobulle `.stip` affiche « Étape 03 · Préparer la voie ». Problèmes corrigés : fond transparent, donc le libellé s'écrivait sur le texte de la fiche d'étape ouverte (la frise est en `z-index: 14`, la fiche `.stop-card` en `6`) ; texte forcé en blanc `#FFFFFF`, invisible en thème clair. Désormais : pastille **opaque** (`background: var(--bg)`), contour 1 px `var(--acc-text)`, texte `var(--fg)`, numéro `var(--acc-text)`, ombre portée. Les couleurs suivent les jetons du thème, donc contrastes AA en jour comme en nuit (WCAG 1.4.3 et 1.4.11). Le style est à la fin de `loop.source.css` ; `loop.css` est régénéré par `node scripts/scope-loop-css.cjs assets/loop/loop.source.css assets/loop/loop.css` (un test vérifie qu'ils restent synchronisés).

## Étape 3 : le cairn, seul point focal (18/11/2026)

Revue d'Adri : le cairn était petit, crème sur crème, avec peu d'ombre et une gravure floue (« Moodle · Google Workspace · Suite Office » illisible) ; les courbes de niveau, orange vif à pleine opacité, criaient plus fort que lui et traversaient le surtitre et le menu.

**Cairn** (`loop.js`)
- **Plus grand** : à l'arrêt, la caméra est 1,2 × plus proche, au même angle (`STOP_ZOOM`, `STOP_D`, `STOP_H`) ; avec la perspective, la stèle paraît ≈ 1,5 × plus grande (mesuré à 1440 px : ≈ 570 px de large au lieu de ≈ 350). Essayé à 1,5 × de caméra : elle sortait de l'écran. Rien n'est déplacé dans la scène (pas de collision avec la trace ni avec le Départ).
- **Gravure plus nette** : canvas de la pierre gravée à 2,5 × la mise en page 512 × 384 sur un appareil complet (2 × allégé, 1,5 × économe, `QC.tier`), filtrage anisotrope au maximum de la carte graphique (16 au plus).
- **Relief et lumière rasante** : la gravure sert aussi de `bumpMap` (l'encre est en creux, `bumpScale` .22 : plus haut, le grain de la pierre faisait « crépi ») ; une lumière directionnelle rasante (`rake`, ≈ 14°, de la gauche de la stèle affichée, 1,2 le jour / .85 la nuit) suit l'étape dans `rig`.
- **Ombre portée** plus dense (.85 au lieu de .55) et plus large (42 × 34), décalée de 6 unités à l'opposé de la lumière.

**Courbes de niveau** (shader du sol, `parcTheme`, et verre du cadran `makeTopoTex` pour que la plongée reste continue)
- **Ton sur ton** : jour brun-gris du papier (`cLo` .50/.43/.36 → `cHi` .42/.36/.30), nuit bleu ardoise (`.30/.37/.48` → `.40/.48/.60`) ; plus d'orange vif. Le relief de l'étape affichée se réchauffe à peine (`cF` à 50 %, ×1,35 au lieu de ×2,4).
- **Opacité** 30 % (maîtresse 40 %) au lieu de 55 / 85 % ; **plus fines** (≈ 0,75 px) ; **courbe maîtresse** plus épaisse (≈ 1,8 px) toutes les cinq ; la maîtresse garde la même teinte le jour (elle se distingue par l'épaisseur, `uMk`). Quadrillage 7 % au lieu de 13 %.
- **Estompées sous le texte** : masque calculé à l'écran à chaque image (`textMask`) : rectangle des lignes réelles du surtitre, du titre et des km de la scène (`#s2 .head`, étendue des lignes de texte, + 10 px), et bande du menu (`header.top`) ; les courbes y tombent à 10 % avec un fondu de 48 px.

Vérifié (Chrome, captures) : 1440 jour et nuit, 390 jour. Non vérifié : vrai téléphone, GPU modeste (coût du canvas 2,5 ×), Lighthouse.

## Étape 3 : même écriture que les étapes 1 et 2, titre modifiable (18/11/2026)

À la demande d'Adri, le titre de la carte des étapes (`#s2 .head`, en haut à gauche) n'est plus un sur-titre en petites capitales mono : il reprend l'écriture des étapes 1 et 2 (surtitre en JetBrains Mono 13 px, titre en « Cordée Serif » italique, 44 px sur grand écran, 26 px sur téléphone, 40 px en vue statique — mesuré identique à « S'équiper »), avec le même halo de fond derrière le texte. La ligne « Km … · D+ … m » reste en dessous.

- **Texte** : le titre devient « Un parcours, des projets » (au lieu de « Chaque projet, une étape avec sa preuve ») ; surtitre « L'ascension · Les projets ».
- **Modifiable dans /admin › Profil**, rubrique « Étape « L'ascension » (carte des étapes) » : Surtitre (60 car.) et Titre (80 car.). Champs `loopMapEyebrow` / `loopMapTitle` (modèle `Profile`, store), servis par `/api/loop-content` (`mapHead`), injectés côté serveur par `applyLoopContent` (balises `<p class="eyebrow" id="mapEyebrow">` et `<h2 id="h-map">`, texte échappé) ; champ vide = texte par défaut de `loop.html`, recopié dans `data/loopTexts.ts` (le formulaire le pré-remplit ; `loopTexts.test.ts` échoue si les deux divergent).
- Aucune donnée n'a été écrite en base : tant que les champs n'ont pas été enregistrés dans /admin, c'est le texte par défaut qui s'affiche.

Vérifié (Chrome) : 1440 jour et nuit, 390, vue statique ; typographie mesurée identique à « S'équiper ». À noter : le cairn suivant, au loin, peut passer derrière le titre (le halo garde le texte lisible).

## Étape 3 : la fiche d'étape en trois niveaux (18/11/2026)

Revue d'Adri : « la fiche est un mur de texte ». Dans une scène claire, la carte bleu nuit cassait la palette, et les longs paragraphes obligeaient à défiler dans la fiche alors que tout le reste avance d'un cran par étape.

- **Trois niveaux** (`#stopCard`, `fillCard` dans `loop.js`) : 1. période et **titre** ; 2. **chiffre-preuve en grand** (`#scF` : le chiffre de l'étape `figure` en JetBrains Mono 700, 34-44 px, cuivre `--exp-cta`, puis son libellé `figureLabel`, ex. « +500 personnes formées ») ; 3. les **images**. Le récit (`summary`, paragraphes conservés) passe derrière **« Lire le parcours »** (`<details>`/`<summary>` natif : clavier, Entrée / Espace, lecteur d'écran, sans JavaScript ; « Masquer le parcours » une fois ouvert ; refermé à chaque changement d'étape), puis les liens « Fiche … ».
- **Jamais de chiffre inventé** : sans `figure` saisie dans /admin › Étapes, le niveau 2 n'apparaît pas. L'ancienne liste « Chiffre clé » (`#scP`) est retirée (le chiffre est maintenant au niveau 2).
- **Chiffres de mesure** : la serif italique a des chiffres elzéviriens (le « 3 » descend sous la ligne), d'où la mono, comme les km et le D+.
- **Jour : papier clair** au lieu du verre bleu nuit : `--exp-*` redéfinis sous `:root[data-theme="light"]` (fond `rgba(252,247,238,.94)`, encre `#12222B` 15:1, gris `#435862` 6,9:1, cuivre `#8F2F1B` 7,5:1, bouton blanc sur `#B23F27` 5,9:1 ; testés dans `loopTokens.test.ts`). Nuit : verre sombre inchangé.
- **Téléphone** : chiffre et libellé sur une ligne.

Mesuré (Chrome, fiche fermée, sans défilement interne) : 1440 px ≈ 405-455 px de haut ; 390 px ≈ 308-387 px (sous la limite de 46 svh). Récit ouvert : la fiche défile, comme avant.

## Étape 3 : compteur à rouleaux pour Km et D+ (18/11/2026)

Revue d'Adri : la typographie manquait de hiérarchie (trois lignes mono). Le titre est en serif italique depuis le même jour ; la ligne de données devient un **compteur à rouleaux** : chaque chiffre de « Km » et « D+ » est un rouleau 0-9 qui tourne jusqu'à sa nouvelle valeur d'une étape à l'autre (0,45 s, `cubic-bezier(.2,.8,.2,1)`, la courbe de glissement du site), comme un compteur kilométrique. Libellés « KM », « D+ », « M » en 11 px gris (`--muted`), chiffres en JetBrains Mono 700 15 px (`--fg`), chiffres alignés. Cohérent avec le reste : mono pour les données (azimut du cadran, fiche), serif pour les titres.

- Code : `odoSet` / `odoNum` dans `loop.js` (le gabarit n'est reconstruit que si le nombre de chiffres change, sinon seuls les rouleaux bougent), styles `#mapTot .od*` dans `loop.source.css`.
- Accessibilité : `#mapTot` reste `aria-hidden` ; le total est dans le `.sr-only` voisin et chaque étape est annoncée dans `#live`. Mouvement réduit : pas de rotation, le chiffre change d'un coup.
- Mesuré (Chrome 1440) : 6 120 → 7 140 en ≈ 0,5 s, chiffre par chiffre. Limite : un rouleau qui descend (6 → 1) recule au lieu d'avancer comme un vrai compteur.

## Départ : plus de vue de dessus à l'arrêt (18/11/2026)

Avant : la vue de dessus (alignée sur le verre du cadran pour la plongée) durait tout l'arrêt du Départ (`iL = 1 − sm(STOPS[0].b, STOPS[1].a, l)`) : la caméra ne cadrait pas le cairn et il passait à moitié sous la fiche. Maintenant `iL = 1 − sm(STOPS[0].a, milieu du Départ, l)` : la vue de dessus ne dure que l'instant de la plongée, la caméra s'incline en arrivant et cadre le cairn du Départ comme les autres étapes (cairn à gauche, fiche à droite ; téléphone : cairn au-dessus de la fiche). L'aiguille ne passe devant la pierre gravée que pendant la vue de dessus (`intro > .5`) ; ensuite la pierre et sa gravure repassent devant (sur téléphone, le cairn est juste derrière l'aiguille). Vérifié (Chrome) : 1440 jour et nuit, 390, en revenant au Départ cran par cran. Non vérifié image par image : le raccord exact de la plongée (verre → carte), dont le début n'a pas changé (`iL` vaut toujours 1 au tout début de la carte).

## Étape 3 : la trace racontée (18/11/2026)

Revue d'Adri : le triangle et le fil sombre étaient timides et déconnectés. La trace devient un tracé qui se remplit :

- **Chemin parcouru plein et lumineux** : un noyau continu de 4 px (`fatLine` mode 1 sans lueur : `#BAE6FD` la nuit, `#0369A1` le jour) sous la lueur existante (cyan, additive la nuit).
- **Chemin à parcourir en pointillé** : le câble (mode 0) est découpé en tirets devant la tête (`uDash` = 6 unités de trace, 22 % plein, dans `FAT_F` : pointillé aéré, élargi le même jour à la demande d'Adri ; au départ 1,4 / 45 %) ; ardoise claire `#94A3B8` la nuit (le câble `#1E293B` disparaissait sur le fond sombre), encre `#1E293B` le jour.
- **Marqueur qui pulse** : le triangle reste plein (`NEEDLE_SUB` 1 au lieu de .8) et plus présent (échelle .75 au lieu de .45 une fois parti) ; deux anneaux au sol pulsent autour de lui (1,6 s, `pulse`, cuivre `#B23F27` le jour / `#F59A5C` la nuit, comme l'aiguille). Mouvement réduit : un seul anneau fixe. Masqués pendant la vue de dessus de la plongée. **Retirés le 02/12/2026** (demande d'Adri : les deux anneaux se superposaient et faisaient un second signal clignotant sur la carte) : `pulse` est toujours masqué (`show = false` dans `rig`), le triangle reste seul.

### L'aiguille reste en 3D sur la carte (02/12/2026, demande d'Adri)

Le triangle plat de la carte (`ball`) n'est plus affiché : une aiguille 3D `mapNdl` (`dropNeedle()`, celle de la signature : nord cuivre, sud ardoise, pivot ivoire) est couchée sur la trace à sa place (pivot = base du triangle, nord = le triangle), de l'arrivée sur la carte (Départ et relais de la plongée compris : elle recouvre l'aiguille du cadran, qui a elle aussi un nord et un sud) jusqu'au dernier cairn, où l'aiguille de la goutte (`HERO.ndl`) prend le relais au même endroit ; son sud et son pivot sont désormais entiers d'emblée (plus d'apparition). `ball` sert toujours à calculer la pose. Matériaux de `dropNeedle` moins métalliques et plus émissifs (émissif .55, métal .12, rugosité .55), et `needleTheme` baisse la teinte de base (× .45) de nuit : sous la lumière de la carte, le nord virait au jaune pâle et le sud au blanc. Vérifié sur captures (nuit et jour, plongée, Départ, étape 03, dernier cairn), aucune erreur. Non vérifié : mouvement réduit (l'aiguille 3D s'y affiche aussi, fixe).
- **Indice de la prochaine étape** : le cairn suivant est un peu plus présent (`CAIRN_NEXT` .5 au lieu de .35) et un halo doux respire au-dessus de lui (`nextHalo`, sprite radial, additif la nuit, normal le jour), à l'arrêt seulement.

### Aiguille signature, horlogerie alpine (02/12/2026, brief d'Adri)

Une seule aiguille partout (`dropNeedle()` : cadran via `makeNeedle` à l'échelle .76, carte `mapNdl`, goutte, goutte jumelle de l'étape 4).

- **Géométrie** (construite par code, triangles non indexés : chaque facette a sa normale, arêtes nettes), **reprise le même jour** après la revue d'Adri (« l'aiguille n'a pas l'impression d'avoir été finie » : nord trapu en carotte, sud froissé de facettes en éventail, bague en anneau de jouet). Désormais un losange Dauphine d'une seule pièce (`NDL_OUT` : demi-largeur selon y ; `ndlBody` coupe en y = 0 entre laque et titane), aux facettes vraiment planes (hauteur du dessus `T/Wm × (xo − .9 |x|)`, puis un chanfrein jusqu'au bord) : l'ajour en losange du sud (`NDL_WIN`) ne fait que traverser ces plans avec un biseau, sans zigzag. Le moyeu est usiné au tour (`ndlHub` : collet en titane à bord chanfreiné, gorge, sertissure polie), avec un rubis en cabochon aplati. Sur le cadran, l'aiguille passe à l'échelle `NDL_DIAL` = 1 (pointe nord à .5 du pivot au lieu de .38 : la finition ne se voyait pas) ; la mesure de la pointe pour le relais de la plongée suit. Unité : pointe nord à +.5, pointe sud à −.4 ; enfants 0 nord, 1 sud, 2 moyeu, 3 rubis. Vérifiée de près dans une page d'essai three r128 isolée (vue de dessus et inclinée, jour et nuit) avant le site.
- **Matériaux** (`MeshPhysicalMaterial`) : nord en laque orange satinée sous vernis (`clearcoat` 1, rugosité du vernis .08), sud en titane (métal .9, rugosité .28). Reflets : petit environnement « studio » dessiné au canvas (`ndlEnv` : plafonnier, bandes latérales, bande rasante à l'horizon), et une lumière rasante (.45) ajoutée à la scène du compas. Sur la carte, la lumière rasante existante (`rake`) fait le même travail : une lumière de plus aurait rééclairé les pierres. `needleTheme` règle couleurs, émissif, intensité des reflets (× .45 de nuit, sinon le nord virait au jaune) et opacité.
- **Ombre portée douce** (`ndlShadow` : silhouette floutée au canvas) : sur le cadran (décalage gardé vers le bas à droite quand l'aiguille tourne) et au sol de la carte (aiguille soulevée de 5 % de sa longueur ; ni l'un ni l'autre pendant le relais en vue de dessus).
- **Rotation « bain d'huile »** (`oilStep` : ressort + frein visqueux + traînée du fluide ∝ v², pas de 1/120 s). Cadran : k 46, c 8,4, q .9 (était k 110 / c 9, vif et rebondissant) ; une dérive lente remplace le tremblement. Carte : le cap suit la trace avec inertie (k 30, c 6,5, q .8, `OIL` / `oilQ`) ; il reste exact pendant le relais avec le cadran, en mouvement réduit et après un saut ; l'aiguille de la goutte reprend ce même cap au dernier cairn.

Vérifié sur captures (cadran de près jour et nuit, plongée, Départ, étape 03, envol vers la goutte), aucune erreur dans la console. Non mesuré : coût en images par seconde (matériaux physiques avec vernis, sur peu de triangles) ; le ressenti de l'inertie n'est pas jugeable sur des captures.

Corrigé en passant : dans `parcTheme`, un commentaire ajouté plus tôt le même jour avait mis en commentaire la fin de la ligne : les couleurs jour / nuit du quadrillage (`cGrid`) et de l'étape en vue (`cF`) n'étaient plus appliquées. Le compteur Km · D+ a aussi des bords de rouleau en fondu (on ne lit plus deux demi-chiffres secs pendant la rotation).

Vérifié (Chrome) : 1440 jour et nuit, 390, à l'arrêt et pendant un trajet. Non vérifié : vrai téléphone, GPU modeste.

## Étape 3 : la barre latérale devient la navigation (18/11/2026)

Revue d'Adri : les points de la barre de droite étaient petits et le libellé « 03 / 05 L'ASCENSION » minuscule. Pendant la carte, les points des cairns (`.pl-stages`, vraie `<nav aria-label="Cairns du sentier">` de boutons, construite dans `loop.js`) sont la navigation :

- **Points** de 14 px (anneau `--wf-c`, cœur `--wf-halo`), passés remplis à 55 %, étape en cours pleine, ×1,3, avec halo ; bivouac plus petit. Couleurs par les rôles du WAYFINDER : elles suivent jour et nuit.
- **Cibles** de 44 × 44 px partout (le téléphone était à 40 px de haut).
- **Au survol et au focus** : une plaque lisible (même style que les repères du rail et le nom du viseur : fond `--wf-bg`, texte `--wf-fg`, liseré orange pour l'étape en cours) avec le numéro, **les années en gras** (tirées de la période de l'étape, ex. « 2023–2025 » ; aucune si la période n'en a pas, comme le cairn final) et le nom. Nom lu par le lecteur d'écran : « Départ · Le camp de base, 2010–2021 » (années après le nom, à l'écran elles suivent le numéro par l'ordre CSS).
- **Pas de doublon** : sur la carte, le repère vertical « 03 / 05 L'ASCENSION » et la liste des repères au survol de la barre s'effacent (`.altrail.map`) ; le titre de la scène dit déjà « L'ascension ».

Vérifié (Chrome) : 1440 jour et nuit, 390 ; survol et focus clavier (viseur WAYFINDER autour du point).

## « Écrire la suite » ne disparaît plus au clavier (18/11/2026)

Signalé par Adri. Le lien du bas de la carte (`#plMore`, « Voir la fiche : … » / « Écrire la suite : Contact ») suit l'étape survolée ou qui a le focus dans la barre latérale. Au clavier, en partant de « ∞ Cairn final » (fiche fermée), Tab effaçait la sélection au moment où le focus quittait le bouton : le lien redevenait « Voir la fiche » de l'étape en cours avant d'avoir pu le valider. Maintenant, quand le focus passe d'un bouton d'étape au lien du bas (`.pl-dock`), la sélection reste ; elle n'est effacée que lorsque le focus quitte le lien vers autre chose que la liste des étapes. Vérifié (Chrome 1440) : Tab → « Écrire la suite : Contact », aller-retour Maj+Tab / Tab stable, Entrée → `/contact`.

## Étape 3 : finitions, copyright et chorégraphie (18/11/2026)

- **Copyright** : retiré de l'expérience animée (`body:not(.static) footer.perma .copy{visibility:hidden}` : il ajoutait du bruit sous chaque scène ; `visibility` garde la place, les liens restent à droite). Il reste dans la vue statique ; l'éditeur figure dans les mentions légales.
- **Le cairn se pose** (`rig`, `bk.air` / `bk.landT`) : la pierre gravée du cairn suivant attend soulevée de 5 unités au-dessus de ses pierres (l'étape reste à atteindre) ; à l'arrivée, caméra posée (`stopW > .95`), elle descend en 0,75 s (lissé puis petit rebond de 7 %) ; en repartant, elle reste posée. L'ombre s'élargit et pâlit tant qu'elle est en l'air.
- **La fiche se compose** (`#stopCard.rev`, reposée par `fillCard` à chaque étape) : période (0 s), titre révélé par le bas (0,06 s), chiffre-preuve (0,18 s), images ouvertes depuis le centre une à une (0,26 / 0,36 / 0,46 s), puis « Lire le parcours » et les liens (0,42 s) ; courbe `cubic-bezier(.2,.8,.2,1)`.
- **Mouvement réduit et vue statique** : ni soulèvement, ni descente, ni cascade.
- Corrigé en passant : l'opacité de l'ombre du cairn était réécrite à .6 à chaque image ; l'« ombre plus dense » (.85) du même jour n'avait donc pas d'effet. C'est maintenant cette ligne qui la fixe.

Vérifié (Chrome 1440, images toutes les 110 ms) : pierre en l'air à l'arrivée, posée en ≈ 0,8 s, fiche composée en ≈ 1 s. Non vérifié : vrai téléphone, GPU modeste.

## Étape 4 (Persévérer) : passe de finition du 18/11/2026

Revue de la scène de la basket et de la flaque, faite point par point (un commit chacun).

1. **Anneaux du ciel retirés** : le sprite de courbes de niveau concentriques (`topoSpr`, `isoLines` sur un canvas 640 × 360) flottait au-dessus de la paire, derrière le titre. Vu d'en face, il ressemblait à un défaut de perspective, pas à des ondes ; la flaque a déjà ses propres ondes (shader du sol, anneaux d'impact). Retiré avec son réglage jour / nuit.
2. **La basket touche l'eau** : la semelle s'enfonce un peu (`PAIR_Y` −0,03 au lieu de +0,1) ; une **ombre de contact** douce sous chaque pied (`contacts`, plan radial sombre ; dense pied posé, plus large et plus pâle pied levé) ; le **reflet inversé atténué** (`mirrors`) est maintenant dans un groupe `mirG` qui reproduit la paire en miroir par rapport à l'eau (il suit sa rotation à la souris, ce qu'il ne faisait pas), avec ses propres matériaux (`dimMirror` : assombris ×0,7, opacité `MIR_A` .36, dessinés par-dessus l'eau) et un fondu en profondeur (net au ras de l'eau, disparu 1,3 unité plus bas, injecté dans le shader par `onBeforeCompile`). Toujours masqué au niveau de qualité économe.
3. **Cartes « Le Randonneur » / « Le Carnet » refaites** : même famille que la scène (rôles `--exp-*` : papier chaud le jour, verre sombre la nuit, contrastes déjà testés), titre serif, bouton en tête, texte court en Inter 14 px (« 11 ans de formation et de management, puis 5 ans de code. »), rapprochées de la flaque (`calc(50% - 600px)` au plus du centre). Vérifié : 1440 jour. Non vérifié : nuit, téléphone, vue statique.
4. **Deux portes visibles sur la flaque** : un marqueur par zone (`.zmk` dans `#sideL` / `#sideR` : petit anneau d'eau qui respire + étiquette « Profil » / « Carnet » sur plaque `--wf-bg`), posé dans l'eau un peu à l'écart de la paire (x = ±min(3,3 ; 0,8 × RX), z +0,4, recalculé dans `layoutZones`, jamais à moins de 48 px du bord de la zone) ; au survol ou au focus de la zone, l'anneau s'élargit et l'étiquette s'affirme. Décoratif (`aria-hidden`) : le nom du bouton contient déjà « profil » / « Carnet ». Mouvement réduit : anneau fixe ; vue statique : masqué. Vérifié : 1440 jour et nuit (survol), 390. Limite : sur téléphone, la paire occupe la largeur, l'anneau « Carnet » touche la pointe de la semelle.
5. **Voile propre sous le titre, de jour** : plus d'ombre de texte (le triple halo en `--bg`, blanc froid, dessinait un contour grisâtre sur le ciel pêche) ; voile local très doux dans la couleur chaude du ciel (`--hero-top`, radial, sans bord) ; surtitre en `--exp-meta` (6,2:1 sur ce voile ; `--acc-text` y tombait à 4,4:1). Testé dans `loopTokens.test.ts`. Nuit inchangée. Vérifié : 1440 et 390 jour, 1440 nuit.

## Transition 3 → 4 : la pluie raccorde la carte et la flaque (19/11/2026)

Revue : le fondu croisé de la carte vers le sol se lisait comme un changement de décor. Le geste qui le remplace :

1. **La pluie commence plus tôt** : à partir de p .42, une bruine (jusqu'à 14 gouttes / s, `rainStep(…, dz)`) tombe autour du cairn affiché et éclate sur les courbes de la carte ; l'averse du dernier cairn (p ≥ .478) prend le relais.
2. **Les courbes de niveau pâlissent** sous l'averse (`uLineK` = 1 − sm(.35, .95, pluie) dans le shader du sol) au lieu de disparaître d'un coup ; la flaque arrive par un fondu plus long (p .515 → .56 au lieu de .53 → .56) : le sable prend le relais au même endroit.
3. **Une goutte devient la première onde** : quand la scène 4 apparaît, une onde part du centre de l'eau (`ripple(0,0,1.25)` : front à 1,7 unité / s pendant 2,6 s, soit jusqu'au bord de la flaque, RX 4,6).
4. **La basket arrive** : elle descend dans le cadre à la fin du zoom arrière (`SHOE.entry(k)`, k = sm(.535, .575, p), 3,2 unités de chute) et se pose avec une onde d'impact (`impact`, éclaboussures, son, vibration) ; son ombre de contact n'apparaît qu'une fois posée.
5. **Le titre arrive en dernier** (`--h3k`, p .578 → .6), un temps après la basket posée.

Mouvement réduit et vue statique : basket déjà posée, titre affiché, pas d'onde ni de bruine (la bruine utilise la pluie de la carte, déjà coupée en mouvement réduit). Vérifié (Chrome 1440 jour, images à p .45 / .50 / .53 / .545 / .556 / .57 / .59). Non vérifié : nuit, téléphone, image par image du raccord.

## Transition 3 → 4 en cinématique : goutte héroïne, étape A (prototype, 19/11/2026)

Idée d'Adri : sur le dernier cairn, la caméra quitte la stèle, suit une goutte jusqu'au sol, assiste à l'impact ; l'onde deviendra la flaque de l'étape 4 (étape B, pas encore faite).

**Fait (prototype)** : `heroInit` / `heroStep` / `heroHide` dans `loop.js`, appelés par `rig` sous la pluie du dernier cairn, à la place de l'ancien zoom avant sur la stèle (le recul vers le haut reste). Tout est piloté par `rainR` (donc par le défilement, rejoué à l'envers) : (a) `rainR` .12 → .32 la caméra rejoint la goutte, (b) .32 → .62 elle la suit pendant la chute (lente au milieu), (c) .62 → .72 impact : couronne de 10 gouttelettes et premier anneau. Goutte déterministe : devant la stèle et à gauche (la fiche est à droite), point de chute vérifié par lancer de rayon (ni stèle ni rocher). Taille : rayon 0,12, caméra à ≈ 4,3 unités, soit ≈ 1/10 de la hauteur de l'écran. Caméra collée au cadrage pendant la séquence (le défilement est déjà lissé). Mouvement réduit et vue statique : rien.

**Test de faisabilité (captures 1440 × 810, jour et nuit) : le rendu ne tient pas en l'état.**
- La carte n'a **pas de sol** : c'est un shader de courbes de niveau sur le ciel ; le sable (`sandMaps`, `GFS`) appartient à la scène de la flaque (autre renderer, autre caméra). De près, la goutte tombe sur du vide (quelques traits épars) ; l'impact flotte.
- La goutte se lit comme une **bille** (sphère opaque brillante), pas comme de l'eau ; la couronne aussi.
- En (a), la caméra frôle les **rochers du cairn**, qui remplissent l'écran ; la **fiche « Cairn final »** reste affichée par-dessus la séquence ; les gouttes de pluie ordinaires proches de la caméra deviennent de grands éclats.

**Proposition (à valider par Adri avant l'étape B)** : un détail de shader limité autour du point d'impact plutôt qu'une texture : dans le shader du sol de la carte, un disque de « sable mouillé » (uniformes centre + rayon : grain procédural, assombrissement humide, reflet du ciel en bord d'eau) qui s'efface en fondu vers les courbes ; ce même rayon grandira à l'étape B jusqu'à l'ovale de la flaque. Avec : goutte en matériau d'eau (bord Fresnel, centre presque transparent), fiche masquée pendant la séquence, trajet de caméra en arc qui contourne le cairn, gouttes ordinaires retirées à moins de 3 unités de la caméra.

**Corrections appliquées le 19/11/2026 (validées par Adri)** :
- **Sol local** autour du point d'impact : disque de 3,4 unités (`CircleGeometry` plat, rotation portée par le mesh ; une première version qui pliait la géométrie au relief ne s'affichait pas), `ShaderMaterial` en mélange normal (visible aussi la nuit, alors que le sol de la carte est additif la nuit) : grain procédural, tache humide qui s'étend à l'impact, liseré de ciel en bord d'eau, fondu vers les courbes. Il apparaît pendant l'approche (`uK`), se mouille à l'impact (`uWet`).
- **Goutte en matière d'eau** (et la couronne) : centre transparent, bord Fresnel, un reflet ; plus de bille opaque.
- **Fiche et lien du bas masqués** pendant la séquence (`updateCard` ; classe `#s2.hero` sur le dock).
- **Caméra** : point de chute à 15 unités au moins sur la gauche du cairn ; la caméra se place devant la goutte et la regarde vers la carte dégagée (le cairn reste hors du cadre) ; trajet en arc vers l'extérieur ; le regard rejoint la goutte avant la caméra. Pendant la séquence, pas de goutte ordinaire à moins de 3 unités de la caméra.

**Vérifié** (Chrome 1440 × 810, jour et nuit) : stèle, approche, mi-chute, impact, anneau. Molette : à la descente, chaque cran avance d'un pas de défilement dans la séquence ; à la remontée, le premier cran ramène au dernier cairn (la carte avance d'une étape par cran) : la séquence se rejoue à l'envers en 0,6 s, animée, mais d'un seul geste. **Limites** : pendant l'approche, la goutte, encore loin, se voit à peine ; le grain du sable est un peu dur de près. **Non mesuré** : fluidité sur machine modeste, Lighthouse. **À décider par Adri** : passer à l'étape B (anneau → flaque, recul, arrivée de la basket), et le comportement de la molette à la remontée.

**Ajustements du 19/11/2026 (demande d'Adri)** :
- **Goutte tout contre la dernière stèle** : point de chute juste devant elle (≈ 9 unités devant le cairn, 1,5 à gauche, toujours vérifié par lancer de rayon), départ juste au-dessus de la pierre gravée (`top` = max(sol + 8, base + 7)) : la goutte passe devant la face « COLLABORER », puis devant les pierres du cairn, avant d'atteindre le sable.
- **Fondu très fin vers l'étape 4 à l'impact** : la carte s'efface et la flaque apparaît dans la même fenêtre courte, p .522 → .530 (avant : carte .525 → .555, flaque .515 → .56), juste après l'impact (p .5164 → .5226) ; le recul de la caméra ne commence qu'après le fondu (`rainR` .86 → 1), la caméra reste posée sur l'impact pendant le passage.

Vérifié (Chrome 1440 × 810, jour et nuit) : approche, goutte devant la stèle, sortie sous la stèle, impact, fondu, flaque. Non vérifié : vrai téléphone (le cadrage de la goutte n'a pas été réglé pour l'écran étroit), fluidité, e2e.

### Goutte héroïne, étape B : le raccord avec l'étape 4 (19/11/2026)
La séquence se termine sur l'image exacte de l'étape 4 (raccord « match cut ») :
- Tout l'effet vit dans un groupe `HERO.G` posé au point d'impact et orienté comme la scène de la flaque (x = droite de l'écran, z = vers la caméra). Le cadrage final est donc la caméra de repos de `SHOE` (`PUD.cam` sur écran large, `PUD.camN` sur écran étroit), à l'échelle `HERO_MS` = 0,6, avec la même focale (`heroFov`, appliquée par `rig`).
- Fenêtres de `rainR` : approche .12 → .26, chute .26 → .56, impact .56 → .64, expansion .64 → .90, raccord .90 → 1. Les fondus carte ↔ flaque passent à p .5338 → .540, et la basket entre à `sm(.541,.575,p)`.
- Impact : 3 anneaux fins et lumineux, une couronne de 14 gouttelettes irrégulière mais déterministe (`hh`, sans `Math.random`), un petit jet central et du sable mouillé qui s'étend.
- Expansion : le premier anneau devient le bord de l'ovale de la flaque (`PUD.rx`/`PUD.rz` × `HERO_MS`), et le disque de sable se remplit d'eau (`uWa`). Le dernier cairn s'estompe (`heroD`), puisqu'il n'existe pas à l'étape 4.
- Approche : un reflet `Sprite` de taille fixe à l'écran rend la goutte repérable de loin.
- L'ancien recul vers le haut (`zo`) est neutralisé.
- Molette : le pas à pas de la carte s'arrête au dernier cairn (`inMap` jusqu'à `+.004`). Au-delà, le défilement est natif dans les deux sens et la cinématique se rembobine cran par cran.
- Mouvement réduit et vue statique : inchangés (pas de séquence, coupe franche).
- Vérifié : captures 1440 × 810, jour et nuit (approche, impact, expansion, dernière image de la carte, première image de l'étape 4). Les deux images du raccord se superposent (même ovale, même position). Vitest : 269/269.
- Non vérifié : cadrage mobile, performances, Lighthouse, e2e. Les gouttes de pluie ordinaires paraissent grosses quand elles passent près de la caméra pendant le recul.

### Goutte héroïne à côté de la stèle (19/11/2026)
À la demande d'Adri, la goutte ne passe plus devant la stèle mais à côté, pour qu'on ne voie pas la gravure de près pendant la chute :
- Point de chute : 20 unités à gauche de la stèle, à sa hauteur (`HERO_SIDE`). Il est encore décalé de 1,5 en 1,5 si un rayon touche la stèle ou un rocher.
- Caméra : elle suit la goutte du côté de la stèle (`fol.x` = +1,6) et regarde vers l'extérieur, donc la stèle reste hors champ.
- Vérifié (captures 1440 × 810, jour et nuit) : seule la toute première image de l'approche montre encore la stèle, puisque la caméra part de l'arrêt ; ensuite, plus de stèle à l'image ; le raccord avec l'étape 4 est inchangé.
- Non vérifié : mobile.

### Goutte héroïne : plan macro photo (19/11/2026)
Inspiré d'un brief d'Adri (« l'instant d'avant ») : entre la chute 3D et l'impact, un plan macro photographique de la goutte, à quelques millimètres du sol.
- **Image** : `numero2.jpeg`, **générée par IA** et fournie par Adri. Le script `scripts/hero-macro.py` (numpy, `sips`, `cwebp`, déterministe) en tire `public/loop/macro-drop-{dark,light}{,-m}.webp` (1408 et 800 px, 5 à 18 Ko). Version nuit : la photo, à peine tirée vers le marine. Version jour : luminance inversée et teintée entre ciel pâle et encre ardoise (symétrie jour/nuit). Les éventuels marqueurs de provenance invisibles ne sont pas retirés.
- **Calque** : `#macro` dans `#s2`, au-dessus du canvas de la carte (`z-index` 3), décoratif (`aria-hidden`). Jetons `--macro-photo`, `--macro-photo-m` et `--macro-flash` dans les deux palettes. L'image n'est chargée qu'à l'approche du dernier cairn (classe `.ld`), et elle est masquée en vue statique.
- **Chronologie** (`macroSet`, appelée par `heroStep`, en valeurs de `rainR`) :

  | Phase | `rainR` |
  |---|---|
  | Chute 3D | .26 → .50 |
  | Fondu vers la photo | .46 → .50 |
  | Zoom lent sur la pointe (×1,35, origine au bout de la goutte) | .50 → .58 |
  | Arrêt sur image | .58 → .583 |
  | Flash (pic à .59, `--macro-flash`) | .583 → .61 |
  | Impact 3D | .60 → .68 |
  | Expansion et raccord avec l'étape 4 | .68 → .90 |

- **Voile du pied de page** (`.stage::after`) : il s'atténue sur la photo (`--ftk`), sinon il teintait de cuivre le bas de la photo de jour. Les pastilles du bas gardent leur propre fond.
- **Plan final** : le brief prévoit l'avant des chaussures et le bas du jean. Le site n'a pas de modèle de jean, donc on garde les chaussures seules : elles se posent dans la flaque à l'étape 4.
- **Mouvement réduit et vue statique** : rien, coupe franche (pas de séquence).
- **Vérifié** : captures 1440 × 810, jour et nuit (fondu, zoom, flash, impact) ; aucune erreur dans la console ; Vitest 269/269.
- **Non vérifié** : mobile, Lighthouse, poids total de la visite.

### Goutte héroïne : ralenti de la pluie et larme 3D (19/11/2026, remplace le plan macro photo)
À la demande d'Adri, le plan photo (`#macro`, `macro-drop-*.webp`, `scripts/hero-macro.py`) est **supprimé** : tout se joue en 3D, dans la pluie. Fichiers mis à la corbeille ; ils restent récupérables dans le commit 49f719d.

Séquence sur le dernier cairn, pilotée par `rainR` :

| Phase | `rainR` | Ce qu'on voit |
|---|---|---|
| Ralenti | .02 → .16 | La pluie passe au ralenti (`heroTS` : temps de la pluie × 0,035). Au ralenti, les gouttes perdent leur traînée et redeviennent rondes ; elles sont aussi plus fines à pleine vitesse. |
| Approche | .12 → .28 | La caméra zoome (focale × 0,72) sur la goutte la plus lointaine, derrière la stèle et à gauche (`HERO_BACK` 10, `HERO_SIDE` 20). La gravure reste hors champ. |
| Chute | .28 → .60 | La goutte, d'abord un trait de pluie comme les autres, se matérialise en goutte 3D. Elle accélère et s'étire en larme (`dMat`, `uS` : bas rond, haut effilé). |
| Impact | .60 → .68 | Anneaux, couronne et jet. L'eau se forme dans le premier anneau. La pluie reprend vite (× 1,6, débit × 2,5) et tombe autour, dans l'eau (petites ondes). |
| Expansion | .68 → .90 | La flaque grandit avec l'anneau jusqu'à l'ovale de l'étape 4. |
| Raccord | .90 → 1 | Raccord avec l'étape 4, inchangé. |

Détails :
- **Une seule eau** : la pluie (désormais une matière d'eau instanciée, `RAIN.water`) et la goutte héroïne partagent les mêmes réglages (Fresnel, reflet). De jour, un liseré ardoise rend la goutte lisible sur le ciel clair.
- **Air plein au ralenti** : au début du ralenti, 110 gouttes sont placées derrière la goutte, dans le champ de la caméra qui la suit (`RAIN.vol`). Réservoir porté à 240 gouttes. Aucune goutte ordinaire à moins de 4,5 à 6,5 unités de la caméra.
- **Mouvement réduit et vue statique** : rien (pas de séquence, pas de ralenti).
- **Vérifié** : captures 1440 × 810, jour et nuit, à chaque phase ; aucune erreur dans la console ; Vitest.
- **Non vérifié** : mobile, performances (240 gouttes instanciées), Lighthouse.

### Goutte héroïne visible seulement au zoom (19/11/2026)
À la demande d'Adri, la goutte n'est visible qu'une fois que le zoom l'atteint, au moment où elle commence à tomber.
- Elle apparaît en fondu à la fin de l'approche, de 70 à 100 % du zoom (`uVis` dans `dMat`, rainR ≈ .23 → .28), puis tombe.
- Avant, on ne voit ni la goutte, ni le reflet qui la signalait de loin (`glint` désactivé), ni le trait de pluie qui la représentait.
- Vérifié : captures jour et nuit à rainR .14, .20, .24, .27 et .32.

### Pluie en trois couches, planche d'éclaboussure, voile d'atmosphère (19/11/2026)
Constat d'Adri : « La pluie n'est pas clairement visible sur la stèle. » Cause : un seul plan de gouttes, des traits de 0,03 unité de large, soit moins d'un pixel à la distance de la stèle, et une pierre qui ne se mouillait visiblement qu'à mi-séquence.

**Pluie en profondeur** (`RL` dans `assets/loop/loop.js`). Les traits sont des quads construits en pixels écran (`RL_V` / `RL_F`, largeur constante, bouts ronds) : visibles à toute distance, sans scintillement. Ils sont en `DoubleSide`, car leur sens à l'écran dépend du trait (en face avant seule, presque tous étaient éliminés).
- **Loin** (`RL.far`, 640 au plus) : traits de 0,9 à 1,25 px, pâles (alpha .16 à .34), de 1,15 à 3,2 fois la distance de la stèle. Ils sont présents dès la bruine (45 %).
- **Milieu** (`RL.mid`) : les gouttes de `RAIN.drops`, celles qui touchent la stèle, en traits nets de 1,7 à 1,9 px.
  - Au ralenti, les gouttes 3D rondes prennent le relais (`kS` / `uK` selon `heroTS`).
  - Le débit passe de 120 à 300 gouttes par seconde, dont 45 % au-dessus de la pierre.
- **Devant** (`RL.near`, 12 au plus) : grands traits flous (7 à 15 px, profil gaussien), rares.
  - Ils apparaissent à l'arrivée sur la stèle, puis après l'impact.
  - Jamais pendant le zoom sur la goutte héroïne.
- Couches lointaine et proche : elles sont dans un repère qui suit la caméra (lacet seulement), si bien qu'elles tombent toujours à la verticale.
- Comme les courbes de niveau, les traits s'estompent sous le titre de la scène et sous le menu (mêmes uniformes `uMask`, `uHdr` que `textMask`).
- La pierre se mouille dès les premières gouttes (`sm(0,.14,rainR)`, et déjà 35 % sous la bruine), plus sombre et plus brillante qu'avant.

**Planche d'éclaboussure** (`splashAtlas`). Il s'agit de 12 images de 256 px (4 × 3) dessinées au canvas par le code lui-même : aucune image externe, libre de droits.
- Contenu des images : une lame d'eau évasée, presque transparente, un bord brillant, des pointes effilées, des gouttelettes qui se détachent, puis le jet central.
- Une ombre douce remplace le liseré, si bien que la couronne reste lisible sur le sable de jour et disparaît sur l'eau de nuit.
- Chaque éclaboussure est un plan face caméra (`crownMake`, `crownFrame` réécrit ses UV).
- **Gouttes ordinaires** : 40 couronnes de taille 1,6 sur les faces à peu près horizontales (dessus de la pierre, sol, eau), en plus de l'anneau. Leur durée est de 0,34 s, au temps de la pluie.
- **Goutte héroïne** : une couronne de 1,5 dont l'image est choisie par le défilement (`uc × 12`), donc rejouable à l'envers. Elle remplace les 14 sphères 3D et le jet, qui faisaient « plastique » de près.
- Les gouttes de la flaque ont un anneau fin (`RAIN.rgs[1]`) : de près, l'anneau épais faisait un « beignet » gris.

**Voile d'atmosphère** (`.veil`, un calque dans `#s2` et un dans `#s3`, au-dessus du canvas, sous les textes) :
- une brume plus dense en bas ;
- une bruine fine qui défile (masquée sous le menu et le titre) ;
- un grain.

Sa couleur et son comportement :
- La teinte passe du ciel de la carte (`--veil-map`) à celui de la flaque (`--veil-pud`) selon `--veil-t`, entre l'impact et le raccord (p .51 → .545).
- Opacité `--veil-k` : 40 % sous la bruine, pleine sous l'averse, effacée quand l'étape 4 est posée (p .555 → .59).
- La bruine du voile s'arrête pendant le ralenti (`--veil-dz`), comme la pluie 3D.
- Les motifs sont dessinés au canvas (`veilInit`) et servent de masques, si bien que la couleur vient des jetons (`--veil-ink`, `--veil-grainc`, jour et nuit).
- Mouvement réduit : brume et grain fixes, sans bruine. Vue statique : pas de voile.

**Vérifié :**
- Captures 1440 × 810, jour et nuit, à rainR .05 (stèle), .45 (ralenti), .615 / .63 / .645 (impact), .8 (flaque) et .97 (raccord avec l'étape 4).
- Vitest 269/269.

**Non vérifié :** mobile, performances (640 + 240 + 12 traits, 40 couronnes), Lighthouse, Safari (`color-mix`, masques CSS).


## Barre de progression à deux niveaux sur la carte (19/11/2026)

Sur « L'ascension », la barre globale se fige sur le repère 03 et une ligne secondaire des cairns s'en détache par un coude orange, se déploie depuis la jonction, puis ses points apparaissent en cascade ; elle se replie en quittant la carte. Détail, timings et accessibilité : `docs/wayfinder.md` (« Deux niveaux sur la carte »).

**Vérifié :** captures Chrome 1440 × 810 jour et nuit (avant la carte, 120 / 300 / 550 / 1 200 ms après l'entrée, au milieu de la carte, après la sortie) et 390 × 844 nuit ; ligne masquée (`visibility: hidden`) après la sortie ; écart panneau / points ; Vitest 269/269.

**Non vérifié :** Safari et Firefox, vrai téléphone, lecteur d'écran, Lighthouse, ordre de tabulation complet au clavier sur la carte.


## Transition 3 → 4 refaite : la goutte perle sur l'arête de la stèle (19/11/2026)

Demande d'Adri (« toujours pas satisfait de la transition entre l'étape 3 et 4 ») avec un cahier des charges détaillé. Choix validés : refaire dans `loop.js` (pas de second rendu 3D ni de composant Vue séparé), arrivée sur l'étape 4 « Le randonneur », goutte qui part de l'arête de la stèle, stèle floue en fond de l'étape 4. Non retenus : sol en ardoise, bas de pantalon, caméra au ras du sol.

Avant : la goutte tombait dans le noir, sans pierre ni sol pour la situer ; la stèle disparaissait ; la couronne faisait gobelet ; la flaque avait un contour blanc dessiné.

Séquence (`heroStep`, pilotée par `rainR`, réversible, aucun minuteur) :
- **.12 → .30** : la caméra tourne autour du point de goutte (orbite : elle pivote d'abord à distance, puis s'approche ; la face gravée n'est vue que de biais et de loin) et se pose au ras de l'arête, juste sous son niveau (la face gravée, inclinée vers l'avant, reste au-dessus du regard). La goutte perle sous le sommet le plus bas d'une extrémité de la pierre (`heroDrip`, aplomb dégagé vérifié par lancer de rayon), grossit et son col s'allonge. Contre-jour bleu-gris : la lumière rasante passe derrière la goutte (liseré `uBk` dans le shader de la goutte). L'angle du gros plan est choisi par lancer de rayons (`aM`) pour qu'aucune pierre ne soit derrière la goutte : de l'eau transparente sur de la pierre grise ne se voyait pas.
- **.30 → .60** : elle se détache et tombe en t² ; la caméra la suit, tourne pour placer les rochers du cairn derrière elle (parallaxe de la chute), s'élargit, puis freine au ras du sol (maximum doux `smax`).
- **.60 → .68** : impact vu de côté : couronne (planche allégée : lame d'eau plus fine, sans flancs dessinés), anneaux plus discrets.
- **.68 → .90** : recul jusqu'au cadrage de l'étape 4 ; l'anneau devient le bord de la flaque puis s'efface ; mise au point sur la flaque : la stèle nette s'efface sous son image floue.
- **Stèle floue** (`heroShot`) : à l'échelle de la flaque, la vraie stèle (≈ 45 unités de haut, chute de ≈ 38) serait hors champ, très au-dessus. Elle est donc rendue seule (calque 5) depuis un point de vue reculé dans le même axe (`HERO_BK` 26 ×, comme un téléobjectif), floutée (3 flous boîte), assombrie (×.68 la nuit, ×.82 le jour), puis posée sur un plan plein cadre à 28 unités, à 60 % d'opacité (`HERO_BO`), dans la carte et dans la scène de la flaque (`SHOE.backdrop`, même plan divisé par `HERO_MS`) : elle reste en fond de l'étape 4. Recalculée seulement si le thème ou le format d'écran change.
- La pierre du dernier cairn est figée dans sa pose de repos pendant la séquence (`heroPose`, `HERO_LIFT`) : elle se posait encore (rebond) quand le point de goutte était calculé, et la caméra filmait alors la pierre au lieu de la goutte.
- Le lien du bas et la fiche disparaissent dès le début de la séquence (`#s2.hero` posé sur `rainR`).

Mouvement réduit et vue statique : inchangés (pas de séquence, pas de stèle floue, la vue statique n'a pas de 3D sur la flaque).

**Vérifié :** captures Chrome 1440 × 810 jour et nuit (rainR .17 à .95 et étape 4 posée) et 390 × 844 nuit ; Vitest 269/269.

**Non vérifié :** Safari et Firefox, vrai téléphone, performances (rendu ponctuel de la stèle dans une cible de 240 à 480 px et flou en JavaScript, une fois par thème et format), Lighthouse ; arrivée directe sur l'étape 4 sans être passé par la carte (la stèle floue n'apparaît alors pas, la carte n'étant pas construite).


## Averse sur le dernier cairn, plus forte que la bruine des précédents (19/11/2026)

Demande d'Adri : « la pluie de la dernière stèle doit être plus importante que la stèle précédente ». Avant, le dernier cairn recevait à l'arrêt la même bruine que le précédent (14 gouttes / s, plan lointain à 45 %) ; en entrant dans la séquence de la goutte, le plan lointain repartait de zéro et le ralenti figeait la pluie presque aussitôt.

Désormais (`rainStep`, paramètre `hv` = `stopW` quand le cairn affiché est le dernier) : averse dès que la caméra s'y pose, 240 gouttes / s (≈ 17 × la bruine), plan lointain plein, quelques grosses gouttes devant, pierre mouillée à 80 % ; même débit au début de la séquence (240 → 300), sans creux. Le ralenti commence un peu plus tard (`heroTS` : rainR .07 → .18 au lieu de .02 → .16 ; la bruine du voile suit) pour qu'on voie l'averse à pleine vitesse en arrivant. Rien sous mouvement réduit ni en vue statique.

**Vérifié :** captures Chrome 1440 × 810 jour et nuit, étape 04 à l'arrêt et cairn final (rainR .03 et .06) ; Vitest 269/269. **Non vérifié :** performances (débit plus élevé plus longtemps), mobile, Safari.


## La goutte tombe loin devant la stèle : proportions cohérentes (19/11/2026)

Revue d'Adri : « incohérence de proportion entre la goutte qui tombe au pied du cairn et le cairn flouté qui suit. La goutte doit tomber beaucoup plus loin. » La goutte perlait sur l'arête et tombait au pied du cairn ; la stèle floue de la fin était prise d'un point de vue reculé 26 fois (truquage d'échelle), d'où une stèle petite et lointaine juste après une chute à son pied.

Désormais :
- **Point d'impact loin devant la stèle** (`heroPlace`) : parmi 4 distances (110 à 200 unités) et 13 angles autour de l'axe de la face, celui où la caméra finale de l'étape 4 est au-dessus du relief, où la ligne de vue vers la stèle passe au-dessus du relief, et où la stèle tombe dans le haut du cadre, un peu de côté. La stèle floue est rendue depuis la **vraie** caméra finale, à sa vraie taille (plus de `HERO_BK`).
- **Goutte de pluie** (plus de goutte qui perle sur l'arête : `heroDrip` retiré, plus utile) : elle apparaît quand la caméra arrive (ralenti, presque immobile, 8 unités au-dessus du sol), tombe en t² en s'étirant un peu.
- **Caméra** : depuis l'arrêt sur la stèle, elle recule en arc par le côté en zoomant, le regard gardé sur la stèle qui s'éloigne, puis descend sur la goutte qui apparaît au premier plan (la stèle reste au loin, sur le côté), suit la chute, freine au ras du sol, voit l'impact de côté, recule jusqu'au cadrage de l'étape 4.
- La trace GPS s'efface pendant la séquence (`heroTrace`) : en reculant au ras de la carte, la caméra la survolait.
- **Bug corrigé** : un commentaire `//` en ligne avalait `sc.layers.set(5)` dans `heroShot` ; l'« image floue de la stèle » était un rendu de toute la scène (aspect de fumée).

**Vérifié :** captures Chrome 1440 × 810 jour et nuit sur toute la séquence et l'étape 4 ; Vitest. **Non vérifié :** mobile (le point d'impact est choisi pour le format d'écran au premier passage), Safari, performances.


## Pluie plus visible, cairn retravaillé, goutte au ralenti vivant (19/11/2026)

Revue d'Adri (capture de jour) : la pluie n'est pas assez visible, le cairn doit être retravaillé, la goutte doit être en mouvement ralenti dès que la caméra arrive sur elle.

- **Pluie** : à l'arrivée sur la goutte, 190 gouttes ralenties remplissent l'air (110 avant), puis un apport continu en temps réel (≈ 30 / s, `RAIN.vacc`) les renouvelle : avant, l'air se vidait en quelques secondes pendant que la caméra descendait. Le plan lointain se cale sur la goutte pendant la séquence (il était calé sur la stèle, à 150 unités et plus : invisible). De jour, l'eau a un liseré encre plein (`uRimK` 1, `uA` .92) et la goutte héroïne perd son liseré blanc de contre-jour (elle disparaissait sur le ciel clair).
- **Cairn** (tous les cairns) : les pierres étaient des icosaèdres à facettes plates, presque noires à contre-jour. Ce sont maintenant des galets lisses : sphère fine (`IcosahedronGeometry(1,4)`) déformée par un bruit 3D à deux octaves, dessus et dessous aplatis pour l'empilement, normales lissées (sommets regroupés, la géométrie r128 n'étant pas indexée), couleurs par sommet (teinte de granit par galet, moucheture, faces d'appui plus claires), matière sans facettes ; empilement légèrement incliné. De jour, le contre-jour de la séquence est réduit (×.45) : les pierres ne virent plus au noir.
- **Goutte au ralenti vivant** : dès que la caméra est sur elle, elle descend d'elle-même lentement (90 % de la chute en `HERO_FALL_S` = 16 s), même sans défiler ; le défilement peut aller plus vite (le plus avancé des deux), remonter la ramène. Sa surface oscille (±5,5 %, ≈ 0,8 Hz) et son reflet tourne : elle n'est jamais figée.

**Vérifié :** captures Chrome 1440 × 810 jour et nuit : cairn à l'arrêt, goutte à 0, 4 et 8 s sans défilement, chute, impact, flaque, étape 4. **Non vérifié :** performances (galets à 2 560 triangles × 4 par cairn, pluie ralentie plus dense), mobile, Safari.


## Volume de pluie dans le monde, depuis l'avant-dernier cairn (19/11/2026)

Revue d'Adri : « la pluie doit être retravaillée depuis l'avant-dernier cairn pour avoir un effet cohérent lors du recul de la caméra ; l'effet doit être digne d'un Awwwards ».

Cause : les couches lointaine et proche (`RL.far`, `RL.near`, fonction `rlCam`) étaient accrochées à la caméra, à profondeur fixe devant elle. Quand la caméra reculait de 100 unités et plus vers la goutte, la pluie reculait avec elle : aucune parallaxe, aucune goutte qui défile. `rlCam` est retirée (remplacée, plus aucun appel).

Désormais (`RV`, `rvStep` dans `loop.js`) :
- **Volume dans le monde**, recyclé autour de la caméra : boîte de 84 × 84 unités (plutôt devant elle), de 58 unités sous la caméra à 30 au-dessus ; 2 100 / 1 400 / 800 gouttes selon la qualité, seules celles devant la caméra sont dessinées. En reculant ou en descendant, la caméra traverse la pluie (parallaxe réelle).
- **Vent** commun : les traits penchent (`uWd` dans le shader des traits) et les gouttes dérivent, avec des rafales lentes.
- **Profondeur** : à moins de 6 unités, quelques grosses gouttes floues (`RV.near`) ; plus loin, des traits nets dont la largeur et l'opacité baissent avec la distance (brume).
- **Sol** : autour de la caméra (2,5 à 22 unités), une partie des gouttes éclabousse (anneau fin et petite couronne).
- **Ralenti** : tout le volume ralentit avec la goutte héroïne (`heroTS`) ; les traits deviennent des gouttes suspendues, plus larges (× 4) et plus présentes, au lieu de points d'un pixel.
- **Intensité continue** (`stormK`) : nulle avant l'avant-dernier vrai cairn (le bivouac, simple marqueur, est sauté), bruine (45 %) à son arrivée, de plus en plus forte jusqu'à l'averse du dernier cairn ; même courbe pour les gouttes qui touchent la stèle et pour la pierre mouillée. Elle s'éteint au raccord avec l'étape 4.

**Vérifié :** captures Chrome 1440 × 810 jour et nuit : avant-dernier cairn, entre les deux, dernier cairn, recul au ralenti, goutte héroïne ; Vitest. **Non vérifié :** performances (jusqu'à 2 100 gouttes + lecture du relief par goutte à chaque image), mobile, Safari, Lighthouse.


## Passage 3 → 4 sans fondu visible (19/11/2026)

Revue d'Adri : « le fondu entre l'étape 3 et 4 ne doit pas être visible ». Le cadrage concordait déjà (stèle floue, horizon, flaque au même endroit avant et après) ; ce qui se voyait :
1. **Un creux** : la carte s'effaçait pendant que la flaque apparaissait, chacune avec une courbe raide (`crisp`) ; à mi-chemin, l'image se vidait (sombre la nuit, voile clair le jour). Désormais l'étape 4, qui est au-dessus, apparaît par-dessus en fondu **linéaire** (p .5338 → .5372) pendant que la carte reste pleine, puis la carte s'efface derrière (.5372 → .5395) : aucun creux.
2. **Une chaussure fantôme** en haut de l'image : la paire partait de 3,2 unités au-dessus de sa place, encore dans le cadre. `ENTRY_H` = 9 : elle part hors cadre (téléphone compris).
3. **Le sol** : le disque de sable de la séquence était petit (rayon 4,4) et le relief de la carte le cachait près de la caméra. Rayon 40 (aussi étendu que le sol de l'étape 4), sans test de profondeur, bord fondu dans la brume (plus de ligne d'horizon nette) ; la stèle floue et la pluie lointaine passent après lui.
4. **Les teintes** : sable, rive mouillée et eau réglés sur les couleurs mesurées dans l'image de l'étape 4 (moyennes de pixels, jour et nuit) ; rive mouillée plus étroite ; reflet clair au milieu de l'eau (`uSpk`), comme la flaque de l'étape 4.
5. **Les repères « Profil » / « Carnet »** apparaissaient d'un coup pendant le passage : ils arrivent maintenant avec le titre de l'étape 4 (`--h3k`).

Bug corrigé en chemin : un commentaire `//` inséré au milieu de la ligne de `ENTRY_H` avait désactivé la déclaration de `mirG` ; la flaque 3D ne démarrait plus (repli 2D). Toujours placer un commentaire en fin de ligne.

**Vérifié :** captures Chrome 1440 × 810 jour et nuit de rainR .86 à 1,6, couleurs mesurées avant / après ; Vitest 269/269. **Non vérifié :** mobile (même logique de cadrage, non capturé), Safari, défilement très rapide.


## Gouttes en réfraction, liseré cuivré, parallaxe, courbes qui respirent (19/11/2026)

Demande d'Adri : affiner les gouttes, avec un cahier des charges « Awwwards » pour l'étape 03. Choix d'architecture : comme pour la transition, tout reste dans `loop.js` (pas de composable Vue `useCairnScene.ts` ni de second canvas : ce serait une refonte, à valider à part).

- **Réfraction et dispersion** (`refractPass`, `REFR_GLSL`) : pendant la séquence, la scène est rendue une seconde fois sans les gouttes, en demi-résolution ; la goutte héroïne et les gouttes ralenties y lisent ce qui est derrière elles, déformé comme par une lentille d'eau (image retournée, resserrée vers les bords), avec une dispersion chromatique légère (rouge, vert, bleu décalés de 2 et 4 %) ; bord Fresnel vers le ciel, liseré encre de jour, reflet spéculaire. Le fond transparent du rendu prend la couleur de la page. Rien hors de la séquence, rien en mouvement réduit ni en vue statique.
- **Liseré cuivré** (`stoneRim`) : reflet de bord (Fresnel) bronze, fin, sur les galets et la tranche de la stèle (pas sur la face gravée) ; plus discret de jour. L'ombre portée douce sous le cairn existait déjà.
- **Micro-parallaxe à la souris** pendant la séquence : la caméra pivote autour de la grande goutte (elle reste fixe à l'écran) ; l'arrière-plan et les gouttes lointaines glissent davantage. Lissée, coupée en mouvement réduit.
- **Courbes de niveau qui respirent** (`uBr`, `uT`) : elles ondulent à peine (8 % d'un intervalle), lentement ; jamais pendant la plongée depuis le cadran (raccord exact avec le verre), ni en mouvement réduit ou en pause.
- **Échelle d'altitude** : repères plus fins (7 × 1 px).
- Focus clavier du menu et du pied de page : inchangés (viseur WAYFINDER, contours `--focus`), déjà conformes.

**Vérifié :** captures Chrome 1440 × 810 jour et nuit (cairn, goutte, souris à gauche / à droite) ; Vitest. **Non vérifié :** coût du second rendu (demi-résolution, seulement pendant la séquence) sur mobile, Safari, Lighthouse.


## Une seule goutte (19/11/2026)

Revue d'Adri : « toutes les gouttes ne se ressemblent pas ». Pendant le ralenti cohabitaient trois rendus : la goutte héroïne (larme 3D en réfraction), les gouttes ralenties autour d'elle (sphères 3D étirées en ovale, liseré marqué) et le volume de pluie (points plats colorés, taches floues près de la caméra).

Désormais une seule forme et une seule matière :
- **Forme** : `tearGeo` précalcule la larme de la goutte héroïne (même déformation que son vertex shader, `uS` = .35) ; les gouttes ralenties (`RAIN.drops`) et celles du volume de pluie l'utilisent.
- **Matière** : le shader des gouttes de pluie reprend exactement celui de la goutte héroïne (Fresnel, reflet, réfraction et dispersion).
- **Volume de pluie au ralenti** : jusqu'à 70 unités, ses gouttes sont dessinées en larmes 3D (`RV.im`, même matière) ; leurs traits et taches s'effacent (au-delà, de simples points, trop petits pour qu'on y voie une forme). À pleine vitesse, toutes redeviennent des traits du même style.
- Seule la taille varie (distance, ± 25 % par goutte).

**Vérifié :** captures Chrome 1440 × 810 jour et nuit pendant l'approche, le ralenti et la chute ; Vitest. **Non vérifié :** performances (jusqu'à environ 1 000 larmes instanciées pendant le ralenti), mobile, Safari.


## Impact de la goutte en 3D (19/11/2026)

Revue d'Adri : « l'impact de la goutte ressemble trop à un cartoon ». Avant : une couronne en image plate (planche dessinée, liserés et billes blanches), un jet en cône blanc opaque, trois anneaux blancs tracés, un reflet de flaque très fort.

Désormais (`heroSplash`, dans `loop.js`), dans la même eau en réfraction que les gouttes :
- **Couronne** : une lame d'eau fine (maillage 72 × 10 recalculé pendant l'impact) qui monte et s'évase puis retombe ; son bord se découpe en 14 pointes (fixes : même éclaboussure à chaque visite) ; pellicule surtout visible par ses bords (Fresnel) et par sa crête qui accroche la lumière ; la face intérieure n'a presque pas de reflet (sinon des plaques blanches).
- **Gouttelettes** : 16 larmes (la goutte commune) quittent les pointes et retombent en trajectoires balistiques, pointe vers l'arrière du mouvement.
- **Jet de Worthington** : colonne qui monte, s'amincit sous le sommet et lâche une goutte qui monte puis retombe.
- **Ondes** : trois trains d'ondes dans le shader de l'eau (`uRp`, `uRa`), clair / sombre, plus aucun cercle tracé ; le reflet clair de la flaque n'arrive qu'au raccord avec l'étape 4.
- **Pluie autour** : pendant la goutte héroïne, plus de couronnes dessinées et des anneaux très discrets ; l'impact 3D reste le seul événement.
- Tout est piloté par le défilement (temps d'éclaboussure = rainR .60 → .80), donc rejouable à l'envers. La planche d'images (`splashAtlas`, `crownMake`) reste pour les éclaboussures de pluie sur la stèle, en dehors de la séquence.

**Vérifié :** captures Chrome 1440 × 810 jour et nuit (rainR .605 à .75) ; Vitest. **Non vérifié :** performances (maillage de la couronne et tour du jet recalculés à chaque image pendant l'impact), mobile, Safari. Les gouttelettes, petites et transparentes, se voient peu à cette distance.


## L'atelier en deux temps : domaines d'intervention, puis « Mes instruments » (20/11/2026)

Demande d'Adri : l'étape 02 présentait les outils développés, pas assez les prestations. Elle répond maintenant d'abord à « pourquoi travailler avec moi ? ».

- **Premier temps (`#eqA`)** : titre « Ce que je peux construire pour vous », une phrase, puis quatre domaines d'intervention en grille 2 × 2 (numéro, titre, phrase, technologies) : Applications web · Accessibilité numérique · Automatisation & IA · Design systems & front-end. Présentés comme des **capacités** (« des capacités que je mets au service de votre projet ») : rien n'affirme qu'une offre a déjà été réalisée pour un client.
- **Second temps (`#eqB`)** : le titre et le paragraphe existants de l'étape, puis « Mes instruments » (« un petit laboratoire : des outils que j'ai réellement construits »), le lien vers l'inventaire et la carte des outils reliée aux boutons de la montre. La carte, le fil et les boutons n'apparaissent qu'à ce second temps (`eqVis` × `eqAB`) ; la carte se place sous `#eqB`.
- Les deux blocs sont superposés et passent de l'un à l'autre au défilement (grand écran : p .148 → .158 ; écran étroit : .165 → .18). L'atelier dispose d'un peu plus de défilement (`WK_A` : .113 → .155 de la course, pris sur la carte). Menu « Étapes » : arrivée sur les domaines (`data-p` .135). Visite guidée : deux arrêts (domaines, puis instruments). Garde « fantôme » : `#eqA`, `#eqB` ajoutés.
- **Modifiable dans /admin › Profil** (fieldset « Étape 02 « L'atelier » : domaines d'intervention ») : titre, phrase, et pour chaque domaine titre, description, technologies (« · » ou virgules). Champs `loopServicesTitle`, `loopServicesNote`, `loopServices` (modèle, `/api/loop-content` → `servicesHead`, `services`, injection serveur `applyLoopContent`). Vide = textes par défaut (`data/loopServices.ts`, même balisage que `loop.html` grâce à `servicesHtml`, testé dans `tests/unit/loopServices.test.ts`).
- Écran étroit : grille compacte ; la description de chaque domaine et la phrase de « Mes instruments » restent lues par les lecteurs d'écran (place). Vue statique : les deux temps l'un sous l'autre, tout affiché.
- Couleurs par les rôles (`--fg`, `--muted`, `--acc-text`, `--bg`) ; cartes en verre léger sur la photo.

**À faire dans /admin › Profil** : le surtitre de l'étape 02 enregistré en base (« S'équiper · Les outils de développement ») prime sur le texte par défaut ; le mettre à jour.

**Vérifié :** captures Chrome 1440 × 810 et 390 × 844, jour et nuit, aux deux temps ; vue statique ; Vitest 274/274. **Non vérifié :** formulaire de l'admin dans le navigateur (enregistrement réel), parcours clavier complet, lecteur d'écran, Lighthouse.

### Cartes de L'atelier : structure éditoriale (23/11/2026)
Revue design : surtitre « 01 — Domaine » (le `h3`, numéro décoratif), phrase-titre en serif italique (nouveau champ `lead`, éditable dans /admin › Profil, « Phrase-titre » ; un domaine enregistré avant reprend la phrase du domaine par défaut de même titre, `cleanServices`), description, technologies en pied de carte sous un filet. Grille aérée avec paliers de hauteur (≤ 900 px, ≤ 760 px) ; mesuré : la grille ne touche jamais le pied de page en 1920 × 1080, 1440 × 900, 1536 × 864, 1280 × 760, 1366 × 720. Si des domaines sont déjà enregistrés dans /admin, leurs textes priment sur les nouveaux textes par défaut.

### L'atelier devient une vitrine des offres (23/11/2026)
Demande d'Adri : « l'étape 02 doit être une véritable vitrine commerciale des services, pas une présentation des compétences techniques » ; « supprime la partie des outils ».
- **Contenu** : les trois offres du lot L5 (reprises du commit `7020bdd` de `refonte/l0-base`, absent de `dev`), chacune avec une phrase-titre orientée bénéfice : « Des composants accessibles, sans tout réécrire. », « Une accessibilité qui tient dans la durée. », « Savoir où vous en êtes, et par où commencer. ». Titre « Ce que je peux faire pour votre équipe », accroche « Trois offres pour les équipes qui développent en Vue 3 / Nuxt. Pas de grille tarifaire : on en parle d'abord. », lien « Parler de votre besoin » → `/contact`. Technologies retirées des cartes (champ gardé dans l'admin). Une offre impaire prend toute la ligne.
- **« Mes instruments » retiré** : `ATELIER_TOOLS = false` dans `loop.js` (pas de second temps, de carte des outils, d'onglets, de fil, de LED ni de poussoirs actifs, pas de balayage de l'aiguille ni de nom d'outil sur le cadran, étape supprimée de la visite guidée) ; balisage conservé avec `hidden` (`#eqB`, `#eqHud`, `#eqWire`, `#tools`, `#toolLines`), masqué même en vue statique. Les données `TOOLS` / `TOOL_INFO` restent : elles alimentent les fiches projets de la carte. Le menu « Étapes » libelle l'étape « Offres de service ».
- **À faire dans /admin › Profil** : le surtitre enregistré (« S'équiper · Les outils de développement ») et, s'ils ont été enregistrés, les domaines d'intervention priment sur ces textes : mettre le surtitre à « L'atelier · Offres de service » et vider ou remplacer les domaines (trois offres au plus, champ « Phrase-titre »).
- Capsule de la barre de progression masquée sous 900 px (elle recouvrait les cartes).
Vérifié : `npm test` (276/276), captures 1440 × 900 jour et nuit, 1366 × 720, 390 × 844 sans erreur JS ; la grille et le lien ne touchent pas le pied de page. Non vérifié : formulaire admin dans le navigateur, lecteur d'écran, Lighthouse.

### Les quatre offres définitives (23/11/2026)
Contenu fourni par Adri, remplace les trois offres L5 : **01 Applications métier** (prioritaire) « Vos outils, pensés pour votre activité. » ; **02 Automatisation & IA** (prioritaire) « Libérez-vous des tâches répétitives. » ; **03 Sites web & expériences digitales** « Donnez une dimension numérique à votre activité. » ; **04 Qualité & accessibilité numérique** « Des interfaces plus accessibles et durables. ». Titre « Ce que je peux faire pour vous », accroche « Quatre offres, deux priorités… Pas de grille tarifaire : on en parle d'abord. ».
- **Carte** (sobre) : badge « Offre prioritaire », surtitre « 01 — Offre », phrase-titre, description, bouton « Voir les prestations ». Sur écran bas (≤ 760 px), la description est masquée visuellement (lue par les lecteurs d'écran, présente dans la fiche).
- **Prestations, exemples, technologies** : dans un `<details>` (lisible sans JavaScript) ; avec JavaScript, ouverts dans la fiche `#dlgTool` (surtitre « L'atelier · Offre 01 », statut « Offre prioritaire », intitulé « Prestations », action « Parler de votre besoin »).
- **Données** : `LoopService` gagne `priority`, `items` (6 au plus), `examples` (ligne libre) ; modèle Mongo, store, formulaire /admin › Profil (case « Offre prioritaire », « Prestations » une par ligne, « Exemples ou références ») et tests mis à jour. Quatre offres au plus.
- **À confirmer par Adri** : droit de citer « OCTAVE » (offre 04, « Références : expérience OCTAVE… ») et les projets cités en exemples (voir « Décisions en attente » n° 3 de CLAUDE.md). Le surtitre et les offres enregistrés dans /admin priment toujours sur ces textes.
Vérifié : `npm test` (278/278) ; captures 1920 × 1080, 1536 × 864, 1440 × 900, 1366 × 720, 1280 × 760, 390 × 844 sans erreur JS, grille et lien au-dessus du pied de page ; ouverture de la fiche au clic. Non vérifié : parcours clavier complet de la fiche, lecteur d'écran, formulaire admin dans le navigateur.
- **Titre** (23/11/2026, choix d'Adri) : « Ce que je peux construire pour vous. » (cohérent avec le positionnement de développeur indépendant et Cordée). Un titre enregistré dans /admin › Profil prime.
- **Sous-titre** (23/11/2026, choix d'Adri) : « Des solutions numériques conçues pour simplifier votre activité, structurer vos outils et vous faire gagner du temps. » La phrase sur l'absence de grille tarifaire est retirée (elle attirait l'attention sur les tarifs) ; toujours aucun tarif affiché. Un sous-titre enregistré dans /admin › Profil prime.
- **Titre sur une ligne** (23/11/2026, demande d'Adri) : `white-space:nowrap` et taille plafonnée par la largeur de la colonne (`#head2 .eq-a` en conteneur, `min(clamp(24px,2.5vw,36px),6cqi)`) ; mesuré : une ligne, sans débordement, de 1920 × 1080 à 320 × 640 (≈ 26 px sur grand écran, 17 à 21 px sur mobile).
- **Offres prioritaires plus distinctives** (23/11/2026, revue design), sans changer leur taille : filet terracotta de 2 px en haut, bordure plus marquée, léger voile chaud en tête de carte, badge plein (texte `--bg` sur `--acc-text`, ≈ 5,4:1 jour, 6:1 nuit).

### Fiche détaillée des offres : lecture et sobriété (23/11/2026)
Revue design sur la fenêtre `#dlgTool` (bleu nuit, gardée) :
- **A. Monospace en accent seulement** : description (`.lead`) et prestations en Inter ; titre en serif (inchangé) ; surtitre, numéros, statut « Offre prioritaire », technologies et ligne d'exemples ou de références en JetBrains Mono.
- **B. Prestations éditoriales** : `#toolP` devient une liste numérotée `<ol>` (numéros « 01. » terracotta en monospace, filet fin entre les lignes, plus de blocs encadrés qui ressemblaient à des boutons) ; technologies en une ligne « MAKE · PYTHON · API… » (plus de pastilles gravées ni d'animation).
- **C. Fermeture sobre** : cercle fin terracotta `#E26D3B` (≈ 5:1 sur le fond), fond bleu nuit à peine éclairci, croix 14 px, rotation de 90° au survol (aucune sous mouvement réduit) ; plus d'aspect métal 3D.
Le même dialogue sert aux fiches d'outils (désactivés) et aux rares fiches ouvertes depuis la boucle : elles prennent le même style. Vérifié : `npm test` (278/278), capture 1440 × 900 avec survol du bouton de fermeture.

### Offres : apparition et micro-interactions (23/11/2026)
- **Séquence** respectée : les cartes du cadran se ferment au début du glissement du compas ; le compas migre (p .09 → .125) ; le bloc de L'atelier apparaît ; puis les offres entrent en cascade (`#svcList.in`, posé quand `#head2` ≥ 90 % d'opacité et, sur grand écran, `hkMove` ≥ .95).
- **Entrée** : opacité 0 → 1 et translation de 16 px, 550 ms `cubic-bezier(.2,.7,.2,1)`, 100 ms entre les cartes, dans l'ordre 01 → 04. `visibility` hidden tant qu'une carte est invisible (pas de focus clavier dessus). Classe `.done` après 1 s : le survol répond sans délai.
- **Relance** : seulement après être sorti de la section (`#head2` sous 5 %, en avançant ou en revenant) ; un petit défilement ne relance rien.
- **Survol et focus clavier** : −3 px au plus, bordure renforcée (terracotta pleine sur les offres prioritaires), fond un peu plus lumineux, flèche de « Voir les prestations » qui avance de 3 px ; ni zoom ni rotation. Focus clavier : viseur WAYFINDER existant.
- **Mouvement réduit et vue statique** : pas de classe `svc-anim`, cartes visibles d'emblée, pas de translation (seules bordure et fond changent au survol). Sans JavaScript : cartes visibles.
- Uniquement `transform` et `opacity` pour le mouvement ; aucune dépendance. Compas, fonds, structure des cartes, textes et palette inchangés.
Vérifié (Playwright) : bureau 1440 × 900 (cascade 01 → 04, pas de relance au petit défilement, remise à zéro au retour au premier écran puis relance), mouvement réduit (cartes visibles d'emblée), mobile 390 × 844 (même cascade), focus clavier dans la première carte ; `npm test` 278/278.
- **Fiche centrée** (23/11/2026, demande d'Adri) : `dialog:modal{position:fixed;inset:0;margin:auto}` rend le centrage explicite pour toutes les fiches et dialogues de l'accueil, au lieu de dépendre du style par défaut du navigateur (une remise à zéro des marges, comme le préflight de Tailwind, l'annule et colle la fiche en haut à gauche). Mesuré dans Chromium : marges égales à 1920 × 1080, 1440 × 900, 1366 × 720, 1280 × 800 et 390 × 844. Non vérifié : Safari, Firefox (non installés pour les tests).

### Pluie homogène entre les étapes 3 et 4 (24/11/2026)
Demande d'Adri : la pluie de la transition doit être homogène (la séquence goutte, couronne et flaque est gardée telle quelle, choix d'Adri).
- **Volume de pluie** (`rvStep`) : toutes les gouttes ont la même vitesse (58) et la même opacité (.8) ; la largeur est fixe (1,3 px) et la longueur proportionnelle à la distance, donc les traits ont la même taille à l'écran de près comme de loin ; plus d'opacité qui baisse avec la profondeur ; la couche de grosses gouttes floues du premier plan (`RV.near`, 6 à 22 px) n'est plus utilisée.
- **Boîte élargie** : 56 unités au lieu de 42, centrée 34 unités devant la caméra (au lieu de 26), avec plus de gouttes (3 400 / 2 300 / 1 300 selon la qualité) pour garder la même densité sur tout le champ.
- **Gouttes qui tombent sur la stèle** (`rainStep`) : même trait que le volume (1,3 px, même opacité, même longueur à l'écran) au lieu de 1,7 à 1,9 px plus opaques.
- **Ralenti** : plus de grosse larme à moins de 10 unités de la caméra, dans les deux systèmes.
- **Bruine CSS** (`.veil`) : traits identiques (24 px, 1 px, opacité .5) au lieu de longueurs, épaisseurs et opacités aléatoires.
Vérifié : captures de nuit pendant le ralenti et à l'impact (1440 × 900), sans erreur JS ; `npm test` 278/278. Non vérifié : fluidité sur appareil modeste (plus de gouttes calculées).

### Une seule pluie, celle du début, jusqu'aux chaussures (24/11/2026)
Constat d'Adri : trois pluies différentes se succédaient. (1) Sur la stèle, focus sur la goutte : ralenti, les gouttes sont des larmes 3D (même forme et même eau que la goutte héroïne). (2) Quand la flaque se crée : le temps de la pluie repartait à ×1,6, et le même volume repassait en traits plats. (3) Étape 4 : un autre système (petites sphères 6 × 4 d'une couleur unie, étirées en traits). Adri préfère les gouttes du début.
- `heroTS` : après l'impact, la pluie remonte à ×0,3 seulement (avant ×1,6) : elle reste dessinée en larmes 3D jusqu'au raccord.
- Étirement des larmes limité (×2,2 en hauteur au plus, au lieu de ×7) dans le volume (`rvStep`) et dans les gouttes de la stèle (`rainStep`) : plus de bâtons au ralenti partiel.
- Au ralenti, les gouttes lointaines (au-delà des larmes 3D, plus de 70 unités) restent des points, comme au début, au lieu de s'allonger en traits.
- Étape 4 (`dropInit`, `stepDrops`) : larmes (profil tourné : demi-sphère et pointe), eau brillante (`MeshPhongMaterial`, reflets des lumières de la scène), chute ×0,3, à peine étirées, taille ×2 ; le ralenti sous la souris reste.
Vérifié : captures de nuit sur la stèle, pendant la formation de la flaque et à l'arrivée des chaussures (1440 × 900), sans erreur JS ; `npm test` 278/278. Non vérifié : de jour, appareil modeste.

### Offre de l'atelier réécrite (lot L5, 22/11/2026)

Les quatre domaines génériques sont remplacés par **trois offres** (`data/loopServices.ts`, `loop.html`, test `loopServices.test.ts`) : remédiation de composants Vue 3 / Nuxt (correctifs + tests de non-régression) ; garde-fou continu (axe, Playwright en CI) et formation d'équipe ; pré-audit technique de composants ou parcours, **explicitement pas un audit RGAA officiel** (pas de certification d'auditeur). Aucun tarif affiché (testé : ni « € » ni « HT ») ; seule action : le lien « Parler de votre besoin » → `/contact` (`.svc-cta`). `cleanServices` accepte 3 offres au plus ; la 3e carte occupe toute la ligne (`.svc-i:last-child:nth-child(odd)`). Titre : « Ce que je peux faire pour votre équipe ».

**À faire dans /admin › Profil** : les champs `loopServicesTitle`, `loopServicesNote`, `loopServices` saisis en base remplacent ces textes ; les vider ou les mettre à jour. **Non vérifié** : rendu visuel (grille, jour/nuit, mobile), à contrôler dans un navigateur.

### Une seule pluie sur tous les écrans (25/11/2026)
Demande d'Adri : la pluie doit être similaire partout. Avant, elle était dessinée en traits à pleine vitesse (bruine de l'avant-dernier cairn, averse du dernier) et en larmes 3D seulement au ralenti ; le voile CSS ajoutait ses propres traits de bruine.
- `rvStep` et `rainStep` : `kS = 0` en permanence : toujours des larmes 3D (même eau que la goutte héroïne) jusqu'à 70 unités de la caméra, des points au-delà ; plus jamais de traits. Seule la vitesse change selon la scène (normale sur la carte, ralentie pendant la goutte, lente après l'impact et à l'étape 4) ; l'étirement de la larme reste limité (×2,2).
- Voile `.veil` : la couche de traits de bruine (`.veil i::before`) est masquée ; brume et grain restent.
- Étape 4 : mêmes larmes (voir la section précédente).
Vérifié : captures 1440 × 900 de nuit (avant-dernier cairn, dernier cairn, ralenti, flaque, chaussures) et de jour (dernier cairn, chaussures), sans erreur JS ; `npm test` 278/278. Non vérifié : fluidité sur appareil modeste (larmes 3D en instances au lieu de traits, jusqu'à 3 400 gouttes au niveau de qualité le plus haut).

### Pluie : seulement sur le dernier cairn, plus légère, gouttes de l'étape 4 (25/11/2026)
Demande d'Adri : la pluie est sur le dernier cairn et doit être moins importante ; les gouttes décoratives de l'étape 3 reprennent celles de l'étape 4.
- **Seulement sur le dernier cairn** : la bruine de l'avant-dernier cairn est supprimée (`dz = 0` à l'appel de `rainStep` ; `stormK` n'est plus utilisée pour la pluie).
- **Moins dense** : volume de pluie × 0,45 (`rvStep`) ; gouttes sur la stèle 120 à 150 / s au lieu de 240 à 300 (averse à l'arrêt 120 / s au lieu de 240) ; apport pendant la goutte héroïne 18 / s au lieu de 30.
- **Gouttes de l'étape 4** : les gouttes décoratives (volume et stèle) utilisent la larme de `dropInit` (profil tourné, `decoTearGeo`, à l'échelle de la carte) en `MeshPhongMaterial` (bleu `#2A6F8C` opacité .8 le jour, `#CFEFFF` opacité .6 la nuit, comme l'étape 4). La goutte héroïne et ses éclaboussures gardent l'eau réfractive (`RAIN.geo`, `RAIN.mat`).
Vérifié : captures 1440 × 900 (avant-dernier cairn sans pluie, dernier cairn de nuit et de jour, ralenti, flaque, chaussures) sans erreur JS ; `npm test` vert.

### Raccord de fond 3 → 4 invisible (25/11/2026)
Constat d'Adri : le fondu du fond entre la fin de l'étape 3 et l'étape 4 se voyait. Mesure : la carte peint son ciel avec le dégradé `#sky2` (table `SKY` / `SKYL`), alors que le ciel de l'étape 4 est le fond uni `#hback` (`--hero-top`) vu à travers la scène ; au raccord (fenêtre courte p .5338 → .5395), le ciel passait de `#14151E` à `#303345` la nuit et d'un gris neutre `#E2E2E0` à `#DFD3C7` le jour.
- `updateSky` : pendant l'élargissement de l'onde en flaque (`rainR` .64 → .90, juste avant le raccord), `#sky2` s'efface et laisse voir `#hback` ; au raccord, les deux ciels sont identiques (nuit `#313446` → `#2F3346`, jour `#DED0C3` → `#DFD1C4`, écart ≤ 3 par canal). Le changement de couleur se fait progressivement, pendant que l'onde s'élargit.
- Le sol était déjà proche (écart ≤ 5 la nuit). Restent les différences propres aux deux scènes (forme de la flaque, relief du sable), hors du fond.
- Si `--hero-top` change, le ciel de fin de carte suit automatiquement.
Vérifié : mesures de couleur sur captures 960 × 600 de p .525 à .542, jour et nuit, sans erreur JS ; tests verts.

### Sol 3 → 4 : fondu enchaîné réel (25/11/2026)
Demande d'Adri (rôle de web designer) : améliorer la transition du sol entre les étapes 3 et 4.
- **Cause de la bascule** : sans `z-index`, une scène en fondu (opacité < 1) forme un bloc d'empilement de niveau 0 ; l'étape 4 passait donc *sous* le canvas de la carte (`#parcCanvas`, z 1) pendant tout son fondu, puis apparaissait d'un coup quand la carte s'effaçait (p .5372). Le commentaire « l'étape 4, qui est au-dessus » n'était vrai qu'une fois son opacité à 1.
- **Correction** : `#s3{z-index:2}`, `#s4{z-index:3}` (ordre des étapes conservé ; étapes 1 et 2 inchangées pour ne pas toucher à la plongée dans le cadran).
- **Fondu enchaîné long et doux** : l'étape 4 apparaît par-dessus la carte de p .5251 à .5345 (`sm`, pendant la fin de l'élargissement de l'onde, `rainR` .76 → .91) au lieu de .5338 → .5372 en linéaire ; la carte s'efface ensuite, cachée derrière. Les ciels étant identiques (section précédente), seul le sol se transforme : le sable plat prend son relief et l'ovale d'eau devient la flaque irrégulière avec ses anneaux.
Vérifié : captures de p .526 à .538, jour et nuit (fondu progressif du sol), bivouac (étape 5) toujours au-dessus ; tests verts. Limite : pendant le fondu, la stèle nette de la carte et la stèle floue de l'étape 4 se superposent brièvement.

### Raccord 3 → 4 : même image des deux côtés (25/11/2026)
Revue d'Adri (« fluide, très propre, digne d'un Awwwards ») : la pluie changeait d'intensité, le sol différait légèrement, le cairn passait de la présence de la flèche à sa disparition. Principe retenu : le fondu enchaîné ne se fait qu'entre deux images identiques en cadrage, en ciel, en stèle et en pluie ; seule la matière du sol se transforme.
- **Cadrage atteint avant le fondu** : `HERO_D` [.68, .90] → [.62, .76] : la caméra, le zoom, la taille de l'ovale d'eau et la stèle floue atteignent le cadrage exact de l'étape 4 à `rainR` .76, juste avant le fondu (.76 → .91).
- **Stèle** : image floue à pleine opacité (`HERO_BO` 1, comme le fond de l'étape 4) ; la stèle nette a fini de s'effacer avant le fondu.
- **Flèche, anneaux, halo** : effacés dès le début de la séquence de la goutte (`rainR` .05 → .15) ; à l'arrêt sur le dernier cairn, la flèche reste (repère de navigation).
- **Pluie** : celle de la carte s'efface exactement pendant le fondu (`rvStep`, débit et opacité des gouttes × `1 − sm(.76, .91, rainR)`), celle de l'étape 4 apparaît avec la scène ; densité de l'étape 4 ramenée à 80 / 56 / 32 gouttes ; larmes de la carte à la taille de celles de l'étape 4 (× .6), légère teinte propre (`emissive`) ; plus de points lointains (ils formaient une bande à l'horizon) ; plus de traits 2D « pluie fine » dans l'étape 4 quand la 3D est là.
- **Eau** : la nuit, reflet de ciel et point de lumière de l'ovale atténués (`uSky` `#1E2130`, `uSpk` .22) : l'eau de la carte est sombre comme la flaque de l'étape 4.
- **Bandeau ALT** : arrive après le raccord (`--hudk`, p .545 → .565), pour ne pas ajouter un mouvement pendant le fondu.
Vérifié : captures de p .481 à .548, jour et nuit (cadrage, stèle et ciel identiques au début du fondu ; seuls le relief du sable et la forme de la flaque se transforment) ; tests verts. Non vérifié : à vitesse réelle sur un vrai écran (les captures sont des images fixes).

### Raccord 3 → 4 : une seule pluie pendant le fondu (26/11/2026)
Revue d'Adri : le ralentissement de la pluie de l'étape 4 sous la souris entrait en conflit avec la pluie de l'étape 3, et les gouttes n'avaient pas la même couleur.
- **Ralentissement au curseur** (`stepDrops`) : son poids est multiplié par `entryK²` (arrivée des chaussures, p .541 → .575). Pendant le fondu avec la carte, les gouttes de l'étape 4 tombent au même rythme que celles de la carte ; l'interaction arrive ensuite, progressivement.
- **Couleur** : l'éclairage de l'étape 4 est plus fort que celui de la carte ; la teinte de base des larmes y est donc plus sombre (jour `#1F536A` + émissif `#0A2430`, nuit `#7A909E` + `#12181C`, opacité .8 / .6 comme la carte). Mesure à l'écran (médiane des pixels de gouttes) : jour carte (103, 153, 174) / étape 4 (108, 163, 183) ; nuit (104, 120, 133) / (110, 116, 128).
Vérifié : captures jour et nuit avec la souris au centre pendant le fondu, tests verts. Non vérifié : à vitesse réelle.

### Raccord 3 → 4 en un seul geste, coupe sur l'action (26/11/2026) — geste unique retiré le même jour, voir « Du sommet au reflet »
Conseils de web design validés par Adri (points 4 et 1) : ne plus laisser le visiteur s'arrêter au milieu du fondu, et placer la coupe dans le mouvement.
- **Un geste = tout le raccord** (bloc « Raccord 3 → 4 en un seul geste » dans `loop.js`) : à partir de l'impact de la goutte héroïne (`XA` = p .5152, `rainR` .60), un cran de molette ou un glissé du doigt vers le bas lance `cinematicTo(XB)` (p .5405, étape 4 seule, juste avant l'arrivée des chaussures) en 1,6 s ; vers le haut, retour à l'impact en 1,2 s. Pendant l'animation, la traîne d'inertie est absorbée ; un geste inverse repart dans l'autre sens.
- **Filet** : si le défilement s'arrête dans le raccord par un autre moyen (clavier, barre de défilement, geste interrompu), il se termine 160 ms plus tard dans le sens du dernier mouvement. Aucune touche n'est interceptée.
- **Coupe sur l'action** : le fondu est resserré et tombe au milieu de l'animation, là où elle va le plus vite (éclaboussure et ondes encore en cours) : étape 4 p .5251 → .5300, carte .5300 → .5318, ciel de la carte et pluie de la carte `rainR` .76 → .84.
- Rien pendant la visite guidée, en vue statique, ni avec une fenêtre ou un menu ouvert ; sous `prefers-reduced-motion`, `cinematicTo` saute directement (coupe franche).
Vérifié (Chromium, 960 × 600) : un cran depuis p .515 → p .5405 en ≈ 1 s de défilement visible ; un cran inverse → p .5146 ; arrêt forcé à p .522 → terminé à .5405 ; aucune erreur ; tests verts. Non vérifié : pavé tactile réel (inertie longue), écran tactile réel, ressenti à vitesse réelle.

### Transition 03 → 04 « Du sommet au reflet » (26/11/2026)
Brief d'Adri : passer « de ce que je construis à la personne qui a parcouru le chemin », sans nouvel univers et sans rien retirer de la 3D (pluie, goutte, flaque et son reflet, chaussures). Ce qui change :
- **Le scroll pilote tout** : le bloc « un geste = tout le raccord » (`cinematicTo` 1,6 s, inertie absorbée, achèvement automatique) est **retiré** (validé par Adri). On peut s'arrêter, remonter, revenir à l'étape 3 librement.
- **Bascule du miroir** (remplace la brume le même jour, demande d'Adri : « la carte et le dernier cairn se renversent dans la flaque : le haut devient le reflet, et l'étape 4 apparaît à l'endroit. Pas de coupe. ») La charnière est la **ligne d'eau** = bord lointain de la flaque de l'étape 4 à l'écran (`SHOE.waterline()`, avec profondeur et largeur de la flaque). La goutte héroïne est gardée : la bascule part de l'impact (choix d'Adri). Trois temps, tous pilotés par le défilement et réversibles :
  1. p .521 → .525 : l'étape 4, déjà opaque sous la carte, monte du bas de l'écran jusqu'à la ligne d'eau (masque linéaire sur `#s2`). Seul le sol change, les deux images coïncident.
  2. p .525 → .535 : la moitié haute de la carte (ciel, pluie, cairn flou) pivote autour de la ligne d'eau (`#s2` passe au-dessus de `#s3`, `perspective` + `rotateX` 0 → 180°, ease in-out) ; le haut part en profondeur. À 90°, la carte est sur la tranche et un trait de lumière marque la surface (`#xline`, jetons `--xline` jour/nuit). Ensuite, son revers se couche sous la ligne, renversé : c'est le reflet. Il se tasse (`scaleY` jusqu'à la profondeur de la flaque) et se resserre dans l'ovale (masque radial), pour que le cairn retourné tombe dans l'eau.
  3. p .531 → .548 : le reflet se pose à 65 %, tient jusqu'à l'arrivée de la basket (.541), puis se fond dans l'eau 3D (carte retirée à .548).
  Le canvas de la carte continue d'être rendu pendant la bascule : la pluie et les ondes de l'impact bougent dans le miroir. Sous `prefers-reduced-motion` : ancien fondu enchaîné (étape 4 .5251 → .5300, carte .5300 → .5318), sans trait. Vue statique : rien.
- **Message** (`#xmsg` dans `#s3 .pwrap`, après le titre dans le DOM) : libellé mono « 03 → 04 · Des réalisations à la rencontre » (`--exp-meta`) et citation serif italique (`--exp-ink`), halo comme le titre. Opacité `--xq-k` = `sm(.536,.547,p) × (1 − sm(.566,.577,p))`, montée de 14 px ; `visibility:hidden` hors de la fenêtre ; s'efface avant le titre de l'étape 4 (`--h3k` .578 → .6). Texte HTML, jamais focalisable. En vue statique : paragraphe sous le titre de l'étape.
- **Cartes** Le Randonneur / Le Carnet : icône décorative (`.pc-ico`), titre serif, phrase du brief (« Mon parcours, mes expériences et mes valeurs. » / « Mes aventures, mes découvertes et mes réflexions. »), bouton rond 44 px (flèche, nom accessible « Ouvrir le profil : Le Randonneur » / « Ouvrir le carnet : Le Carnet »). Ordre du DOM inchangé (titre → bouton → phrase), ordre visuel par `order`. Sur grand écran, visibles dès que le titre est posé (`peek` à `l > .22`, avant `.8`) : le survol n'est plus nécessaire ; sur téléphone, toujours en fin de scène (sinon elles couvrent la chaussure), les repères Profil / Carnet restent touchables avant. Destinations inchangées (`openProfile` / `openCarnet`, `stomp`).
- **Survol / focus** : titre souligné (trait qui s'étire), phrase au contraste du titre, flèche +2 px. « Le Randonneur » : le reflet des chaussures devient plus net (`mirMats`, opacité `MIR_A × (1 + .65 × hv)`) et le contre-jour s'éclaire (`rimL` × 1,35) ; plus d'ondes de ce côté. « Le Carnet » : ondes plus fréquentes et plus marquées (comportement existant, gardé de ce seul côté). Rien de tout cela sous mouvement réduit (ondes coupées, transitions nulles).
- **Compas** : inchangé. Il quitte l'écran pendant la plongée de l'étape 2 ; sur la carte ne reste que la pointe nord de l'aiguille, qui s'efface déjà avec la pluie (`rainR` .05 → .15). Rien à réduire ni à ajouter à l'étape 4.

**Vérifié** (Chromium, 1440 × 900 jour et nuit, 390 × 844 tactile, mouvement réduit) : bascule image par image (p .518 → .55 : montée de l'eau, carte sur la tranche, cairn retourné dans la flaque, fondu dans l'eau 3D), message et scènes jusqu'à .62 et retour ; arrêt à mi-fondu (p .531) : la page reste où on l'a laissée ; survol des deux zones ; Tab arrive sur « Ouvrir le profil : Le Randonneur » ; pas de défilement horizontal ; vue statique (message + cartes) ; aucune erreur console ; tests 290/290. **Non vérifié** : pavé tactile et écran tactile réels, Lighthouse, lecteur d'écran, contraste mesuré du message sur le fond de la flaque (fond variable : halo `::before` comme le titre), fluidité de la bascule sur une machine modeste (deux scènes WebGL rendues pendant ≈ 3 % du défilement, comme l'ancien fondu), Firefox et Safari (masque composé `mask-composite` / `-webkit-mask-composite`).

### Transition 3 → 4, passe P0 + P1 (26/11/2026)
Audit rendu image par image (luminosité du bandeau haut, 13 captures de p .545 à .665) puis corrections par lots.
- **P0 (commit e353ce5)** : le ciel de la nuit monte progressivement avant le raccord (`.veil::before`, jetons `--veil-sky` jour/nuit, variable `--veil-sk` posée par `veilSet`, p .50 → .5338) ; le plus gros saut de luminosité entre deux images passe de 27 à 9. Le titre de la carte disparaît avant la chute (classe `hhd` sur `#s2`, `rainR > HERO_A[0] - .08`).
- **P1, couronne** : l'éclaboussure est 1,35 × plus grande (`spl.scale`), la lame a une épaisseur (second voile `crown2`, 0,9 × en largeur et 1,04 × en hauteur sur la même géométrie), 28 gouttelettes au lieu de 16 (`NSD`).
- **Trapèze clair (identifié et atténué)** : il venait de la bascule du miroir (`S[1]`, `rotateX` + `scaleY`, bloc `FLIP` de `update()`) : en tournant, les bords du calque de la carte se voyaient comme un trapèze. Le masque de `S[1]` est resserré (ovale 40 % → 88 % au lieu de 62 % → 100 %, `er` démarre à p .526 au lieu de .531) et un fondu du haut de l'image (`e × H × .5`) estompe le bord retourné, comme un reflet qui s'efface avec la distance. Il reste un éclair de bord visible sur 1 à 2 captures de la rotation (p ≈ .636) ; masquer le plan de sable de l'étape 4 ou le `.veil` n'y changeait rien.
- **Non fait** : reflet net de la stèle dans la flaque (remplace la stèle floue), bord de flaque en sable mouillé, mode jour, vidéo (P2).
- **Vérifié** : nuit uniquement, Chrome avec rendu logiciel, 289 tests unitaires. **Non vérifié** : mode jour, e2e/axe, Lighthouse, mouvement réduit.

- **Bascule du miroir retirée (26/11/2026, demande d'Adri)** : `FLIP = false` dans `update()` (`assets/loop/loop.js`) : retour au fondu enchaîné 3 → 4 (celui de « mouvement réduit »), sans rotation 3D du calque de la carte ni trapèze. Le code de la bascule reste en place ; `FLIP = !staticMode && !reduce` la rétablit.

- **Éclaboussure 3D retirée (26/11/2026, « pas naturelle »)** : `HERO_SPLASH = false` (`assets/loop/loop.js`) : à l'impact, plus de couronne, de gouttelettes ni de jet ; la goutte laisse l'ovale d'eau et ses ondes (shader). Le code reste en place ; `HERO_SPLASH = true` le rétablit (la couronne agrandie du lot P1 est alors de retour).

- **Lot 1 de l'audit v2 : le vide de la nuit (26/11/2026)** : le voile de ciel (`--veil-sk`, `veilSet`) démarre avec l'apparition de la goutte (p .484, courbe `ease`) au lieu de p .50, et monte pendant toute la chute : le haut de l'image passe de 18 à 45 de luminosité en 5 captures, au lieu de rester à 20 puis de sauter. La goutte n'est plus sur un fond uni. Le trait cyan vu vers f .549 n'est pas un défaut : c'est la tête de la trace GPS (`heroTrace` l'efface de p .485 à .490) ; sa couleur bleue reste hors charte en jour, à examiner. Reste de l'audit v2 : impact (lot 2), bord de flaque et reflet de la stèle (lot 3).

- **Lot 2 de l'audit v2 : l'impact (26/11/2026)** : sans éclaboussure, l'impact devient une chaîne de cause à effet sobre. (1) La goutte s'écrase dans l'eau (`q` dans `heroStep`, fenêtre `IMP_PRE` / `IMP_END` autour de `HERO_C[0]`) : elle s'aplatit en dôme, s'arrondit, s'enfonce au ras du sol et se fond. (2) L'onde part du point de contact (`uRp`) avec des anneaux plus marqués (`uRa` × 1,45 la nuit). (3) Une seule perle de rebond (`heroBead`, une larme de la pluie réutilisée via `sDrops`, 1 instance) monte d'environ un diamètre de goutte et retombe dans l'onde. Rien de tout cela ne s'exécute avec `HERO_SPLASH = true` (la perle laisse la place à la couronne). Non fait : la goutte qui naît de l'arête de la stèle (changement de chorégraphie de caméra, déjà écarté le 19/11 pour les proportions).

### La goutte tombe directement dans la flaque de l'étape 4 (27/11/2026)
Demandes d'Adri : « la goutte solitaire doit directement se jeter dans la flaque de l'étape 4. On oublie la création de la flaque. » puis « le sol doit être directement celui de l'étape 4 lorsqu'on le voit ».
- **Plus de flaque créée sur la carte** (`heroStep`) : ni écrasement de la goutte (`q` = 0), ni perle de rebond, ni onde (`uRp`, `uRa`), ni sable mouillé ni ovale d'eau (`uWet`, `uWa`). Le code du lot 2 (écrasement, `heroBead`) est conservé, il n'est plus appelé.
- **Plus de recul sur la carte** (`HERO_D` repoussé à .95 → 1) : la caméra de la carte reste en gros plan sur la goutte qui tombe ; entre p .497 et .505, on ne voit que le ciel, la pluie et la goutte, jamais le sable de la carte. Le ciel de la carte s'efface plus tôt (`rainR` .28 → .40).
- **Raccord en gros plan** (`draw`, `DRP`) : étape 4 p .5020 → .5045, carte .5045 → .5060 (avant : .5251 → .5318).
- **Le recul se fait dans l'étape 4** (`SHOE.closeUp(k, y)`) : sa caméra part d'un gros plan sur la goutte (même position relative que la caméra de la carte, divisée par `HERO_MS`, champ `CLOSE_FOV` 18°) et recule jusqu'au cadrage de repos (p .505 → .519, regard sur la goutte au début : `k²`). Le sol qu'on découvre est donc celui de l'étape 4 (sable en relief, flaque). Les zones Profil / Carnet restent calculées sur le cadrage de repos (`resize` n'applique pas le gros plan).
- **Goutte jumelle** (`SHOE.heroDrop`, larme ronde à col court, taille .17, verre clair le jour, verre sombre la nuit comme celle de la carte) : part de `HDROP_Y` 4,2 au raccord et tombe en t² jusqu'à l'eau (p .502 → .5255) ; au contact, l'impact existant de la flaque (`impact` : ondes, gerbe, son). Piloté par le défilement : remonter fait remonter la goutte, sans impact.
- Mouvement réduit et vue statique : inchangés (pas de goutte, ancien fondu). La bascule du miroir reste désactivée (`FLIP = false`).

- **Reflet de l'aiguille du compas dans la goutte** (même jour, demande d'Adri : « pour garder un lien ») : l'aiguille du cadran (nord cuivre `--needle-1`, sud ardoise `--needle-3`, pivot clair ; couleurs jour/nuit dans `NDL_C`) est placée derrière le spectateur et réfléchie par la goutte (`NDL_REFL_GLSL`, `ndlRefl` : vecteur réfléchi en espace vue → coordonnées de sphère), donc petite, courbée par la goutte, et elle glisse avec sa surface. Mêmes fonction et couleurs pour la goutte de la carte (`dMat`, uniformes `uNdN`, `uNdS`, `uNdK`, `uNdA`, `uNdC`, `uNdZ`) et pour sa jumelle de l'étape 4 (Phong + `onBeforeCompile`). Sur la jumelle, centre `uNdC` (.52, .36) et taille ×1,6 : sa courbure est différente, et sans ce réglage la moitié nord tombait sur le cône de la larme. Léger balancement de l'aiguille (±4°), aucun sous mouvement réduit. Le reflet spéculaire de la jumelle est adouci pour ne pas couvrir l'aiguille.

- **Les deux gouttes coïncident** (même jour, « fais coïncider la goutte de l'étape 3 et 4 ») : la carte expose `PARC.heroLink()`. Il renvoie la pose de sa caméra dans le repère de la goutte (groupe `G`, ÷ `HERO_MS`), sa focale, la position, l'échelle et la rotation de la goutte, ainsi que sa matière `dMat`. L'étape 4 :
  - pose sa caméra exactement là (`SHOE.closeUp(k, L, y)`) ;
  - dessine la goutte avec la même géométrie (sphère `HERO_R`) et le même shader (copie de `dMat`, uniformes recopiés à chaque image, aiguille comprise ; réfraction sur le fond de page `uBgC`, ce que voit aussi la goutte de la carte devant le ciel CSS).
  Au fondu (p .502 → .506), c'est donc la même goutte, au même endroit et à la même taille. Ensuite (p .5062 → .522), la caméra de l'étape 4 recule en gardant la goutte dans le cadre (regard sur la goutte jusqu'à 80 % du recul), et la goutte tombe (`y × (1 − t^1,15)`, jusqu'à .5255) dans la flaque. La paire de chaussures, qui attend au-dessus du cadre avant son entrée, est masquée pendant le gros plan (sinon elle passait devant la caméra). La goutte Phong et son reflet ajusté (`uNdC`, `uNdZ`) sont remplacés par cette copie exacte.

- **Une seule pluie au raccord** (même jour, limites corrigées) : la pluie de la carte (débit, larmes `RAIN.dmat`, volume `rvStep`) s'éteint juste avant le fondu (`rainR` .33 → .385, avant .76 → .84), et celle de la flaque (`dropMesh`) ne revient qu'avec le recul (`sm(.35, .9, closeK)`). Pendant le fondu, la goutte héroïne est seule dans les deux images, donc aucune goutte ne change de place.
- **Goutte lisible en s'éloignant** : la jumelle prend peu à peu la couleur des larmes de la flaque (`uFlat` → `uRain`, mêmes teintes que `dropMesh` ; jour .78, nuit .45, selon le recul), avec un liseré ardoise renforcé de jour. Avant, sa réfraction d'un ciel clair la rendait invisible une fois petite.

**Vérifié** (Chromium, 1440 × 900 jour et nuit, 390 × 844, mouvement réduit) : captures p .497 → .545 (gros plan sans sol, raccord, recul sur le sable de l'étape 4, chute, ondes dans la flaque), aucune erreur console, tests 290/290. **Non vérifié** : chute et impact en défilement réel continu (les captures sautent d'un point à l'autre), son de l'impact, trackpad et écran tactile réels, Lighthouse. 

### 04 → 05 : le reflet de l'aiguille devient le chemin (27/11/2026)

Mise en scène proposée : l'aiguille du compas reste le fil conducteur mais change de rôle. En 04 elle se reflète dans la flaque et indique une direction ; au passage, la flaque se calme, l'aiguille pivote et son reflet devient un trait lumineux qui sort de l'eau ; en 05, ce trait devient le chemin qui monte vers un cairn.

- **Reflet de l'aiguille (SHOE, `buildPath` / `stepPath`)** : losange à plat à l'avant gauche de la flaque (`NP0`), nord cuivre / sud ardoise (`NDL_C`, mêmes couleurs que l'aiguille du compas et que son reflet dans la goutte), légèrement troublé par l'eau. Présent pendant toute l'étape 4, discret (opacité .5 nuit / .62 jour), sous la paire.
- **Transition (`x45 = sm(.735, .79, p)`, passé par `SHOE.toPath`)** : la flaque se calme (plus d'ondes au repos ni de gouttes `rainRipple`, pluie effacée, reflet net), les deux cartes se retirent (plus de `peek` ; elles restent au survol / focus), l'aiguille pivote lentement vers l'arrière gauche (`TRD`), puis un trait part de sa pointe nord et s'allonge sur 38 unités jusqu'à l'horizon (ruban sur le sol, hauteur lissée de la berge et des dunes, sans le grain fin qui le faisait zigzaguer).
- **Fondu 04 → 05** : le bivouac (au-dessus, z 3) arrive pendant que l'étape 4 reste pleine (`#s4` .785 → .81, `#s3` s'efface .798 → .815). Avant : `#s3` .77 → .81 et `#s4` .78 → .82, d'où un creux sombre au milieu. Vue statique et mouvement réduit : anciennes fenêtres.
- **Chemin et cairn (CAMP, `buildPath` / `stepPath`)** : ruban lumineux du premier plan gauche jusqu'à une butte de sable derrière le foyer (`MND`), en passant entre les pierres, puis un cairn de cinq pierres (mêmes pierres et granite que le foyer) avec un halo discret. Il se dessine à l'arrivée (l 0 → .28), puis s'atténue (× .6) pour laisser la place au formulaire. Couleurs `NDL_C` (cuivre de nuit, cuivre foncé de jour), mélange normal dans les deux thèmes.
- **Mouvement réduit / vue statique** : pas d'animation ; reflet fixe dans la flaque, chemin déjà tracé au bivouac.
- **Rien de retiré** : pluie, paire, reflets, stèle floue, feu, montre, gamelle, bûches inchangés.

**Vérifié** (Chromium) : 1440 × 900 nuit et jour (p .70 → .88 : reflet, calme, pivot, trait, fondu, chemin et cairn), 390 × 844 nuit, mouvement réduit ; aucune erreur console ; 290/290 tests.
**Non vérifié** : défilement continu réel, vrai téléphone, Lighthouse. **Limites** : sur téléphone, les cartes de l'étape 4 restent affichées (règle mobile existante) et cachent la plus grande partie du trait ; le trait de 04 et le chemin de 05 ne se superposent pas exactement à l'écran (deux scènes, deux caméras), le raccord se fait par la direction (arrière gauche) et le fondu.

### Fermer la boucle : l'aiguille reprend le cap de départ (27/11/2026)

À la fin de l'étape 05, quand le compas revient (zoom arrière p .95 → 1, avant le retour en haut de page), l'aiguille ne s'arrête plus simplement au nord : elle **part de la direction du chemin** (315° NO, `CAP_FROM`, la direction du trait 04 → 05) et **revient à sa position de départ, 000° N** (`updateCompass` : cible `CAP_FROM × (1 − ease(sm(.974, .989, p)))`, même ressort que d'habitude, donc un léger dépassement avant de se caler). La lecture du cadran défile en direct (« 347° NNO » → « 000° N »).

- **Cap retrouvé** (p ≥ .989) : le bas du cadran repasse de « 05 LA PROCHAINE CORDÉE » à « 01 LE CAP » (l'écran qu'on retrouve après le retour en haut), une onde cuivre unique part du centre du cadran (`drawWarp`, pilotée par le défilement, `NDL_C`), et le texte de fin `#hint` dit « Retour au cap de départ » puis « Cap retrouvé · la boucle se referme » (avant : « Encore un pas : la boucle se referme »).
- Le pointeur ne reprend l'aiguille qu'une fois le cap retrouvé (p > .992).
- **Mouvement réduit** : pas de balayage ni d'onde (aiguille au nord, comme avant). Vue statique : inchangée (« Recommencer l'aventure »).

**Vérifié** (Chromium) : 1440 × 900 nuit et jour (p .965 → .994), 390 × 844, mouvement réduit ; aucune erreur console ; 290/290 tests. **Non vérifié** : défilement continu réel, vrai téléphone. **Limite existante** : sur téléphone, le texte de fin `#hint` chevauche la ligne « ALT · heure · météo » (déjà le cas avec l'ancien texte, plus long).

### Une seule promesse : front-end + accessibilité (27/11/2026)

Constat : l'onglet et les métadonnées disent « développeur front-end · Vue 3, TypeScript, accessibilité », mais le hero affichait « Créateur d'application » et L'atelier ouvrait sur « Applications métier / Automatisation / Sites web ». Décision d'Adri : une seule promesse, front-end + accessibilité ; les offres métier en second.

- **Code (défauts)** : `data/loopServices.ts` (et `loop.html`, régénéré par `servicesHtml`) : 01 **Interfaces front-end Vue 3 & TypeScript** (nouvelle, remplace « Sites web & expériences digitales », mêmes exemples Hello Stay / Runfit Advisor + la mission DGFiP) et 02 **Qualité & accessibilité numérique** portent le badge « Offre prioritaire » ; 03 Applications métier et 04 Automatisation & IA suivent, sans badge (textes inchangés). Phrase d'introduction : « Mon cœur de métier : des interfaces front-end accessibles. Sur cette base, des applications métier et des automatisations pour votre activité. » Accroche du hero par défaut (`loop.html`, `data/loopTexts.ts`) : « Je développe des interfaces Vue 3 et TypeScript accessibles (RGAA, WCAG), de la maquette à la mise en production. » Le surtitre par défaut était déjà « Adrien Neyron · Développeur front-end Vue 3 · Accessibilité RGAA ».
- **Base (/admin › Profil)** : les textes saisis l'emportent sur ces défauts. En production le 27/11/2026 : surtitre du hero « Adrien Neyron · Createur d'application », accroche « Conception d'expériences numériques… », surtitre de L'atelier « S'équiper · Les outils de développement ». Les vider (ou les retaper) dans /admin › Profil pour que la promesse soit la même partout ; les offres ne sont pas saisies en base (`services: []`), les défauts s'appliquent.

**Vérifié** : L'atelier à 1366 × 720 et 390 × 800 (ordre, badges, une ligne par badge), 290/290 tests. **Non vérifié** : le hero avec les nouveaux défauts (la base de développement porte les mêmes textes saisis que la production).

### Défilement : amortissement, équivalence des entrées, aimantage doux (27/11/2026)

Audit : vérifier l'inertie, l'absence de sauts aux changements d'étape, l'équivalence molette / clavier / tactile, et ajouter un aimantage doux sur les étapes.

**Constats (mesurés, 1440 × 900, page de 15 300 px)**
- Lissage de la progression (`frame`) : exponentiel, indépendant de la cadence d'images, mais son taux basculait d'une image à l'autre de 9/s à 20/s au début et à la fin d'une transition animée.
- Continuité : aucun saut de position ; la progression avance seulement plus vite dans la plongée dans le cadran (table `WK_*`, voulu depuis le 18/11/2026).
- Carte : molette et doigt avançaient d'un cairn par geste, **le clavier non** (flèche = 40 px, on restait sur le même cairn ; Page suivante passait d'un cairn à l'autre par hasard de distance).
- Aucune étape aimantée : on pouvait s'arrêter n'importe où.

**Changements (`loop.js`)**
- **Amortissement uniforme** : le taux `pRate` glisse vers 20/s pendant une transition et revient à 9/s en douceur (constante 6/s), plus de bascule.
- **Clavier = molette sur la carte** : flèches haut / bas, Page précédente / suivante, Espace (Maj+Espace en arrière) avancent d'un cairn par appui, avec le même verrou (`wheelGate`, `LOCK_MS`) ; rien dans un champ, sur un bouton pour Espace, dans un panneau qui défile, ni aux deux bouts de la carte (le défilement normal reprend).
- **Aimantage doux, directionnel** : 180 ms après l'arrêt du défilement (quelle que soit l'entrée, y compris la barre de défilement et l'inertie du doigt), si l'étape **qui est devant** (dans le sens du dernier geste) est à moins de 0,4 × la hauteur d'écran, la page glisse jusqu'à elle (ease-out, 300 à 650 ms). Étapes : haut de l'accueil, L'atelier (.135), chaque cairn, Le parcours (.67), La prochaine cordée (.845). Jamais en arrière (une version symétrique, essayée d'abord, ramenait chaque cran de molette ou chaque flèche à l'étape quittée) ; pas d'aimant dans les 3 % de fin (reboucle), sous mouvement réduit, en vue statique, pendant la visite guidée, une fenêtre, un menu, doigt posé ou bouton de souris enfoncé ; un nouveau geste (molette, doigt, touche de défilement) interrompt le glissement.

**Vérifié** (Chromium, `scr.mjs`) : 8 crans de molette et 8 flèches depuis L'atelier avancent librement (plus de retour forcé) ; sur la carte, molette, flèche, Page suivante et geste tactile synthétique donnent la même suite de cairns (un par geste) ; aimant : arrêt 250 px avant « Le parcours » en descendant → posé sur l'étape, 250 px après en remontant → posé, 250 px après en descendant ou 700 px avant → libre ; 290/290 tests ; aucune erreur console. **Non vérifié** : vrai pavé tactile (inertie macOS longue), vrai téléphone, lecteur d'écran (les touches fléchées ne sont interceptées que hors champs et hors panneaux défilants).


## 03 → 04 : l'aiguille prisonnière de la goutte (30/11/2026)

Demande d'Adri : après le dernier cairn, la trace se poursuit avec l'aiguille, qui se fait emprisonner par une goutte, puis tombe dans la flaque (inspiration : image « Profil Cordée · Compas dans une goutte d'eau »). Cohérence gardée : même aiguille que le cadran (nord cuivre, sud ardoise, pivot ivoire, couleurs `NDL_C` = `--needle-1` / `--needle-3`), même cuivre que la trace, même goutte héroïne, même raccord vers l'étape 4.

**Déroulé** (`rainR`, piloté par le défilement, réversible) :
1. **.12 → .14** : le triangle de la trace (`ball`) s'efface ; une aiguille en volume (`dropNeedle()`) prend le relais au bout de la trace (`curve.getPointAt(1)`).
2. **.13 → .31** (`NDL_FLY`) : elle file en laissant un sillage cuivré lumineux (la trace continue) : grande courbe qui s'élève et s'écarte, puis spirale d'un tour un quart qui se resserre autour de la goutte (`ndlPath`, `NDL_SPLIT` = .8). La pointe nord suit le trajet. Taille constante à l'écran pendant le vol. La caméra suit à moitié l'aiguille, puis revient sur la goutte.
3. **.28 → .31** (`NDL_CAP`) : capture. L'aiguille se fige au centre de la goutte, face à nous, avec une oscillation amortie de boussole qui cherche le nord ; la goutte frémit. Le sillage s'éteint (.31 → .37).
4. La goutte tombe (inchangé) ; au fondu vers l'étape 4, la goutte jumelle (`SHOE.heroDrop`) porte la même aiguille (pose transmise par `heroLink().n`) jusqu'à la flaque, où l'impact existant l'efface.

**Choix techniques** : l'aiguille est dessinée par-dessus la goutte (sans test de profondeur) et retirée de la passe de réfraction : la réfraction en loupe inversée la déformait en taches. Le reflet peint de l'aiguille dans la goutte (`NDL_REFL_GLSL`, 27/11) est coupé (`uNdK = 0`) puisque l'aiguille est réellement dedans. Sillage : ruban face caméra recalculé à chaque image pendant le vol seulement (240 points, resserrés vers la tête et la spirale), additif de nuit, normal de jour.

**Vérifié** : captures 1440 × 900 jour et nuit et 390 × 844 nuit, de p .484 à .527 (vol, spirale, capture, chute dans la flaque) ; aucune erreur ; coût JS de l'aiguille ≈ 0,1 ms par image ; cadence comparée avec / sans aiguille (3 essais chacun) : pas d'écart au-delà du bruit de mesure du navigateur de test (12 à 56 images/s selon les essais) ; tests unitaires.

**Non vérifié** : vrai téléphone (sur 390 px l'aiguille sort du cadre pendant une partie du vol), Lighthouse. Mouvement réduit et vue statique : inchangés (pas de séquence).

### Correctif téléphone (30/11/2026, validé par Adri)

Mesure de la position de l'aiguille à l'écran pendant le vol : elle sortait du cadre **sur téléphone et aussi sur ordinateur** (x jusqu'à −10 à −15 en coordonnées écran, entre p .4905 et .495). Cause : la caméra recule vers la goutte en regardant encore le cairn ; l'aiguille la doublait, puis arrivait près de la goutte avant que la caméra se tourne vers elle.

- Calendrier recalé sur la caméra : `NDL_FLY` .17 → .35 (était .13 → .31), `NDL_CAP` .32 → .35 (était .28 → .31). L'aiguille reste derrière la caméra pendant le recul et n'atteint la goutte qu'une fois la caméra tournée vers elle.
- La courbe s'écarte du même côté que l'arc de la caméra (au lieu du côté opposé), beaucoup moins en portrait (écart latéral 0,06 × distance au lieu de 0,22, montée 0,18 au lieu de 0,28).
- Suivi de caméra renforcé : `camT` tiré vers l'aiguille jusqu'à 0,85 (était 0,6).
- Bords du sillage fondus (`smoothstep(1., .8, x)`) : un fin pointillé apparaissait le long du ruban.
- Essayé puis retiré : forcer l'aiguille dans le champ de la caméra. Elle paraissait vue à plat et le sillage se pliait à la verticale au bord de l'écran.

Vérifié (position de l'aiguille à l'écran, de −1 à 1 = dans le cadre) : 390 × 844, de −0,85 à 0,15 sur toute la séquence ; 1440 × 900, de −0,33 à 0,33 ; captures de nuit et de jour ; aucune erreur ; tests unitaires. Non vérifié : vrai téléphone.

### Fiche du dernier cairn (30/11/2026)

Retour d'Adri : la fiche du dernier projet (dernier cairn) doit apparaître comme les autres. Cause : la position de repos du dernier cairn (p ≈ .486, rainR ≈ .13) tombait déjà dans la séquence de la goutte (`HERO_A` commençait à rainR .12) ; la fiche (`updateCard` : masquée si rainR > `HERO_A[0]`) et le titre de la scène (`#s2.hhd`, dès `HERO_A[0] − .08`) étaient cachés à l'arrivée.

Correctif : `HERO_A` = [.16, .30] et `#s2.hhd` dès `HERO_A[0] − .005`. Au repos sur le dernier cairn : fiche, titre et compteur Km · D+ comme aux autres cairns ; ils disparaissent quand la caméra part vers la goutte (le vol de l'aiguille commence à .17).

Vérifié : à la molette, cairn par cairn (1440 × 900), la fiche « Accessibilité » est visible au repos sur le dernier cairn, puis masquée au cran suivant ; téléphone 390 × 844 jour et nuit : fiche visible ; séquence de l'aiguille inchangée (captures) ; aucune erreur ; tests unitaires. Non vérifié : vrai téléphone (geste du doigt).

### Départ fluide de l'aiguille (30/11/2026)

Retour d'Adri (capture) : au départ du vol, l'aiguille surgissait debout à côté du bout de la trace, avec un changement de forme, de couleur et de direction. Revu :
- **Relais sans coupure** (`NDL_T0` = .165) : le triangle de la trace et l'aiguille 3D s'échangent en .006, à la même place (pivot = base du triangle), à la même taille (moitié nord = le triangle) et dans la même pose (couchée sur la trace, face vers le ciel). L'aiguille se redresse ensuite face à la caméra, et sa moitié sud et son pivot apparaissent.
- **La trace se prolonge** : le trajet part dans le sens de la trace, au ras du sol, et ne monte qu'ensuite vers la goutte.
- **Couleur continue** : le sillage naît dans la couleur de la trace GPS (bleu) et vire au cuivre vers l'aiguille.
- **Lisibilité** : aiguille un peu plus grande en vol (0,065 × distance à la caméra, au lieu de 0,045).

Vérifié : captures 1440 × 900 jour et nuit, 390 × 844 jour, du relais à la capture ; aucune erreur ; tests unitaires. Non vérifié : à l'œil en défilement continu sur ta machine, vrai téléphone.

### L'aiguille entière dès le dernier cairn (30/11/2026)

Demande d'Adri : l'aiguille doit être redevenue complète à la fin du dernier cairn, pour ne pas avoir la transformation au départ. Pendant la seconde moitié du trajet vers le dernier cairn (`rig`, facteur `ak`), le triangle de la trace laisse la place à l'aiguille 3D couchée au même endroit (la moitié nord recouvre exactement le triangle) ; sa moitié sud et son pivot apparaissent progressivement. Au repos sur le dernier cairn, l'aiguille est entière, posée au bout de la trace ; à `NDL_T0`, la séquence de la goutte (`heroNeedle`) la soulève sans changement de forme. En revenant en arrière, le triangle revient. Mouvement réduit et vue statique : le triangle reste (pas de séquence).

Vérifié : captures 1440 × 900 de jour pendant l'approche (p .465 à .478), au repos (.486) et au départ (.4885) ; aucune erreur ; tests unitaires. Non vérifié : à l'œil en défilement continu, téléphone.

### Le vol prolonge la trace (01/12/2026)

Retour d'Adri : après le dernier cairn, l'itinéraire change subitement ; il doit rester dans la continuité des cairns précédents.

**Mesure** : la goutte était placée devant la face de la stèle, à 159° (ordinateur) et 171° (téléphone) du cap de la trace. L'aiguille faisait donc demi-tour.

**Correctif** :
- **Goutte dans le prolongement de la trace** (`heroPlace`) : recherche autour du cap du dernier tronçon (`curve.getTangentAt(1)`), angles proches fortement favorisés. Si le relief descend devant, la goutte reste au plus 4 unités (`HERO_LOW`) sous le pied de la stèle : elle ne touche jamais le sol de la carte, elle tombe dans la flaque de l'étape 4. Écart mesuré : 0,6°.
- **Caméra de poursuite** : l'axe du groupe de la goutte est tourné vers l'avant (cap de la trace). La caméra ne se retourne plus vers la stèle : elle suit l'aiguille par derrière (16 → 3 unités, 5 → 0,45 au-dessus), regarde devant elle puis vers la goutte en fin de vol, et rejoint le cadrage final à la capture. Elle garde 48 unités (`HERO_CLR`) de la stèle, et le zoom n'intervient qu'une fois le regard sur la goutte.
- **Spirale** : elle commence exactement dans le cap d'arrivée, et la courbe arrive à plat : plus d'angle au raccord.

**Contrepartie** : la stèle floue n'est plus en fond de la flaque à l'étape 4 (sur téléphone, elle était déjà hors cadre). Essayé puis abandonné : garder la caméra tournée vers la stèle (elle la survolait en très gros plan, gravure illisible).

Vérifié : cap mesuré (0,6°), captures 1440 × 900 jour et nuit et 390 × 844 jour pendant tout le vol, capture et étape 4 ; aucune erreur ; tests unitaires. Non vérifié : à l'œil en défilement continu (le mouvement de caméra est nouveau), vrai téléphone. Il reste une légère inflexion au raccord entre le vol et la spirale.

### Fluidité vérifiée, pluie homogène pendant la capture (01/12/2026)

Demande d'Adri : vérifier la fluidité du mouvement ; la pluie n'est plus homogène à l'écran à la fin, quand l'aiguille se fait prendre par la goutte.

**Fluidité** : défilement continu à vitesse constante (8 s de p .486 à .500), caméra enregistrée à chaque image (déplacement, rotation du regard, focale).
- La distance minimale à la stèle (`HERO_CLR`) faisait pivoter la caméra par à-coups (jusqu'à 10° par image, 12 unités de déplacement) : retirée. Sans elle, la caméra longe le flanc de la stèle sans en montrer la gravure.
- La focale sautait sur une image (42° au lieu de 23°) : `resize()` remettait la focale normale en pleine séquence. Il garde maintenant `heroFov`. Ce cas se produit aussi sur téléphone, quand la barre d'adresse se replie.
- Après correction : rotation médiane inférieure à 0,1° par image, pics de 1,6 à 4,8° qui coïncident avec des images longues du navigateur de test (position, rotation et focale bougent à la même image) ; focale continue (≈ 0,35° par image pendant le zoom).

**Pluie** (couverture : part des carrés de 40 px contenant une goutte, par région de l'écran, sans la case centrale) :
- La pluie de la carte s'éteignait pendant la capture (r .33 → .385, la capture ayant été décalée à .32 → .35) : extinction déplacée à `RAIN_OUT` = [.355, .39], toujours finie avant le raccord.
- Les gouttes ralenties autour de la goutte étaient semées dans une tranche de hauteur fixe (bas de l'écran seulement) : semis centré sur la hauteur de la goutte, étendue proportionnelle à la profondeur, recentré entre l'axe de la goutte et celui de la caméra finale.
- Vues de loin, ces gouttes formaient un nuage dense au milieu du ciel : elles n'apparaissent qu'à l'approche de la caméra (`hNear`, 26 → 44 unités).
- Mesures : avant, au moment de la capture, de 4 à 16 % selon les régions (des régions presque vides) ; après, toutes les régions couvertes, de 5 à 35 % selon les essais (le semis est aléatoire, ≈ 200 gouttes) ; en vol, de 12 à 21 %.

Vérifié : mesures ci-dessus (ordinateur, trois essais), captures 1440 × 900 et 390 × 844 de nuit ; aucune erreur ; tests unitaires. Non vérifié : à l'œil sur une vraie machine (le navigateur de test tourne entre 15 et 30 images par seconde), vrai téléphone.

### Densité de pluie homogène sur tout le passage (01/12/2026, second passage)

Retour d'Adri (capture) : une colonne dense de gouttes au milieu de l'écran pendant le vol, pas homogène avec le reste du parcours.
- **Colonne** : une part des gouttes de l'averse était semée dans un disque autour de la goutte héroïne, de 4 à 20 unités de haut (reste de l'ancienne flaque de la carte). Ce disque n'est plus utilisé pendant le vol (seulement après `HERO_C`, qui n'est jamais atteint sur la carte).
- **Amas ralenti** : les gouttes ralenties autour de la goutte n'apparaissent plus que tout près d'elle (`hNear`, 9 → 18 unités ; était 26 → 44).
- **Même densité qu'aux cairns** : la caméra zoome pendant la séquence ; la pluie de fond (`rvStep`) dessine plus de gouttes quand le champ se rétrécit (`.45 × (baseFov / fov)^1,6`, plafonné au volume complet), pour garder la même densité à l'écran.

Mesures (couverture moyenne de l'écran, du repos sur le dernier cairn à la capture) : avant, de 8 à 24 % selon le moment ; après, de 15 à 24 %. Cadence comparée avec / sans l'ajout de gouttes (3 essais) : 18–23 contre 15–19 images/s, pas de coût mesurable (la séquence est lourde dans le navigateur de test dans les deux cas).

Non vérifié : à l'œil sur une vraie machine, vrai téléphone.

## Étape 4 : plus de cercles dans la flaque, reflet d'eau refait (01/12/2026)

Demande d'Adri : enlever les cercles et les liens qui vont avec dans la flaque ; retravailler le rendu du reflet.

**Retiré** : les deux zones cliquables de la flaque (`#sideL`, `#sideR`), leurs repères « Profil » / « Carnet » (`.zmk`, anneau orange pulsant), les anneaux 3D d'invitation et de focus, les ondes périodiques qu'elles lançaient dans l'eau, les règles CSS `.pside`, et le placement des zones (`layoutZones`, gardée vide car appelée par la boucle). Les cartes « Le Randonneur » et « Le Carnet » et leurs boutons sont désormais le seul accès (même geste : un pas dans l'eau puis la fiche). La phrase réservée aux lecteurs d'écran du titre décrit les deux cartes.

**Reflet** (`dimMirror`, shader du reflet) :
- **Dans l'eau seulement** : le reflet est découpé là où le regard traverse la surface (intersection du rayon caméra → point reflété avec le plan de l'eau), et fondu au bord de la flaque. Avant, il débordait sur le sable au premier plan.
- **Profondeur** : net au contact de la semelle, il s'estompe sur 2,6 unités.
- **Couleur d'eau** : désaturé de 25 % et teinté par l'eau (plus sombre et plus marqué de nuit).
- **Ondulation** : de légers plis qui bougent, plus marqués loin du contact ; figés en mouvement réduit.
- Opacité .62 (était .36).

Vérifié : captures 1440 × 900 jour et nuit, 390 × 844 nuit (plus de cercles, reflet contenu dans l'eau) ; aucune erreur ; tests unitaires (le test de balisage vérifie maintenant l'absence des zones). Non vérifié : à l'œil en mouvement, vrai téléphone, parcours clavier complet de l'étape 4 au lecteur d'écran.

## Étape 4 : reflet de l'aiguille dans la flaque, courbes de niveau lumineuses (01/12/2026)

Demande d'Adri (image de référence générée) : le reflet de l'aiguille doit être bien dans la flaque ; ajouter des courbes de niveau électroluminescentes, douces, cohérentes avec la palette sable / eau, sous les cartes, respectant le mouvement réduit.

**Reflet de l'aiguille** : déplacé franchement dans l'eau (avant gauche, `NP0` = [−1,35 ; 1,05]), élargi (vu en rasant, sa largeur était écrasée en un trait), plus présent (opacité .9 de jour, .8 de nuit), entouré d'un cercle fin (`ndlRing`, ivoire de nuit, encre brune de jour) qui s'efface quand l'aiguille pivote vers le bivouac. Le trait lumineux du passage 04 → 05 part toujours de sa pointe.

**Courbes de niveau** (shader du sol, option A du brief : isolignes procédurales) :
- champ d'altitude = rivage de la flaque × 1,6 + relief × 1,1 : les courbes s'enroulent autour de l'eau puis suivent les dunes ;
- trait anti-crénelé quelle que soit la résolution (`fwidth`), uniquement sur le sable, estompé au loin ;
- au repos : trait discret couleur d'encre de carte ;
- au curseur : la lueur suit la souris et sa traînée (6 dernières positions au sol, une toutes les 70 ms, qui s'éteignent en ≈ 0,4 s) ; cœur fin blanc chaud / ambre et halo léger, pulsation douce ; dosage plus faible de jour pour ne pas brûler le sable clair ;
- mouvement réduit : pas de lueur ni de pulsation (le curseur n'est pas suivi) ; vue statique : rien (pas de 3D) ;
- performance : pas de tampon de rendu ni de bloom (halo calculé dans le shader), une boucle de 6 itérations par pixel du sol.

Choix par rapport au brief : la traînée utilise 6 points plutôt qu'un tampon ping-pong (plus léger) ; pas de bloom de post-traitement.

Vérifié : captures 1440 × 900 jour et nuit, au repos et après un balayage de souris sur le sable ; aucune erreur ; tests unitaires. Non vérifié : cadence sur une vraie machine et sur téléphone (sur tactile, pas de curseur : seules les courbes discrètes s'affichent), rendu à l'œil en mouvement.


## Étape 4 : suppression de la chaussure dessinée par le code (01/12/2026)

Demande d'Adri : une chaussure apparaissait avant le modèle 3D, puis se transformait en lui. C'était la chaussure construite par le code (`buildShoe`, géométrie procédurale grise et bleu marine), affichée le temps que `public/models/trail-shoe.glb` (≈ 890 Ko) se charge, puis remplacée.

- `buildShoe` est supprimée (163 lignes). Les deux pieds sont désormais des conteneurs vides (échelle .72 conservée pour le cadrage), remplis par le modèle GLB dès son chargement (`loadModel`, inchangé). Reflet, ombres de contact, marche et lampes sont inchangés.
- Conséquence : tant que le modèle n'est pas chargé, aucune chaussure n'est visible ; si le fichier est absent ou illisible, l'étape 4 n'a pas de chaussure (plus de chaussure de secours).

Vérifié : captures 1440 × 900 jour et nuit (paire du modèle GLB, reflet) ; aucune erreur ; tests unitaires. Non vérifié : connexion lente (moment où la chaussure apparaît), vrai téléphone.

## Étape 4 : reflet de l'aiguille « plus shader » et rotation avant le nouveau cap (01/12/2026)

Demande d'Adri : le reflet de l'aiguille doit être plus « shader » et tourner avant d'indiquer la nouvelle direction.

**Rendu** (shader de `ndlMesh`) : l'aiguille est lue à travers l'eau. La houle et des plis concentriques la déforment, plus fort quand l'eau bouge (`uW`) et pendant la rotation (`uSp`). Ses bords sont adoucis, avec un léger irisé (chaque canal lu un peu décalé). Un reflet de lumière glisse le long de l'aiguille, et l'intensité respire avec les plis. Image fixe en mouvement réduit.

**Rotation** (`stepPath`, passage 04 → 05, piloté par le défilement et réversible) : l'aiguille fait deux tours complets en ralentissant (k .10 → .40), puis oscille comme une boussole et se fixe sur le cap du chemin (k .36 → .52). Le cercle reste pendant la rotation, comme repère, puis s'efface (k .46 → .60). Le trait lumineux vers le bivouac part une fois l'aiguille stabilisée (k .50 → .58). En mouvement réduit : simple pivot, comme avant.

Vérifié : captures 1440 × 900 de nuit et de jour, au repos et pendant la rotation (aiguille dans son cercle, puis le trait) ; aucune erreur ; tests unitaires. Non vérifié : la sensation de rotation en défilement continu (images fixes seulement), vrai téléphone.

## 03 → 04 : scroll cinématique, mise en séquence (01/12/2026)

Brief « Le scroll cinématique » appliqué à la fin du passage 03 → 04 (après le gros plan sur la goutte et le zoom arrière, inchangés).

Avant : le message « 03 → 04 · Des réalisations à la rencontre » (p .536 → .577) et la descente des chaussures (p .541 → .575) se jouaient en même temps. La chaussure passait derrière le voile clair du texte et paraissait fantôme ; vers p .53, la flaque restait seule et vide.

Maintenant, trois temps :
1. **Le message** sur la flaque calme, juste après le zoom arrière (p .524 → .556). Il entre par le bas et sort par le haut (`--xq-y`, posée dans `draw` de `loop.js` ; sans elle, la règle CSS garde l'ancien glissement).
2. **La paire descend** pendant que le message monte et s'efface (`SHOE.entry`, p .548 → .577). Nouvelle courbe `(1 − k)^2,2` : elle entre vite dans le cadre puis ralentit pour se poser (avant : accélération puis freinage, la paire restait longtemps hors cadre).
3. **Le titre de l'étape 4** (`--h3k`, p .576 → .60).

Mouvement réduit et vue statique : inchangés. Point ouvert : la chaussure du haut paraît pâle pendant sa descente, à travers la brume du ciel (calque `.veil`) ; non modifié.

Vérifié : captures de jour 1440 × 900 de p .522 à .60 ; aucune erreur ; 290 tests unitaires. Non vérifié : nuit, téléphone, sensation à vraie vitesse.

## 04 → 05 : « le moment où l'on s'arrête de marcher » (01/12/2026)

Brief d'Adri (creative web designer) : pas de simple fondu, une continuité spatiale et sensorielle entre la foulée sous la pluie et l'arrêt au bivouac. Tout suit le défilement et se rejoue à l'envers ; vue statique inchangée.

**1. L'interface libère la scène (p .735 → .765).** `--x4o` sur `#s3` : le titre monte et s'efface ; « Le Randonneur » glisse vers la gauche et « Le Carnet » vers la droite en s'effaçant (`filter: opacity()`, car `opacity` porte déjà la transition de la classe `.on`). La classe `peek` reste jusqu'à `x45` = .5 pour ne pas lancer un second fondu.

**2. La foulée s'achève.** Dans `SHOE.update` : `liftK` = sm(.16, .62, xK)^1,6. La paire s'élève et sort du cadre par le haut ; au départ, une dernière onde concentrique part du centre de la flaque (deux `ripple`, sans gerbe ni son : la foulée ne frappe pas). Les ombres de contact s'effacent. Le reflet de la paire (`mirG`) est masqué une fois la paire levée : ses semelles claires laissaient une tache blanche dans l'eau de nuit. Les faisceaux des lampes sont éloignés.

**3. La flaque s'évapore** pendant que le reflet de l'aiguille devient le chemin lumineux (existant) : uniforme `uDry` dans `GCOM`, le rivage `shoreD` se resserre (jusqu'à × 2,8), le sable reprend sa place (sm(.3, .9, xK)).

**4. Travelling en rase-motte.** `placeCam` : la caméra avance et descend au-dessus de la flaque vers le chemin (arrière gauche), le regard descend vers l'horizon du chemin (`kx` = ease(sm(.22, 1, xK))). La pluie s'arrête à xK .3, soit vers le milieu du passage (existant).

**5. Le bivouac se compose par plans** (`compose` / `composeStep` dans `CAMP`, fenêtres `COMP_T`) : gros blocs du fond (l 0 → .16), pile de bûches (.04 → .2), foyer et bûches (.08 → .24), dalle et tasse (.14 → .3), montre au premier plan (.18 → .34). Chaque objet sort du sable en grandissant (.72 → 1, ralenti cubique). Le fondu entre les deux scènes (p .785 → .81) reste, mais il se fait maintenant pendant un mouvement : la scène se vide et la caméra avance, puis le camp se compose.

**6. La pause.** La vapeur de la tasse (existante) ne démarre qu'une fois la caméra posée (`steamK` = sm(.3, .45, l)). Sur l'écran de la montre (`watchDraw`, canvas redessiné par paliers de 1/40), une courbe de dénivelé verte se trace à l'arrivée (l .3 → .5), puis « ARRÊT ENREGISTRÉ » apparaît. Le tracé orange de l'écran est conservé.

**7. La carte « Posons le sac. Écrivons la suite. »** n'arrive qu'une fois le campement cadré (p .825 → .85). Elle se pose de 28 px avec la courbe cubic-bezier(.22, 1, .36, 1) appliquée au défilement (`BEZ_POSE`, `--bv-y`), sans rebond.

**8. Indicateur latéral.** Le numéro de la capsule (`#railCapN`) roule à chaque changement d'étape : vers le haut en avançant, vers le bas en reculant, 260 ms. Rien sous mouvement réduit.

**9. Son** (seulement si le son est activé) : deux bips très doux de montre GPS à l'arrivée au bivouac (`watchBeep`, p ≥ .83 en avançant). Le vent s'atténuait déjà vers le bivouac.

**10. Mouvement réduit** (vue animée) : bascule nette à p .80, adoucie par un fondu CSS de 300 ms sur `#s3` et `#s4` ; la caméra du bivouac est directement à son cadrage final ; ni envol, ni travelling, ni flaque qui s'évapore, ni composition.

Non fait : lumière plus chaude et ciel qui s'ouvre (palette du bivouac inchangée), fondu sonore pluie → silence, onde qui se transforme en relief topographique (l'onde part, la flaque se rétracte en sable).

Vérifié : captures jour et nuit 1440 × 900 de p .70 à .86, gros plan de l'écran de la montre, aucune erreur, 290 tests unitaires. Non vérifié : le son (bips), le mode mouvement réduit en vue animée (le navigateur de test passe en vue statique), le téléphone, la cadence, la sensation à vraie vitesse.

## 04 → 05 : l'évaporation des sapins forme les nuages (01/12/2026)

Idée d'Adri (« l'évaporation de l'eau des sapins en montagne qui crée les nuages »), avec le brief « parallaxe intelligent » : deux ou trois plans bien calibrés, pas une démonstration.

**Où** : module `EVAP` dans `assets/loop/loop.js` (avant `draw`, appelé après la mise à jour du bivouac). Deux calques 2D décoratifs (`aria-hidden`) :
- `#evap3`, dans `#s3`, juste après `#shoeCanvas` : par-dessus le sol de l'étape 4, que la distance estompe déjà ;
- `#evap4`, dans `#s4`, juste avant `#campCanvas` : derrière la 3D du bivouac, les rochers restent devant.

**Trois plans** :
1. **Arrière-plan : la forêt.** Des sapins posés sur des collines douces, en deux rangées (la plus lointaine plus pâle), avec des bosquets et des clairières. Ils sont dessinés par le code (`buildRidge`, en cache par largeur et par thème) et posés sur l'horizon réel de chaque scène (`SHOE.horizon(30)`, `CAMP.horizon(19)` : point du sol droit devant la caméra, projeté à l'écran). De la brume est couchée à leur pied.
2. **Plan intermédiaire : la vapeur.** Elle monte en colonnes depuis les bosquets denses, étroite en montant, puis s'étale à plat en altitude : elle devient nuage. Pendant que la flaque se rétracte (p .748 → .806), de fins filets montent aussi de l'eau (`SHOE.waterline`).
3. **Ambiance : la bande de nuages** (8 masses douces, le plan le plus lent).

Les particules sont rangées par rapport à l'horizon : les deux calques montrent la même vapeur pendant le fondu entre les scènes.

**Pas de sapins à l'étape 4** (demande d'Adri, le même jour) : la forêt n'est dessinée que derrière le bivouac (`#evap4`) ; à l'étape 4, la vapeur monte de la brume de l'horizon et de la flaque.

**Rythme** : la forêt n'apparaît qu'au bivouac ; la vapeur monte de .742 à .772, puis continue à 25 % au bivouac ; les nuages se forment de .765 à .84.

**Parallaxe à la souris** : forêt 10 px, nuages 4 px, vapeur 16 px (le premier plan 3D bouge déjà avec la caméra).

**Performance et accessibilité** : DPR 1 ; calques réduits à 1 × 1 hors de leur fenêtre ; 220 particules au plus. Mouvement réduit : forêt et nuages fixes, pas de vapeur. Vue statique : masqués (`.evap`).

**Réglages faits après captures** : sapins d'abord trop réguliers (palissade), puis trop fins (aiguilles) ; vapeur d'abord en boules, puis trop opaque après quelques secondes (taille plafonnée, opacité réduite, plus de volutes).

Vérifié : captures jour et nuit 1440 × 900 (étape 4 et bivouac, après 1,3 s et après 6 s d'arrêt), aucune erreur, 290 tests unitaires. Non vérifié : coût en images par seconde, téléphone, sensation à vraie vitesse.

## Effets fluides et shader, uniquement aux bons endroits (01/12/2026)

Brief « effets fluides et shader » : de la retenue, trois zones narratives seulement, et la flaque comme moment où l'on découvre vraiment l'effet fluide.

**Étape 04 : la flaque fluide.** La surface de l'eau est simulée : une grille de hauteurs de 128 × 72 cellules couvre la flaque (`FLW`, `FLH`, `FLX` = RX × 1,12, `FLZ` = RZ × 1,15). L'équation des ondes est calculée en JavaScript (`fluidStep`, 60 pas par seconde, amortissement ,986), puis envoyée au shader du sol (`uFl`, `DataTexture`). Pente et hauteur s'ajoutent aux ondes existantes : les reflets du ciel et les caustiques suivent la surface.
- Ce qui la fait bouger (`fluidDrop`) : le sillage du curseur (des gouttes le long de son trajet, selon sa vitesse), les gouttes de pluie, les pas et impacts, et la dernière onde du passage 04 → 05.
- **Correction trouvée en route** : `SHOE.pointer` n'était plus appelé depuis le retrait des zones de la flaque. L'onde autour du curseur (`uPtr`), qui existait déjà, ne se déclenchait donc jamais. `SHOE.cursor` (toujours branché) renseigne désormais `ptrT` quand le curseur est sur l'eau.

**Étape 03 : la carte.** Déformation très légère du terrain dans le vertex shader (`uWv`, largeur `uWw` = RFAR × ,07), suivie par les courbes de niveau :
- à l'arrivée de la plongée (p .262 → .31, `mapArrK` posé dans `draw`), une crête de relief part du départ de la trace et traverse la carte ;
- à chaque arrivée sur un cairn (`mWave`, dans `rig`, quand `stopW` dépasse ,9), une onde plus faible part de lui (≈ 4 s).

**Étape 05 : le bivouac.** Une fois le chemin dessiné, des impulsions de lumière le parcourent lentement vers le cairn, la prochaine étape (`pathM`, `uFt` / `uFw`).

Rien sous mouvement réduit.

Vérifié : captures jour et nuit de la flaque avant et après un passage du curseur (ondes concentriques visibles à droite de la paire), de l'arrivée sur la carte et du bivouac ; aucune erreur WebGL ni JavaScript ; 290 tests unitaires. Non vérifié : l'onde de la carte et les impulsions du chemin sont trop discrètes pour être jugées sur des images fixes ; coût en images par seconde (simulation ≈ 9 000 cellules, jusqu'à 3 pas par image, et 37 Ko de texture envoyés à chaque image) ; téléphone (pas de curseur : seules la pluie et les pas agitent l'eau).

## Sur-titre de L'atelier : « L'ATELIER · PRESTATIONS » (01/12/2026)

Demande d'Adri : le sur-titre de l'étape 02 reprend le nom de l'onglet latéral « L'ATELIER ». Il valait « S'EQUIPER · LES OUTILS DE DEVELOPPEMENT » (ancien nom de l'étape, saisi dans /admin › Profil, champ `loopToolsEyebrow`). Modifié en base le même jour, et texte par défaut aligné (`assets/loop/loop.html`, `data/loopTexts.ts`, test `loopMarkup.test.ts`). Saisi en capitales, comme l'onglet.

## L'atelier : plus de badge « Offre prioritaire » (01/12/2026)

Demande d'Adri : l'intitulé « Offre prioritaire » est retiré des prestations : badge des cartes (`servicesHtml` dans `utils/loopMarkup.ts`, HTML par défaut de `loop.html`) et statut de la fiche « Voir les prestations » (`loop.js`). Les offres cochées gardent seulement leur mise en avant visuelle (`svc-prio` : liseré cuivre en haut, bordure plus marquée). Dans /admin › Profil, la case s'appelle « Offre mise en avant (liseré cuivre sur la carte) ». Test `loopServices.test.ts` mis à jour. Les règles CSS `.svc-b` ne servent plus (gardées, sans effet).

## « Voir les prestations » : noms accessibles (01/12/2026)

Question d'Adri : les quatre liens « Voir les prestations → » seraient annoncés pareil (WCAG 2.4.4). Vérifié avec l'arbre d'accessibilité de Chrome (CDP `Accessibility.getFullAXTree`), en production et en local : **les noms sont déjà distincts**, grâce au complément `.sr-only` de chaque `<summary>` (`servicesHtml`) : « Voir les prestations : Interfaces front-end Vue 3 & TypeScript », « … : Qualité & accessibilité numérique », « … : Applications métier », « … : Automatisation & IA ». Pas d'`aria-label` ajouté : il dupliquerait ce nom, et un `aria-label` doit de toute façon reprendre le texte visible (WCAG 2.5.3).

Défaut réel trouvé et corrigé : la flèche décorative (`.svc-x>summary::after`, `content:"→"`) entrait dans le nom (« … TypeScript → », lu « flèche droite » par certains lecteurs d'écran). Elle a maintenant un texte alternatif vide (`content:"→" / ""`, la première déclaration reste en repli pour les navigateurs anciens). Vérifié en local : noms sans flèche. Non vérifié : VoiceOver / NVDA réels, Safari (syntaxe prise en charge depuis Safari 17.4).

## L'atelier : nouvelles accroches des offres (01/12/2026)

Demande d'Adri : les phrases-titres (`lead`, « Phrase-titre » dans /admin › Profil) passent du slogan à ce que le client reçoit, sans chiffre ni nom de client :
- 01 Interfaces front-end Vue 3 & TypeScript : « Des composants typés et réutilisables, que votre équipe peut reprendre. » (était « Des interfaces solides, du composant à l'application. ») ;
- 02 Qualité & accessibilité numérique : « Audit, correction, tests : des interfaces utilisables par tous. » (était « Des interfaces plus accessibles et durables. ») ;
- 03 Applications métier : « Un outil interne simple, construit autour de votre façon de travailler. » (était « Vos outils, pensés pour votre activité. ») ;
- 04 Automatisation & IA : « Automatiser une tâche répétitive, avec ou sans IA. » (était « Libérez-vous des tâches répétitives. »).

Modifiées en base (profil, `loopServices[].lead`, aperçu puis application ; vérifié en production via `/api/loop-content`) et dans les textes par défaut (`data/loopServices.ts`, `assets/loop/loop.html`, test `loopServices.test.ts`).

## Appel à l'action : « Décrire votre projet » (01/12/2026)

Demande d'Adri : « Parler de votre besoin » était générique. Il devient « Décrire votre projet » aux trois endroits qui mènent à la page Contact : le lien sous les cartes de L'atelier (`.svc-cta`, affiché en capitales), l'action de la fiche « Voir les prestations » (`loop.js`) et le lien « Un projet » du bivouac (`.biv-go`). Texte écrit en dur dans `assets/loop/loop.html` et `loop.js` (pas en base).

## L'atelier : un libellé de lien par carte, et « Demander une remédiation » (01/12/2026)

Demande d'Adri : les quatre liens « Voir les prestations » sont remplacés par des libellés courts et distincts, visibles (WCAG 2.4.4, et plus clair pour tous) :
- 01 Interfaces front-end : « Voir les prestations front-end » ;
- 02 Qualité & accessibilité : « Voir la remédiation » ;
- 03 Applications métier : « Voir les applications » ;
- 04 Automatisation & IA : « Voir l'automatisation ».
Le complément `.sr-only` (« : <titre de l'offre> ») est gardé : le nom lu reste explicite hors contexte (liste des liens d'un lecteur d'écran).

Appel propre à l'offre 02 : « Demander une remédiation » (vers /contact) : bouton principal de sa fiche, à la place de « Décrire votre projet » ; sans JavaScript, lien `.svc-a` dans le détail.

Technique : deux champs par offre, `more` (libellé du lien) et `cta` (appel de la fiche), dans `LoopService` (`data/loopServices.ts`), le modèle `Profile.loopServices` et /admin › Profil (« Libellé du lien de la carte », « Appel à l'action dans la fiche »). Vides : repris par titre depuis les valeurs par défaut (offres déjà enregistrées : aucune écriture en base nécessaire), sinon « Voir les prestations » / « Décrire votre projet ». `servicesHtml` les affiche ; `loop.js` lit `.svc-a` pour l'action de la fiche. Phrase-titre : `maxlength` porté de 60 à 90 (les nouvelles accroches dépassaient 60). HTML par défaut de `loop.html` régénéré depuis `servicesHtml(SERVICES_DEFAULT)`. Test : `loopServices.test.ts` (libellés distincts, reprise par titre, un seul appel « Demander une remédiation »).

Vérifié : capture des cartes et de la fiche 02 (action « Demander une remédiation / Revenir aux offres »), aucune erreur, 292 tests. Non vérifié : lecteur d'écran réel, téléphone.

## L'atelier : la carte entière cliquable, CTA plein, nuit vérifiée (01/12/2026)

Revue d'Adri appliquée :
- **Carte entière cliquable** : la ligne « Voir … » disparaît quand la boucle tourne (`html.loop-live .svc-x{display:none}` ; le `<details>` reste pour la lecture sans JavaScript, et `loop.js` y relit prestations, exemples et technologies). Le titre est un `<button class="svc-go" aria-haspopup="dialog">` qui ouvre la fiche ; son `::after` couvre toute la carte (une seule zone de clic, bien plus grande que 24 px) ; focus clavier : contour de 3 px `--focus` autour de la carte. Nom accessible = le titre (le numéro « 01 — » est dans le bouton mais `aria-hidden`) : vérifié dans l'arbre d'accessibilité de Chrome. Bouton plutôt que lien : il ouvre une fenêtre, il ne navigue pas. Flèche ↗ discrète en coin (`.svc-ar`, décorative), qui s'allume et glisse au survol ou au focus (fixe sous mouvement réduit).
- **Alignement** : `grid-auto-rows: 1fr` sur la grille des offres.
- **Pas de coupure « FRONT- / END »** : tiret insécable U+2011 dans le titre affiché (`servicesHtml`). `text-wrap: balance` a été essayé puis retiré (il isolait le numéro sur sa ligne) ; le numéro a été placé dans le bouton pour la même raison (un bouton ne se coupe pas : il passait entier à la ligne).
- **« Décrire votre projet » en bouton plein** : fond `--acc-text`, texte `--brand-fill` (mêmes couleurs que « Contact » en bas au survol ; ≈ 5:1 de jour, ≈ 6,5:1 de nuit), sans le halo de `#head2` (texte flou de nuit).
- **Contraste de nuit** : axe-core (WCAG 2 A / AA) sur le premier écran et L'atelier, jour et nuit : 0 violation de contraste sur le site (seule alerte : le panneau Nuxt DevTools, présent seulement en développement). La carte 04 et la ligne d'altitude passent.
- **Aiguille de nuit** : couleurs éclaircies (nord 0xFFAA78 / 0xF07A44, sud acier pâle 0xC6D6EC / 0x93ABCC, `applyDialTheme`) et reflet du saphir ramené à l'intensité du jour (`uK` .55, était 1 la nuit : il délavait l'aiguille). Taille inchangée (la plongée vers la carte s'aligne sur elle).
- /admin : le champ « Libellé du lien » devient « Libellé du détail, visible seulement sans JavaScript ».

Tests : `loopServices.test.ts` (bouton titre, tiret insécable, une seule zone de clic). Vérifié : clic sur la description de la carte 04 → sa fiche ; Entrée sur le titre 01 au clavier → sa fiche ; captures jour et nuit. Non vérifié : lecteur d'écran réel, téléphone, Safari.


## L'atelier en deux niveaux (02/12/2026, brief d'Adri)

Objectif : faire comprendre ce qui est proposé, à qui et avec quelle valeur ajoutée, sans bloc de texte dense. Décision : garder les quatre offres, renforcer leur hiérarchie et réduire la densité de lecture.

- **Offre principale** (première offre, `.svc-main`, toute la largeur) : « 01 · Offre principale », titre « Interfaces front-end », ligne de technologies « Vue 3 · TypeScript · Nuxt », phrase « Des interfaces robustes, accessibles et pensées pour durer. », quatre points (conception et intégration, composants réutilisables, connexion aux API, tests et fiabilisation), références « DGFiP · Hello Stay · RunFit Advisor », bouton « Découvrir mon approche → ».
- **Trois offres compactes** (`.svc-sub`, côte à côte) : 02 Accessibilité (RGAA · WCAG · ARIA, « Diagnostic, correction et tests. »), 03 Applications métier (Vue · React · Java · Python), 04 Automatisation & IA (Make · API · Python · LLM), chacune avec « Découvrir → ». Sur téléphone : lignes compactes, pictogramme à gauche, flèche seule (le libellé reste lu).
- **Détails dans la fiche** : description, prestations, exemples et technologies complètes ne sont plus sur la carte ; le bouton ouvre la fiche (`#dlgTool`), qui garde « Demander une remédiation » pour l'offre 02. Sans JavaScript, le `<details>` « Découvrir » les déplie.
- **Boutons harmonisés** : un seul style (mono, cuivre, flèche), un seul verbe (« Découvrir »). Le nom lu commence par le libellé visible puis le titre (« Découvrir : Accessibilité »), donc distinct pour chaque carte.
- **Domaines différenciés** : un pictogramme par domaine (code, accessibilité, tableau de bord, flux), décoratif, chacun avec sa petite animation au survol ou au focus (barre oblique qui bascule, onde, barres qui se remplissent, flux qui circule) ; rien sous mouvement réduit. Seule l'offre principale garde le liseré cuivre.
- **Montre synchronisée** : au survol ou au focus d'une offre, l'aiguille se tourne vers la carte (azimut affiché sur le cadran) et revient à l'est en la quittant. Pas sous mouvement réduit.
- **Texte d'introduction** : titre « Des outils construits pour le terrain. », paragraphe réécrit (« Je conçois des interfaces accessibles et des applications métier fiables. De l'architecture front-end à l'intégration des services, je transforme les besoins du terrain en outils simples à utiliser et à faire évoluer. »), repris aussi dans `loopToolsLede`.
- **Admin** (/admin › Profil) : nouveaux champs par offre `stack` (technologies visibles) et, pour la première, `kicker`, `points`, `refs` ; la phrase sous le titre passe à 240 caractères. Les offres enregistrées avec les anciens titres (« Interfaces front-end Vue 3 & TypeScript », « Qualité & accessibilité numérique »…) reprennent les nouveaux champs de l'offre par défaut correspondante (`TITLE_ALIAS`).
- **Base de production** mise à jour le 02/12/2026 (titre, phrase, offres, `loopToolsLede`).

Non retenu : les « instruments » de la montre restent retirés (`ATELIER_TOOLS = false`) ; le brief recommande de ne pas en faire un catalogue de logos, ce qui est déjà le cas.

Vérifié : captures 1440 × 900 (jour, nuit), 1280 × 720 et 390 × 844 ; survol et focus clavier (l'aiguille suit, la fiche s'ouvre à Entrée) ; axe sur `#head2`, 0 violation de jour et de nuit ; tests unitaires. Non vérifié : lecteur d'écran réel. Limite antérieure, inchangée : sans JavaScript, le bloc de L'atelier reste invisible (`#head2` est en `opacity:0` dans le HTML).


## Étape 4 : la boussole de fortune (02/12/2026, demande d'Adri)

Demande : « à l'étape 4 sur le parcours, l'aiguille doit être la même que sur le reste du parcours et s'harmoniser dans le décor pour la narration ». À l'étape 4, l'aiguille n'était plus qu'un reflet peint (losange en shader) : la goutte apportait l'aiguille signature 3D jusqu'à la flaque, puis elle disparaissait.

Idée retenue : **la boussole de fortune**. En montagne, une aiguille aimantée posée sur l'eau flotte et indique le nord. L'aiguille qui a suivi tout le parcours (cadran, carte, goutte) devient la boussole de l'étape :

1. **Libération** : la goutte tombe dans la flaque ; à l'impact, la même aiguille 3D en ressort, debout comme dans la goutte (`SHOE.release`, p .5245 → .556, piloté par le défilement, réversible).
2. **Sur l'eau** : elle se couche sur la surface (petite onde au contact), puis dérive jusqu'à sa place à l'avant gauche de la flaque en cherchant le nord (oscillation amortie), pendant le message « 03 → 04 ».
3. **Flottaison** : elle flotte au gré des ondes (léger balancement et roulis). L'ancien reflet peint devient son miroitement dans l'eau, le cercle fin son ménisque.
4. **Le chemin** : au passage vers le bivouac, elle tourne et se fixe sur le cap du chemin (rotation inchangée) ; le trait lumineux part de sa pointe nord. Une fois le chemin lancé, elle s'enfonce dans l'eau et s'efface : le chemin continue sans elle, et la caméra rasante ne la survole plus.

Réglages : longueur `FN_S` 2,3 ; dans cette scène, teinte de la laque × .58 et reflets × .5 (la lumière dorée de la flaque la virait au jaune). Mouvement réduit et vue statique : l'aiguille est posée à sa place dès le départ, simple pivot au passage, puis s'efface.

Vérifié sur captures (nuit et jour) : sortie de la goutte, dérive, flottaison avec les chaussures, rotation, lancement du chemin, effacement, arrivée au bivouac ; aucune erreur dans la console. Non vérifié : mouvement réduit en situation, téléphone.

## Impacts de pluie réalistes sur le dernier cairn (02/12/2026, branche `feat/impacts-pluie`)

Avant : un anneau plat épais (jusqu'à 2,4 unités de rayon, pour des gouttes de ≈ 0,1) posé 0,15 au-dessus de la face, plus une couronne en planche d'images toujours face caméra : de gros « beignets » gris, identiques sous tous les angles. Remplacés par le module `IMP` de `loop.js` (`impInit`, `impSplash`, `impStep`, `impHide`, appelés par `rainSplash` / `rainStep` / `rainHide`) :

- **Onde capillaire** dans le film d'eau (shader `IMP_RF` sur un plan collé à la face, `polygonOffset`) : crête claire (reflet du ciel), creux sombre juste derrière (la pierre vue à travers l'eau), seconde onde plus faible, amortie ; éclat bref au contact (la goutte s'écrase et renvoie la lumière). Rayon 0,7 sur pierre, 0,36 sur sol, 0,9 dans l'eau.
- **Lame** (collerette évasée, cône ouvert `IMP_SV`/`IMP_SF`, Fresnel + bord lumineux) : ≈ 0,12 s, seulement sur une face à peu près horizontale (n.y > ,5), jamais sur le sol meuble.
- **Gouttelettes secondaires** (`InstancedMesh`, même matière que les gouttes qui tombent `RAIN.dmat`) : 6–13 par impact sur pierre, 3–6 dans l'eau, 2–4 sur sol ; éjectées presque à l'horizontale (pierre 10–35°, eau 35–65°), gravité, étirées dans le sens de la vitesse par le flou de bougé (déplacement par image / rayon) : rondes au ralenti de la goutte héroïne (même horloge `tdt`). Elles disparaissent en retraversant le plan de la surface.
- **Selon la surface** : `rainSpawn` note la surface touchée (`d.k` : 1 pierre, 0 sol ; les gouttes `d.sm` tombent dans l'eau : 2).
- **Pas de débordement** : `impFit` sonde quatre points dans le plan de la face (0,7 puis 0,35 puis 0,18 unité) par lancer de rayon ; l'onde et la lame prennent le plus grand rayon qui reste sur la même face (`d.rk`) ; les gouttelettes, elles, peuvent sauter du bord.
- Réserves fixes selon la qualité (`QC.tier`) : 64/48/28 ondes, 40/30/18 lames, 420/300/180 gouttelettes ; un impact sans place libre est ignoré. Rien sous mouvement réduit (inchangé : `rainStep` s'arrête avant).
- **Point ouvert** : le maillage des gouttelettes s'est trouvé détaché de la scène en cours de séquence (cause non identifiée) ; `impStep` le raccroche s'il n'a plus de parent (vérifié : ≈ 400 gouttelettes affichées et rattachées).

Vérifié en local (Chromium, 1440 × 900 ×2, jour et nuit) : ondes fines à l'échelle des gouttes, sans débordement de la stèle ; gouttelettes visibles autour des impacts et aux arêtes ; contrôle de forme à ×4 / ×5 (ondes, lames, jets de gouttelettes). Non mesuré : coût en images par seconde (≈ 100–150 impacts/s sur le dernier cairn), rendu sur téléphone.
Les anneaux gris de la flaque de l'étape 4 relèvent d'un autre module (`SHOE`) : non modifiés.


## L'atelier : affinage UI et texte (02/12/2026, brief étape 02)

- **Chapeau** : « Je conçois des interfaces accessibles et des outils métier fiables. De l'architecture front-end à l'intégration, je livre des bases simples à faire évoluer. »
- **Carte 01** : titre, ligne de technologies et phrase en italique inchangés ; 4e point « Qualité, tests et accessibilité. » ; bouton « Découvrir mon approche → ».
- **Cartes 02 à 04** : une phrase courte juste sous le titre, avant les technologies et « Découvrir → » : « Conformité, audits et expérience inclusive. », « Outils sur mesure alignés sur vos usages. », « Fluidifier les processus et réduire les tâches manuelles. ». Elle n'est plus masquée sur les écrans bas ni sur téléphone.
- **Technologies sans orphelin** : lignes équilibrées (`text-wrap: balance`) et espace insécable avant chaque « · » (`servicesHtml`) : une ligne ne commence jamais par « · Python ».
- **Pictogrammes** : même taille (24 px) et même trait (1,5 px, non mis à l'échelle) dans les quatre cartes ; alignés sur la marge intérieure de chaque carte (`--pt`, `--pr`), centrés sur la ligne du numéro.
- **Hauteur** : colonne de 560 px (42 vw) ; sur les écrans de 820 px de haut ou moins, 600 px (46 vw) et bloc remonté sous l'en-tête, car le bas de l'écran porte la brume de la scène 3D, qui pâlit le texte.
- **Base de production** mise à jour (chapeau, phrases, point).

Vérifié : captures 1440 × 900 (jour, nuit), 1280 × 720, 390 × 844 ; axe sur `#head2`, 0 violation de jour et de nuit ; lint ; tests unitaires (294). `nuxi typecheck` : 44 erreurs antérieures, aucune dans les fichiers modifiés. Les captures ont été faites avec une correction temporaire de `loop.js`, appliquée dans le navigateur de test seulement : une édition en cours d'une autre session y neutralisait la déclaration de `lastBlinkOn` par un commentaire `//`.

### 03 → 04 resserrée : « la goutte, puis la personne » (07/12/2026, Adri : « trop longue et sans lien avec le message »)
Une seule idée, un seul plan. **Défilement** : la séquence du dernier cairn au titre de l'étape 4 passe d'≈ 16 % à ≈ 7 % de la page (table `WK_R` / `WK_V` de `loop.js` : points ajoutés à v .486 (dernier cairn), .5255 (impact de la goutte) et .585 (titre), `WK_SEQ` = [.04, .03] ; la carte garde sa pente, l'étape 4 → 5 reprend la place libérée : pente de la fin ≈ .92 au lieu de .72, soit ≈ 28 % de défilement en plus pour 04 → 05). Toutes les fenêtres restent en progression p (rien à reconvertir ailleurs). **Aiguille** : plus de spirale de 2,5 tours autour de la goutte (`ndlPath`, `an = nb.a0`), elle y entre en ligne droite ; elle ressort ensuite de l'eau comme « boussole de fortune » (inchangé). **Après l'impact (p .5255)** : message `#xmsg` né de l'onde (p .5255 → .5315, sort .545 → .552), une seule phrase « Après les projets, la personne. » (libellé « 03 → 04 · Des réalisations à la rencontre » conservé) ; l'aiguille se libère .5245 → .548 ; les chaussures descendent .545 → .568 (`SHOE.entry`) ; titre de l'étape 4 `--h3k` .566 → .584. Mouvement réduit et vue statique inchangés. Non vérifié : le rendu (aucun aperçu navigateur disponible), le ressenti du rythme au défilement, les tests unitaires (vitest ne démarre pas dans l'environnement : binaire rollup natif absent). À regarder : que la chute de la goutte (≈ 4 % de défilement) reste lisible, sinon augmenter `WK_SEQ[0]`.

**Trajectoire de l'aiguille revue (08/12/2026, Adri : « pas naturelle ni fluide », « toujours trop longue »)** : sans la spirale, la fin de l'ancienne courbe entrait dans la goutte à 90° (l'anneau d'entrée était tangent au cap) et la courbe de Bézier gardait deux tangentes plates, d'où le coude visible. Maintenant l'aiguille arrive **par derrière dans le cap du vol** (`nb.a0 = atan2(-tz, -tx)`, `nb.ta` = cap), `C1` prolonge la trace (départ plat, sans décalage latéral) et `C2` est aligné sur la montée vers la goutte : une seule courbe douce. Défilement de la séquence : `WK_SEQ` [.032, .022] (≈ 5,4 %, avant 7 %). Non vérifié à l'écran (à regarder : l'aiguille, de la fin de la trace à la goutte, sans coude).

**Aiguille droit dans la goutte (08/12/2026)** : `NDL_SPLIT = 1`, point d'arrivée `nb.A` = centre de la goutte ; la courbe unique va du bout de la trace au centre, sans point d'approche décalé (il dessinait un crochet contre le bord de la goutte). Non vérifié à l'écran.

**Entrée dans la goutte (08/12/2026, Adri : « plus naturelle, de très haute qualité »)** : le sillage cuivré s'arrête à la paroi de la goutte (`uCut`, rayon réel = `HERO_R` × échelle de la goutte × échelle du groupe) au lieu de la traverser en s'enroulant contre le bord ; une fois l'aiguille passée il se dissout (fondu `uCut` → +.06), comme absorbé par l'eau. L'aiguille, elle, entre en ligne droite jusqu'au centre. Non vérifié à l'écran.

**Étape 4, composition de la flaque (08/12/2026, Adri : l'aiguille et la chaussure doivent bien occuper l'espace)** : l'aiguille était posée à l'avant gauche (z 1,05), sous la chaussure de devant (pieds à z ± 1,25, largeur ≈ 1,3). Maintenant : pieds rapprochés (z ± 1,05, `loop.js` `shoes`), aiguille au premier plan devant eux (`NP0` = [−.3, 2.15], couchée le long de x, pointe à gauche, `TH_0` = π/2), oscillation de recherche du nord réduite (1,9 → .6 rad, elle balayait les chaussures) ; quand les chaussures s'envolent (04 → 05) elle glisse vers le centre (`NP1` = [−.4, .35], `ke`) avant de tourner et de lancer le chemin (le trait part de `NP1`) ; l'anneau autour d'elle n'apparaît qu'à ce moment (il débordait de la flaque au premier plan). Non vérifié à l'écran : positions estimées par la géométrie (flaque RX 4,6 × RZ 2,6, caméra à y 2,1).

**4 → 5 : la caméra suit l'aiguille (08/12/2026, Adri)** : plus de cercle autour de l'aiguille (`ndlRing` à opacité 0) ; l'aiguille ne s'enfonce plus dans la flaque (`dz` = 0, elle reste jusqu'au fondu de l'étape) ; `placeCam` ne survole plus la flaque : la caméra descend vers un point bas derrière l'aiguille (`NP1` − `TRD` × 4,6, hauteur 1,4), regarde l'aiguille tourner (k .08 → .5) puis tourne son regard le long du chemin qu'elle lance (`NP1` + `TRD` × 9). Non vérifié à l'écran ; à regarder : aiguille entière dans le cadre (bas), chemin qui s'éloigne devant elle, mobile (fov 44).

**4 → 5 : l'aiguille guide jusqu'à la dernière étape (08/12/2026, Adri : effet de profondeur conservé, elle se pose à l'arrivée)** : à l'étape 4, une fois le chemin lancé (k > .58) l'aiguille quitte la flaque et le suit (`advD`, jusqu'à 14 unités) ; la caméra la suit avec retard (55 % de son avance : elle rapetisse, c'est la profondeur) ; le miroitement d'eau s'éteint dès qu'elle quitte l'eau ; elle ne s'enfonce plus, fondu final seulement (k .93 → 1). Au bivouac (`CAMP`), une aiguille (`campG`, même `dropNeedle`) prend le relais au début du chemin (grande, `lerp(1.25, .55)` en s'éloignant), le chemin s'allume derrière elle (`uLen` = sa progression, l 0 → .52), puis elle s'élève en arc et se pose à plat sur la dernière pierre du cairn (`campTop`, l .5 → .64) ; mouvement réduit et vue statique : posée d'emblée. Non vérifié à l'écran : hauteur de l'aiguille sur le sable (estimée), taille au relais entre les deux scènes, cadrage mobile.

**Étape 5 : arrivée le long de l'image de fin de l'étape 4 (08/12/2026, Adri)** : la caméra du bivouac démarre sur l'axe du chemin (x −2,35, hauteur d'yeux 1,4, z 9,8 ; mobile 1,5 / 10,4), regarde son point de fuite (le cairn à l'horizon, `lerp(−1.8, …, −6.5)`), comme la caméra de la flaque (même vue : trait lumineux du premier plan à l'horizon) ; elle avance puis son regard glisse du point de fuite vers le foyer (`lk`), cadrage final inchangé. Le décor se monte par plans de l'horizon vers la caméra (`COMP`, le cairn fait maintenant partie du premier plan du fond, `compose(cairnG, 0)`). Mouvement réduit / vue statique : cadrage final d'emblée. Non vérifié à l'écran : raccord exact entre la dernière image de l'étape 4 et la première du bivouac (hauteur d'horizon, position du trait), cadrage mobile.

### 04 → 05 : les deux scènes coïncident (08/12/2026, demande d'Adri : « fais coïncider parfaitement les scènes »)
La dernière image de l'étape 4 (caméra derrière l'aiguille, chemin droit jusqu'à l'horizon) et la première de l'étape 5 se superposent : le chemin du bivouac est désormais une droite (`buildPath`, axe x = −2,35 − 0,0519 (z − 5,4), du premier plan au cairn) ; la caméra du bivouac démarre exactement sur son prolongement (x −2,578, y 1,4, z 9,8 ; mobile x −2,609, z 10,4), avec le champ de la flaque (36° / 44° mobile, `b.f0`) et la même inclinaison (≈ −3,2°, `b.ly`) : le chemin est un trait vertical au centre et l'horizon est à la même hauteur. Le champ s'ouvre ensuite vers son cadrage final (40° / 52°, `b.f1`, avec `e`), le regard quitte le point de fuite comme avant. L'aiguille du bivouac part du début du chemin, au centre, à une taille angulaire voisine de celle de l'étape 4 (≈ 11°). Cadrage final du campement inchangé ; la droite décale le chemin d'environ 0,5 unité à gauche du foyer. Non vérifié : rendu à l'écran (alignement au pixel, mobile, fondu .785 → .815), tests et Lighthouse non lancés ; seul `node --check` est passé.
**Raccord 04 → 05, second passage (08/12/2026)** : il restait un décalage parce que le chemin du bivouac se dessinait de zéro (`uLen` = `e`) alors que celui de l'étape 4 est déjà entier, et que l'aiguille repartait du pied du chemin (plus près, plus petite en angle). Maintenant : chemin entièrement tracé dès l'arrivée (`uLen` = 1), aiguille opaque dès le début, placée à ≈ 54 % du chemin (u .535, ≈ 11 unités devant la caméra) à l'échelle 2,1 (≈ même taille angulaire que celle de la flaque), qui rapetisse (→ .5) en avançant jusqu'au cairn. Non vérifié à l'écran.


**Raccord 04 → 05, troisième passage (08/12/2026)** : la capture d'Adri montrait deux chemins (un droit au centre, un penché à sa gauche) : la caméra du bivouac avançait déjà pendant le fondu (p .785 → .815, l ≤ .25, soit ≈ 35 % de son trajet), donc son chemin penchait. Maintenant la caméra (`q = (l − .26) / .4`) et l'aiguille (`ug`, atterrissage `w`) attendent la fin du fondu (l .26 / .2) avant de bouger ; pendant le fondu la scène est l'image fixe de fin de l'étape 4. Non vérifié à l'écran.

### Fiche « Automatisation & IA » : « Voir un agent IA à l'œuvre » (09/12/2026)
Demande d'Adri : le second bouton de la fiche de l'offre 04 (`demo` → `/ai-tools`) s'intitule « Voir un agent IA à l'œuvre » (était « Voir les outils en action ») : défaut `data/loopServices.ts`, HTML par défaut `loop.html`, exemple du champ dans /admin › Profil, test `loopServices.test.ts`. Un libellé déjà enregistré dans /admin › Profil l'emporte : vider le champ pour reprendre le défaut.
