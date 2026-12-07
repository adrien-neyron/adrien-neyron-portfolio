# Audit de cohérence : boucle d'accueil ↔ pages du site

19/10/2026, branche `audit/coherence`. Constat : l'accueil (`/`, boucle « L'ascension », `assets/loop/*`, layout `loop`) et les autres pages (layout `default` : `TrailNav`, `AppFooter`, `main.css`) sont deux sites qui se suivent sans se ressembler. Chaque écart ci-dessous est vérifié dans le code.

## 1. Identité visuelle (priorité haute)

| Sujet | Boucle | Pages | Écart |
|---|---|---|---|
| Jetons | `--bg --fg --muted --line --acc --acc-text --card --brand…` (`loop.source.css`, `docs/charte-graphique.md`) | `--color-bg --color-text --color-accent --color-surface…` (`main.css`) | deux systèmes de rôles, deux noms |
| Jour | fond froid `#F4F8FA`, texte ardoise `#12222B`, accent texte `#B23F27` | fond beige `#F5F0E8`, texte brun `#2C2416`, accent `#A84E20` | deux palettes de jour |
| Nuit | bleu nuit `#050811`, cuivre `#E26D3B` | brun `#1A1410`, orange `#E07840` (bleu nuit seulement sur /contact) | deux palettes de nuit |
| Titres | Cormorant Garamond (« Cordée Serif ») | DM Serif Display | deux serifs |
| Texte courant | JetBrains Mono | Inter | deux familles de texte |
| Fond | scènes 3D, ciel, relief en courbes | photo `bivouac-light.png` voilée + `TrailContourBackground` | deux ambiances |

## 2. Préférences du visiteur (priorité haute, bug d'usage)

- **Thème** : la boucle lit/écrit `localStorage['asc-theme']` + `html[data-theme]` ; les pages `localStorage['color-mode']` + `html.dark` (@nuxtjs/color-mode). Choisir « Nuit » sur l'accueil n'a aucun effet sur /projects, et inversement.
- **Son** : la boucle a son propre son (Web Audio, `#tgSoundTop`) ; les pages un autre lecteur (`BackgroundMusic.vue`, MP3). Deux réglages indépendants.
- **Mouvement / vue statique** : `asc-static`, `asc-eco` n'existent que dans la boucle ; les pages suivent seulement `prefers-reduced-motion`.

## 3. Navigation et architecture (priorité haute)

| Boucle (menu « Étapes ») | Pages (`TrailNav`) |
|---|---|
| Se repérer · Accueil | 01 Se repérer → `/` |
| S'équiper · Atelier | 02 Monter → `/projects` |
| Monter · Expériences | 03 Persévérer → `/carnet` |
| Persévérer · À propos et carnet | 04 S'équiper → `/ai-tools` |
| Se poser · Contact | 05 Se poser → `/contact` |

- **Ordre différent** (S'équiper 2ᵉ dans la boucle, 4ᵉ sur les pages) et sens différent (« Persévérer » = À propos + carnet dans la boucle, Carnet seul sur les pages).
- **`/about` absent de `TrailNav`** : la page « Le Randonneur » n'est atteignable que par le pied de page.
- `TrailNav` n'affiche que la métaphore (« Monter ») sans libellé explicite, contrairement à la règle du CLAUDE.md (« Sentiers · Projets ») et à la boucle (« Monter · Expériences »).
- **La boucle ne mène à aucune page** sauf `/projects` (lien ajouté le 19/10), `/admin` et `/outils/allure-denivele` : ni `/about`, ni `/carnet`, ni `/ai-tools`, ni `/contact`.
- **Fil d'Ariane** des pages : « Camp de Base » → `/`, alors que `/` est la boucle et que « Camp de Base » est l'ancien accueil (`/camp-de-base`, toujours en ligne, orphelin : aucun lien n'y mène).
- **Marque** : « Cordée » + mousqueton dans la boucle ; « Adrien Neyron » en texte sur les pages ; titre de l'onglet « Adri — développeur front-end… » sur l'accueil, « … | Adrien Neyron » ailleurs.

## 4. Pied de page (priorité moyenne)

- Boucle : CV (PDF) · Contact (ouvre la scène bivouac) · Mentions légales · Accessibilité (fenêtres) · Admin ; « © 2026 Adrien Neyron · Front-End Dev × Accessibilité Numérique ».
- Pages : Accueil · Projets · IA · À propos · Contact ; « Camp de Base © 2025 » (année périmée).
- **Mentions légales et déclaration d'accessibilité absentes des pages** (RGAA : la déclaration doit être accessible depuis chaque page).

## 5. Contenus en double ou contradictoires (priorité moyenne)

- **Lien CV cassé** : la boucle pointe par défaut vers `/cv-adrien-neyron.pdf`, qui n'existe pas dans `public/` (seul `/2025_CV_AdrienNEYRON.pdf` existe, celui du profil). Corrigé seulement quand la 3D démarre et reçoit `cvUrl` de l'admin ; sans JS ou avant la 3D, le lien renvoie une 404.
- **Deux formulaires de contact** : la boucle ouvre la messagerie (`mailto:`) ; `/contact` envoie via EmailJS.
- **Qualités** : boucle = Résilience, Écoute active, Stabilité, Ouverture d'esprit ; `/about` = L'Endurance, La Précision, La Vision.
- **Parcours** : étapes de la trace = sept. 2010 – oct. 2021 (UCPA / Decathlon) ; `/about` = « 2011 – 2021 », puis « 2021 – 2023 transition », « 2023 – Aujourd'hui » ; ancien `CV_FACTS` = sept. 2009 – mai 2021. Trois versions.
- **« 17 ans d'expérience »** (cadran, boucle, /about, /camp-de-base) : avec un départ en septembre 2010, on arrive à 16 ans en octobre 2026. Chiffre à confirmer.
- **Vocabulaire** : « Expériences » / « Atelier » (boucle) vs « Sentiers » / « Équipement » (pages) pour les mêmes contenus.

## 6. Accessibilité transversale (à garder)

- Les deux côtés ont lien d'évitement, focus visible, `aria-live`. À harmoniser : libellés (« Aller au contenu » vs « Aller au contenu principal »), contour de focus (`--focus` vs `--color-accent`).

## Plan proposé, une branche courte par étape

1. **Correctifs immédiats** : lien CV par défaut, année et texte du pied de page, fil d'Ariane « Accueil ».
2. **Une seule préférence de thème** (et de son) partagée entre la boucle et les pages.
3. **Une seule navigation** : même ordre, mêmes métaphores + libellés, `/about` présent, liens de la boucle vers chaque page.
4. **Une seule charte** : jetons communs (pages alignées sur la charte cible), typographie, fond.
5. **Pied de page commun** + pages Mentions légales et Accessibilité.
6. **Contenus** : une source pour qualités, parcours et chiffres (profil admin / étapes), un seul formulaire de contact, sort de `/camp-de-base`.

Chaque étape : tests, axe, contrastes, Lighthouse, mise à jour de ce fichier et du CLAUDE.md.

## Décisions (19/10/2026)

- **Charte de référence** : celle de la boucle (Cordée : Cormorant Garamond + JetBrains Mono, rôles de `docs/charte-graphique.md`). Les pages s'alignent dessus.
- **Navigation** : ordre de la boucle partout : Se repérer · Accueil → S'équiper · Équipement → Monter · Sentiers → Persévérer · Le Randonneur et Carnet → Se poser · Bivouac.
- **`/camp-de-base`** : redirection 301 vers `/`.
- **Expérience** : plus de « 17 ans » ; formulation d'Adri : **5 ans de développement, 12 ans de formation et de management**.

## Suivi

- [x] Étape 1 — correctifs immédiats (branche `fix/coherence-etape-1`) :
  - liens CV de la boucle : fichier existant par défaut (`/CV_Adrien_Neyron.pdf` depuis le renommage, attribut `data-cv`), remplacés côté serveur par le CV de l'admin (`applyLoopContent`, `https://` ou chemin du site seulement) et par `loop.js` pour **tous** les liens (le pied de page ne suivait pas l'admin) ;
  - « 17 ans » remplacé partout par 12 ans de formation et de management + 5 ans de développement (boucle, cadran par défaut, /about, description de l'accueil, aide de l'admin) ; le cadran en ligne affiche déjà les valeurs de l'admin (« EXP-DEV · 5 ANS ») ;
  - fil d'Ariane des Sentiers : « Accueil » au lieu de « Camp de Base » ;
  - pied de page des pages : « © année · Front-End Dev × Accessibilité Numérique », comme la boucle ;
  - `/camp-de-base` : redirection 301 vers `/` (`routeRules`), page mise à la corbeille, tests smoke et axe ajustés.
  - Reste signalé : l'étape Départ couvre sept. 2010 – oct. 2021 (11 ans), le texte dit 12 ans ; à trancher à l'étape 6 (parcours).
- [ ] Étape 2 — préférences partagées (thème, son)
- [x] Étape 3 — navigation unique (02/11/2026, branche `feat/menu-unique-fiche-epuree`) :
  - source unique `data/navigation.ts` (ordre et libellés de la boucle : Se repérer · Accueil, S'équiper · Équipement, Monter · Sentiers, Persévérer · Le Randonneur et Carnet, Se poser · Contact) pour le menu des pages, le pied de page et le menu « Étapes » de l'accueil (`loop.html`, garde-fou : `tests/unit/navigation.test.ts`) ;
  - `TrailNav` refait : bouton « Étapes » avec libellé visible, tiroir aux couleurs des rôles (jour / nuit), `/about` présent, Échap + retour du focus, cibles 44 px, **barre de progression du scroll supprimée**, identité du centre lisible (corrige la dette `.identity`) ;
  - boucle : « Atelier » → « Équipement », « Expériences » → « Projets » (menu et surtitres), lien d'en-tête « Projets » → « Projets ».
  - Reste : les deux menus d'**instruments** (réglages d'affichage : « Outils » de la boucle, engrenage des pages) sont encore deux composants distincts ; la boucle ne propose pas de liens directs vers `/about`, `/carnet`, `/ai-tools`.
- [ ] Étape 4 — charte unique
- [ ] Étape 5 — pied de page commun, mentions légales, accessibilité
- [ ] Étape 6 — contenus (qualités, parcours, formulaire, chiffres)

## Ménage du 26/10/2026 (branche `chore/menage-composants`)

Inventaire fait par recherche des références dans `components/`, `pages/`, `layouts/`, `composables/`, `stores/`, `utils/`, `assets/loop/`, `tests/`. Non exécuté : build, tests, Lighthouse (voir « Reste à vérifier »).

### Code mort supprimé
- `components/ui/TextDecrypt.vue` et `composables/useTextDecrypt.ts` : aucune page ne les utilise depuis que l'accueil est la boucle (`pages/index.vue` ne rend que `LoopHome`). Aucun test ne les cite. CLAUDE.md mis à jour (la règle « pas d'`aria-label` sur un `<div>` » est conservée).
- Les 21 autres composants, les 5 autres composables, les 6 stores et les `utils/` sont tous référencés. `layouts/loop.vue` (accueil) et `pages/callback.vue` (retour Auth0) sont utilisés.

### Signalé, pas supprimé (décision d'Adri)
| Sujet | Constat | Pourquoi pas supprimé |
|---|---|---|
| `heroTitle`, `headerSubtitle` du profil | éditables dans `/admin/profile`, affichés nulle part | champs en base ; supprimer l'input ou les brancher |
| `public/malt.svg`, `public/an-logo.svg`, `public/NIGHT.mp3` | aucune référence dans le code | une image peut être saisie dans l'admin (Mongo) : vérifier |
| `public/recentprojects/` : `aspirationSport.png`, `aspirationSport copie.png` (même taille : doublon), `cpaie-*`, `dressmeup*`, `morning`, `portfam`, `portfolio-*`, `Project.png` | non cités dans le code (seuls coachflow, runfit, tyredating, dgfip le sont, via `data/projects.ts`) | chemins possibles dans les projets en base (`image.light` / `image.dark`) |
| `content/sample_….glb` (10 Mo) | reste de `@nuxt/content`, retiré du projet | à retirer s'il est suivi par git |
| `Claude outputs/` (patch, bundle git, 3 `.webp` en doublon de `public/recentprojects/`) | fichiers de travail | à sortir du dépôt s'ils sont suivis |
| `models-src/` | sources (GLB d'origine, polices) | légitime, garder |

Vérifier ce qui est suivi : `git ls-files content "Claude outputs" models-src public | head -50`.

### Couleurs brutes (règle CLAUDE.md « jamais de couleur brute »)
Hex ou `rgba()` dans le code des pages et composants (hors boucle) : `TrailNav.vue` 24, `SettingsGear.vue` 17, `AppBackground.vue` 6, `ProfileForm.vue` 3, `ContourBackground.vue` 2, `pages/projects/[id].vue` 2, `pages/admin/index.vue` 2, `pages/admin/carnet/index.vue` 2, et 1 dans chacun de `CarnetForm`, `FileUpload`, `pages/admin/ai-tools`, `pages/admin/profile`, `pages/admin/stages` (dont `#e53e3e` pour les erreurs). À traiter avec l'étape 4 (charte unique) : un jeton « erreur » manque dans `main.css`.

### Écran de chargement (« Montée au sommet 0 → 2 480 m »)
**Retiré le 06/11/2026** : voir `docs/ecran-accueil-corde.md`. Constat d'origine ci-dessous.
- Rôle : masquer le temps que la scène 3D s'installe et bloquer le défilement (`overflow: hidden`) tant que `loaded` est faux ; à la fin, la boussole se cale sur le nord (`finishLoad`), le lecteur d'écran entend « Boussole calée sur le nord. Faites défiler pour explorer. ».
- **La barre est fictive** : elle suit le temps (`LOAD_MS`), pas le chargement réel. 2,6 s à la première visite, 0,45 s ensuite (`localStorage asc-seen`), 0,45 s avec `prefers-reduced-motion`. Le chargement réel des scènes est progressif (`prewarm`, `requestIdleCallback`) et ne dépend pas de cette barre.
- Bouton « Passer le chargement » : présent. Pistes (à décider) : raccourcir à ~1 s ; ou adosser la fin au 1er rendu 3D réel plutôt qu'à un minuteur.

### Défilement entre les projets
- Cause trouvée par simulation du filtre de molette (`utils/wheelStep.ts`) : après chaque pas, toute la transition (0,6 s) et tous les événements à moins de 280 ms les uns des autres étaient absorbés. Résultat mesuré : 6 crans de molette à 350 ms d'intervalle → 3 projets ; un 2ᵉ geste de pavé juste après la queue d'inertie du 1ᵉʳ → 0 projet.
- Correctif : verrou court (0,3 s) puis reconnaissance d'un nouveau geste (pause, demi-tour, delta qui remonte, cran de molette). Même résultat chiffré : 6 crans → 6 projets, 2ᵉ geste pris en compte. 13 tests unitaires (dont 6 nouveaux).
- Autre cause possible, **non modifiée** : le panneau d'étape (`#stopCard`, 80 vh max) défile d'abord s'il déborde et que le curseur est dessus ; il faut alors un cran de plus.
- Non testé : sur un vrai pavé tactile et une vraie molette (simulation seulement).

### Reste à vérifier
`npm test`, `npm run build && npm run test:e2e`, Lighthouse mobile (perf ≥ 90, a11y 100), essai à la molette et au pavé sur l'accueil.

> **02/11/2026 — « Sentiers » devient « Projets »** : le libellé visible du menu, de l'en-tête de l'accueil, du titre/fil d'Ariane/compteur de `/projects` et des fiches (« Projet 01 », voisins) est « Projets ». Les URL (`/projects`) et la métaphore « Monter » ne changent pas ; le mot « sentier » reste dans le texte narratif (accroche, passages décrivant la trace).

> **02/11/2026 — En-tête unique** : les pages reprennent l'en-tête de l'accueil (marque « Cordée » à gauche ; « Menu | Projets | Outils » au centre ; panneaux déroulants centrés sous l'en-tête). Le bouton « Étapes » devient « Menu » partout (accueil : `loop.html`, panneau « Parcours »). Le panneau Menu montre « vous êtes ici » et, sur une fiche projet, le nom du projet sous « Projets ». « Outils » regroupe mode nuit, son, pause de la scène et l'accès admin (`components/navigation/ToolsList.vue`, remplace `SettingsGear.vue`). Limites : l'accueil reste un en-tête 3D à part (CSS `loop.source.css`, fond sombre vitré) alors que les pages l'habillent avec les jetons `--color-*` ; la structure, les libellés, l'ordre et les gestes (Échap, focus) sont identiques.

> **02/11/2026 (soir) — « Menu » redevient « Étapes »** : à la demande d'Adri, le bouton de l'en-tête (accueil et pages) s'intitule « Étapes » ; l'en-tête est « Étapes | Projets | Outils ». Panneau inchangé (« Parcours », 5 étapes).

> **02/11/2026 (soir) — Sous-menu des étapes** : le panneau « Étapes » de l'en-tête des pages reprend, sous « Projets », la frise des étapes de l'accueil (`#pStageList`) : 00 Départ · UCPA / Decathlon, 01…, BV Bivouac, ∞ Cairn final (mêmes intitulés et numéros, calculés par `buildStageView` à partir de `/api/stages`, repli `data/stages.ts`). Chaque ligne mène à la première fiche liée (`/projects` sans fiche, `/contact` pour le cairn final) ; sur une fiche, l'étape du projet affiché porte `aria-current="page"`. Remplace la ligne « ↳ projet » (`useState('nav-sub')` retiré). Différence avec l'accueil : là-bas un clic déplace la caméra sur le cairn, ici il change de page.

> **03/11/2026 — Cohérence totale menu ↔ accueil** : le menu « Étapes » des pages mène désormais aux **scènes de l'accueil** (`/#equiper`, `/#monter`, `/#perseverer`, `/#poser` ; Accueil = `/`), comme le menu de la boucle (`NAV_STEPS[].scene`, `sceneHref()`, test `navigation.test.ts` qui vérifie aussi les `data-h` de `#railNav`). Une seule règle : **le parcours, c'est l'accueil ; les pages en sont le détail.** (a) Arrivée par ancre : `LoopHome.vue` saute l'écran de la corde, `loop.js` (`gotoHash`, appelée à la fin du chargement ou tout de suite en vue statique) ouvre directement la scène, sans animation. (b) Chaque scène propose son détail : « Voir tout l'équipement » → `/ai-tools` (`#eqMore`, visible avec le titre), fenêtres Le Randonneur → `/about` et Carnet → `/carnet`, « Page Contact » → `/contact`, cairns → fiche. (c) Chaque page de détail (`/ai-tools`, `/about`, `/carnet`, `/carnet/[slug]`, `/contact`, `/projects`, fiche projet) commence par « ← Retour à la scène … » (`components/trail/BackToScene.vue`). « vous êtes ici » (`aria-current`) reste dans le menu ; le sous-menu des étapes reste sous « Projets » (liens vers les fiches). Le bouton d'en-tête « Projets » garde `/projects`.

> **03/11/2026 (midi) — Libellés du menu** : à la demande d'Adri, les cinq étapes deviennent « La trace · Accueil et déroulé », « S'équiper · Outils développés », « L'ascension · Les projets », « Le randonneur · Profil et blog », « Le bivouac · Me contacter ». Ancres : `/#equiper`, `/#ascension`, `/#randonneur`, `/#bivouac` (accueil = `/`). La frise des projets s'appelle « Cairns du sentier » (le mot « Étapes » ne désigne plus que le menu). Mis à jour : `data/navigation.ts`, `#railNav` et surtitres de `loop.html`, `TrailNav`, `LoopHome`, liens « Retour à la scène », eyebrow de `/projects`, test. Le titre de la page `/ai-tools` reste « Équipement IA ».

> **03/11/2026 (après-midi) — Page `/ai-tools` alignée sur le menu** : titre de l'onglet et `h1` deviennent « Outils développés » (comme « S'équiper · Outils développés » dans le menu et la scène de l'accueil) ; le lien du pied de page aussi. L'URL `/ai-tools` ne change pas. Le contenu (outils d'IA intégrés aux projets, intitulé « Intelligence artificielle ») reste à revoir si la page doit surtout présenter les outils construits par Adri.
> **03/11/2026 (après-midi) — Sous-menu des projets retiré du menu des pages** : le panneau « Étapes » des pages ne liste plus la frise Départ · Étape 01… · Bivouac · Cairn final sous « L'ascension · Les projets » (détail déjà accessible sur `/projects`). Le sous-menu ajouté le 02/11 est donc abandonné côté pages ; la frise de l'accueil (`#pStageList`) reste. `TrailNav.vue` ne charge plus les stores étapes / projets.

> **03/11/2026 (après-midi) — Jour / Nuit partagé accueil ↔ pages** : la boucle utilisait sa propre clé (`asc-theme`) alors que les pages suivent @nuxtjs/color-mode (`color-mode`) : un choix fait d'un côté n'avait aucun effet de l'autre. Désormais **une seule clé, `color-mode`** (`light` | `dark` | `system`, `system` ou absente = réglage de l'appareil) : `loop.js` la lit au démarrage et l'écrit au bouton « Nuit », en émettant l'événement `cordee-theme` ; `LoopHome.vue` le relaie à `useColorMode().preference`, donc les pages suivent sans rechargement. Le script d'en-tête de `LoopHome.vue` lit la même clé (pas de clignotement). L'ancienne clé `asc-theme` n'est plus lue (le choix mémorisé avant ce changement est perdu une fois). Vérifié : page → accueil, accueil → page (navigation sans rechargement).

## Durée d'expérience tranchée (18/11/2026)

Décision d'Adri : **11 ans de formation et de management, puis 5 ans de code** (au lieu de 12 + 5). Cohérent avec l'étape Départ (sept. 2010 – oct. 2021, 11 ans) signalée plus haut. Appliqué : description de l'accueil et `og:description` (`components/loop/LoopHome.vue`) ; la boucle (`loop.html` : preuve « 11 ans », carte « Le Randonneur », fiche profil) et `/about` disaient déjà 11 ans. À vérifier par Adri dans /admin : les textes saisis en base (accroche « Le Randonneur », faits) ne sont pas modifiés par le code. Reste ouvert : « 10 ans dans les secteurs du sport, du tourisme et du social » dans la chronologie de `/about`.


## Découpage des étapes du 19/11/2026

Demande d'Adri : redécouper les parties du site.

| N° | Étape (métaphore) | Libellé | Page | Scène (ancre, inchangée) |
|---|---|---|---|---|
| 01 | Le cap | Identité et introduction | `/` | `/` |
| 02 | L'atelier | Expertise, services et outils | `/ai-tools` | `/#equiper` |
| 03 | Les réalisations | Projets et études de cas | `/projects` | `/#ascension` |
| 04 | Le parcours | Expérience et profil | `/about` | `/#randonneur` |
| 05 | La prochaine cordée | Contact et collaboration | `/contact` | `/#bivouac` |
| 06 | Le carnet (secondaire, hors parcours) | Blog, notes de terrain et veille | `/carnet` | — |

- Source unique : `data/navigation.ts` (`NAV_STEPS`, nouvelle entrée `NAV_SECONDARY`, `NAV_LINKS` = étapes puis carnet). Le carnet n'est plus rangé sous l'étape 04 : il est affiché après les cinq étapes, sous l'intitulé « Hors parcours », dans le menu des pages (`TrailNav.vue`) et dans celui de l'accueil (`loop.html`, `.sec-nav`, un lien et non un bouton de scène).
- Repris partout : menu de l'accueil, cadran (`DIAL_STEPS`, « 05 LA PROCHAINE CORDÉE » réduit automatiquement pour tenir), barre d'altitude (lue dans le menu), annonces « Scène n sur 5 » (`NAMES`), visite guidée, surtitres par défaut des scènes 02, 03 et 04 (`loop.html`, `data/loopTexts.ts`), surtitre de `/projects`, intitulés de l'admin › Profil, lien « Retour à la scène » des pages (lu dans `NAV_STEPS`).
- Ancres des scènes inchangées (`equiper`, `ascension`, `randonneur`, `bivouac`) : identifiants internes, pour ne casser aucun lien déjà partagé.
- Libellés en français (le site n'emploie pas l'anglais) : « Projects / Case studies » → « Projets et études de cas », « Experience / Developer profile » → « Expérience et profil ».
- **À faire dans /admin › Profil** : si les surtitres des étapes 02 et 03 (`loopToolsEyebrow`, `loopMapEyebrow`) ont été enregistrés en base, ils priment sur ces textes par défaut et gardent les anciens noms : les vider ou les retaper.
- Inchangé : « Le Randonneur » reste le nom de la page de profil `/about` et de sa carte (ce n'est pas un nom d'étape) ; aucun contenu nouveau n'a été écrit (domaines d'intervention, services, méthode).
- Tests : `tests/unit/navigation.test.ts` (nouveau test du découpage et de l'entrée secondaire), `tests/unit/loopMarkup.test.ts`.

## En-tête mobile des pages (01/12/2026)

Brief « refaire le header mobile ». État constaté : l'accueil le faisait déjà (< 900 px : marque « Cordée » + bouton « Menu », panneau unique, Échap, bande basse) ; **les pages, non** : sous 640 px, icône seule et « Étapes | Projets | Outils » en ligne.

Fait (`components/navigation/TrailNav.vue`) :
- **< 768 px** : le mot « Cordée » à gauche (toujours affiché désormais, il était masqué sous 640 px), un bouton « Menu » (icône à trois traits, 44 px, `aria-haspopup="dialog"`, `aria-expanded`) à droite ;
- le menu est un **`<dialog>` natif** ouvert par `showModal()` : plein écran, focus sur « Fermer », reste de la page inerte, **Échap** le ferme (natif), clic sur le fond ou sur un lien aussi (même vers la page courante) ; à la fermeture, le focus revient au bouton ; il se ferme si l'écran s'élargit au-delà de 768 px ;
- contenu : **Étapes** (les cinq étapes + Le carnet, comme le panneau habituel), **Projets** (« Tous les projets »), **Réglages** (`ToolsList` : mode nuit, son, pause de la scène, mode terrain) ;
- ≥ 768 px : en-tête inchangé (« Étapes | Projets | Outils » et leurs panneaux).
- L'étiquette « Adrien Neyron · … » n'est pas dans l'en-tête (c'est le sur-titre du hero de l'accueil) : rien à retirer.

**Encoche** : la balise viewport n'avait pas `viewport-fit=cover` (`nuxt.config.ts`, `app.head.viewport`) : `env(safe-area-inset-*)` valait donc 0 sur iPhone, et toutes les réserves déjà écrites (bande basse de l'accueil, 29 règles dans `loop.source.css`) ne servaient à rien. Ajouté, avec les réserves des pages : en-tête (`padding-top`, côtés), contenu (`<main>` : haut et côtés), pied de page (`padding-bottom: calc(2.5rem + env(safe-area-inset-bottom))`, côtés), menu mobile (haut, bas, côtés).

**Bouton flottant « Afficher les contacts »** (`UiContactsAccess`) : masqué sous 768 px (il recouvrait le lien « Retour à la scène » sous l'en-tête) ; Contact reste dans le pied de page.

Vérifié (iPhone 13 émulé, /projects) : en-tête « Cordée » + « Menu » ; menu modal ouvert, focus sur « Fermer », axe : aucune violation dans le menu ; Échap ferme et rend le focus au bouton ; un lien ferme le menu ; à 1280 px, en-tête inchangé ; 293 tests unitaires ; lint sans erreur. La tabulation dans le menu passe brièvement par l'interface du navigateur (comportement normal d'un `<dialog>` modal). Non vérifié : vrai iPhone (encoche réelle, mode paysage), VoiceOver, accueil sur iPhone avec `viewport-fit=cover` (ses réserves s'activent pour la première fois : à regarder).

## Audit mobile et usabilité : cibles et micro-textes (01/12/2026)

Constat rapporté : jalons de la frise à 18 × 18 px, micro-textes à 9–10,5 px. **Mesuré** (Playwright, iPhone 13 et 1440 × 900, accueil aux cinq étapes, /projects, /about, /contact, /carnet ; toutes les cibles cliquables visibles et tous les textes HTML visibles) :
- **jalons de la frise** : boutons de 44 × 44 px (point dessiné de 14 px, zone tactile `::after` de 48 × 48 px depuis le 27/11/2026) : conformes ; le 18 × 18 correspond à une mesure antérieure ou au point dessiné ;
- **textes HTML** : aucun sous 12 px, sur aucune page ni étape (échelle typographique du 28/11/2026) ; les petits textes restants sont dans les textures 3D (gravure des cairns, écran du cadran, montre du bivouac) : images décoratives, dont l'information est reprise en HTML (`#scSr`, fiche d'étape) ;
- **en-tête mobile** : accueil « Cordée » + « Menu » 94 × 44 px ; pages : refait le même jour (voir plus haut).

Corrigé (cibles sous 44 px trouvées par l'audit) :
- icônes Email / LinkedIn / GitHub du menu des contacts (`UiContactsAccess`) : 20 × 20 → 44 × 44 px ;
- lien « Accueil » du fil d'Ariane de /projects : 50 × 16 → 44 px de haut ;
- filtres du Carnet (Tous, Trail, Dev, Coulisses) : 30 → 44 px ;
- lien e-mail de /contact : 36 → 44 px ;
- boutons `.button-accent` / `.button-empty` (« CV », « Me contacter » sur /about) : 42 → 44 px (`main.css`).
Après correction : plus aucune cible visible sous 44 px (seul le lien d'évitement, `sr-only` hors focus). Le titre-bouton des cartes de L'atelier mesure 32 px de haut, mais sa zone de clic est la carte entière (`::after`).

Non vérifié : vrai téléphone, lecteur d'écran.

## Phase 1 « Fiabilisation » (07/12/2026)

Audit de la production (17 URL du plan du site, tous les liens, formulaires, textes) puis corrections.

**Corrigé dans le code**
- `/outils` répondait 404 : redirection 301 vers `/ai-tools` (`routeRules`).
- `/about` et `/contact` : « , » orpheline quand la ville et la région du profil sont vides (`placeLabel`, rien n'est affiché tant que /admin › Profil ne les renseigne pas).
- `/about` › « Le parcours » : retours à la ligne saisis dans /admin › Étapes conservés (`whitespace-pre-line` ; avant, les listes étaient collées en un seul bloc).
- `/carnet` : seuls les filtres qui ont au moins un article sont proposés (« Dev » et « Coulisses » menaient à une liste vide) ; aucun filtre tant qu'une seule catégorie existe.
- `/ai-tools` : vouvoiement (« estimez votre temps ») et « Nouveau — » retiré du calculateur.
- Accueil (texte pour lecteurs d'écran) : « dans le sport depuis 2010 » → « dans le sport et la formation de 2010 à 2021, puis en développement depuis 2021 ».

**Vérifié** : 17/17 URL en 200 (plus `/outils` → `/ai-tools`), aucune erreur JavaScript, axe 0 violation (hors contraste) sur `/about`, `/contact`, `/carnet`, `/ai-tools` ; formulaire de contact : une saisie invalide est refusée (400) sans envoi. Liens externes : LinkedIn (999) et Unsplash (401) refusent les robots, non vérifiés automatiquement.

**Décisions d'Adri (07/12/2026)**
- Mission DGFiP : projet nommé « Outil métier DGFiP » partout (plus le nom de code OCTAVE) ; rôle « Développeur front-end Vue.js, puis full-stack (FastAPI) · mission de 2 ans » (front-end d'abord, missions backend ajoutées au fil de la mission).
- Noms cités : les ESN sont retirées (« mission ESN — Amiltone », « via BeTeam ») ; les clients finaux restent (DGFiP, Tyredating / YepGarage).
- Disponibilité : en mission pour un organisme public depuis décembre 2026 (client non nommé). Message unique : « En mission pour un organisme public · Ouvert aux échanges pour de futurs projets front-end et accessibilité · Réponse sous 48 h » (`/contact` : pastille neutre `--color-accent` au lieu du vert « Disponible » ; accueil : note du bivouac ; `/about` : résumé du profil).

**Corrigé dans le code** : `/contact` (bloc disponibilité), `loop.html` (note du bivouac), `data/loopServices.ts` (« outil métier DGFiP » au lieu d'OCTAVE, `loop.html` régénéré), rôle YepGarage sans ESN (`data/projects.ts`, `seed.post.ts`), étape DGFiP de secours sans BeTeam (`data/stages.ts`, exemple de `StageForm.vue`), `/ai-tools` : gains chiffrés sans source retirés (« ×3 », « 10 h/semaine », « 5x ») et « GPT-4 » → « GPT » (`data/ai-tools.ts`, la collection Mongo `aitools` est vide), `/about` : « GPT / OpenAI ».

**Corrigé dans la base (26 modifications, sauvegarde complète avant, dans le dossier temporaire de la session)** : profil (résumé, texte « Mon histoire », double espace, `job2`, offres de L'atelier = textes du 04/12) ; étapes (accents S'ÉQUIPER, PRÉPARER LA VOIE, PROJET DE CORDÉE, ACCESSIBILITÉ, DÉVELOPPEUR FULL-STACK ; « Sept. 2023 » ; crochets retirés) ; projets (DGFiP : titre, rôle, « −50 % », « en production et utilisée par les agents » au lieu de « depuis 2 ans » ; YepGarage : rôle ; StockPulse : fautes, technologies, durée ; C+Paie, Portfolio, DressMeUp : « Développeur full-stack »).

**Vérifié** : aucune ancienne mention sur `/`, `/projects`, les trois fiches concernées, `/about`, `/contact`, `/ai-tools`, `/carnet` (texte visible et texte pour lecteurs d'écran).

**Reste à faire (contenu, dans /admin)** : ajouter l'étape de la mission en cours (organisme public, depuis décembre 2026) ; articles « Dev » et « Coulisses » du Carnet (seule la catégorie Trail existe) ; sources des chiffres affichés (30 → 52 %, 100+, −50 %, 500+), toujours en attente (décision 3 du 13/11).

