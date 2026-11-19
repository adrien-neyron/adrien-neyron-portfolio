# Cadrage de la refonte du portfolio — audit de l'existant

Dépôt analysé : `adrien-portfolio-nuxt`, branche `dev` (dernier commit local du 19/11/2026, 347 commits, 96 commits locaux en avance sur `origin/dev`). Analyse en lecture seule : aucun fichier applicatif modifié.

**Étiquettes.** [vérifié] = lu dans le code ou un fichier du dépôt (chemin cité). [déclaré] = affirmé par la documentation du dépôt, non revérifié. [non mesuré] = aucune mesure disponible. Je n'ai ni lancé le site, ni exécuté de build, de test, de Lighthouse ou de lecteur d'écran : tout ce qui touche au rendu, à la performance réelle et au responsive reste à mesurer. Je n'ai pas lu `assets/loop/loop.js` (446 Ko, 4 354 lignes) en entier : seulement sa structure et des points d'entrée.

---

## 0. Ce qu'il faut savoir avant tout

1. **Ce n'est pas un portfolio à refondre de zéro.** Le dépôt contient déjà une accueil 3D immersive aboutie (boucle de 5 scènes), WAYFINDER, une vue statique, un admin, des tests e2e avec axe, du SEO. La demande « refonte » est donc plutôt une **refonte éditoriale et de direction artistique** sur une base technique existante.
2. **Les 5 sections demandées recoupent presque 1:1 les 5 étapes existantes** (`data/navigation.ts`) :

| Section demandée | Étape existante (métaphore · libellé) | Scène / page |
|---|---|---|
| LE CAP | La trace · Accueil et déroulé | `/` (scène 1, montre GPS) |
| L'ATELIER | S'équiper · Outils développés | `/#equiper`, `/ai-tools`, `/outils/allure-denivele` |
| LES RÉALISATIONS | L'ascension · Les projets | `/#ascension`, `/projects`, `/projects/[id]` |
| LE PARCOURS | Le randonneur · Profil et blog | `/#randonneur`, `/about`, `/carnet` |
| LA PROCHAINE CORDÉE | Le bivouac · Me contacter | `/#bivouac`, `/contact` |

   Il s'agit donc surtout de **renommer et recadrer**, pas de reconstruire l'architecture.
3. **WAYFINDER existe déjà** (18–19/11/2026) : `utils/wayfinder.ts`, `plugins/wayfinder.client.ts`, `assets/css/wayfinder.css`, `docs/wayfinder.md`, tests `tests/unit/wayfinder.test.ts` et `tests/e2e/wayfinder.spec.ts`. Il complète bien le focus natif sans le remplacer (aucun `preventDefault`, aucun `tabindex` ajouté, contour natif conservé en repli, désactivé sous `prefers-reduced-motion` et `forced-colors`) [vérifié dans `docs/wayfinder.md` et `assets/css/wayfinder.css`]. Le travail restant est un cadrage, pas une création.
4. **FIELD MODE n'existe pas.** Aucune fonctionnalité de ce nom ou de ce type dans le code. Il existe des briques proches, à fédérer (voir §4.2).
5. **Écart entre la palette demandée et l'existante** : aucune des 4 couleurs proposées (#202925, #F1F0E9, #D9764E, #A6AE9F) n'apparaît dans le code. Le site utilise des tokens chauds (`--color-bg #F5F0E8`, `--color-accent #A84E20`/`#E07840`…) et des palettes de nuit bleu-vert (`#0E1A1F`) [vérifié dans `assets/css/main.css`]. Idem pour les typographies : voir §2.3.
6. **La documentation du dépôt n'est pas toujours fiable.** Deux écarts relevés : `docs/tests.md` annonce un job `lint` dans la CI qui n'existe pas dans `.github/workflows/ci.yml` ; `README.md` et `CLAUDE.md` décrivent des états antérieurs sur certains points (voir §6). J'ai donc vérifié dans le code avant de reprendre toute affirmation.
7. **7 fichiers vides non suivis** existent déjà dans `docs/` (`00-VISION.md`, `01-AUDIT- EXISTANT.md`, `02-DIRECTION-ARTISTIQUE.md`, `03-MAQUETTE-ET-SECTION copy.md`, `04-…copy.md`, `05-…copy.md`, `06-DECISIONS-TECHNIQUES.md`), tous à 0 octet. Ils ressemblent à un squelette de documentation de refonte préparé mais jamais rempli. Je n'y ai pas touché.

---

## 1. Audit technique de l'existant

### 1.1 Stack et conventions [vérifié : `package.json`, `nuxt.config.ts`]

- **Nuxt 3** (^3.13), **Vue 3.5** `<script setup>`, TypeScript `strict`, **Pinia**, **Tailwind 4** (via `@tailwindcss/vite`), `@nuxtjs/color-mode`, `@nuxt/image`, `@vueuse/motion`.
- **Three.js r128** installé sous l'alias `three-r128`, chargé uniquement par l'accueil ; `GLTFLoader.r128.js` embarqué dans `assets/loop/`.
- **Backend** Nitro dans `server/` : API REST (36 fichiers de routes), modèles Mongoose, Auth0 + `jose` pour l'admin (`server/utils/requireAuth.ts`), Vercel Blob (uploads), Resend (contact), Gemini + Unsplash (admin), Postgres déclaré.
- **Déploiement** Vercel. Pas de `vercel.json` : donc **aucun en-tête de sécurité configuré** dans le dépôt [vérifié : grep sur `nuxt.config.ts`, absence de `vercel.json`].
- **Conventions** documentées dans `CLAUDE.md` : couleurs uniquement par rôles (jamais de couleur brute), symétrie jour/nuit, « une fonctionnalité non documentée n'est pas terminée », une branche courte par changement.

### 1.2 Architecture : deux « sites » dans un seul dépôt

| | Accueil (boucle) | Pages classiques |
|---|---|---|
| Layout | `layouts/loop.vue` (5 lignes) + `components/loop/LoopHome.vue` | `layouts/default.vue` (79 lignes) |
| Source | `assets/loop/loop.html` (36 Ko) + `loop.js` (446 Ko) + `loop.css` (174 Ko compilé depuis `loop.source.css`, 158 Ko) | Vue + Tailwind + `assets/css/main.css` |
| Styles | Jetons `--bg --fg --acc --brand…`, cantonnés derrière `html.loop-on` (script `scripts/scope-loop-css.cjs`) | Jetons `--color-*` |
| Fonts | Cormorant Garamond (titres), JetBrains Mono (interface) | Inter, DM Serif Display, JetBrains Mono |
| Rendu | Balisage HTML injecté via `v-html` (`LoopHome.vue`) ; 3D démarrée au premier geste | Pages Nuxt SSR |

`docs/audit-coherence.md` [déclaré] documente la décision d'aligner les pages sur la charte de la boucle ; je n'ai pas vérifié l'avancement des étapes cochées.

### 1.3 Fonctionnement de l'accueil [vérifié : `LoopHome.vue`, `server/plugins/home-low-priority-js.ts`, `server/api/loop-content.get.ts`]

- Premier écran rendu côté serveur, 100 % HTML (titre, accroche, montre en SVG), lisible sans JavaScript (`noscript` présent).
- Le JS d'entrée Nuxt est retardé après l'événement `load` ; la 3D (three.js + `loop.js` + GLTFLoader + contenu admin) se charge au premier geste ou 1,2 s après l'affichage.
- Appareil léger, économiseur de données, 2G ou ≤ 2 Go de mémoire → **vue statique d'office** (`isLiteDevice()`). La vue statique est aussi activée par `prefers-reduced-motion` ou par un choix mémorisé (`localStorage['asc-static']`).
- Contenu piloté par `/admin` avec repli sur du texte codé en dur ; cache CDN de 60 s sur `/api/loop-content`.

### 1.4 Dépendances : observations

| Constat | Preuve | Recommandation |
|---|---|---|
| `sweetalert2` déclarée mais **non importée** par le code applicatif | grep sur `pages components layouts composables stores utils server plugins data` : aucune occurrence | Supprimer |
| `pg` et `server/lib/pgsql.ts` : aucun appelant ; README dit « non utilisée » | grep : seul `pgsql.ts` lui-même | Supprimer ou documenter pourquoi on garde |
| `baseline-browser-mapping` et `caniuse-lite` en `dependencies` (outils de build, pas du runtime) | `package.json` | Déplacer en `devDependencies` ou supprimer |
| `@vueuse/motion` : usage minime (`components/ui/AnimatedSection.vue`, `stores/profile.ts`) | grep | Évaluer si on la garde (poids, mouvement réduit) |
| **`eslint` et plugins absents de `package.json` et de `node_modules`** alors que le script `lint` et `eslint.config.js` existent | `ls node_modules/.bin` : seuls `vitest` et `playwright` | `npm run lint` ne peut pas s'exécuter en l'état : à corriger avant tout lot qualité |
| Deux versions de three coexistent potentiellement (`three-r128` alias + `three` transitif de Nuxt/devtools) | `package.json` | À confirmer au build |

### 1.5 Recensement des fonctionnalités

| Domaine | Contenu | Preuve |
|---|---|---|
| Accueil 3D | 5 scènes : montre GPS 3D, outils, carte des étapes, scène chaussure/flaque (profil, carnet), bivouac (contact). Menus Étapes/Outils, Jour/Nuit, Pause, Son, Vue statique, visite guidée | `assets/loop/loop.html`, `loop.js` (`sceneIndex`, `announce`, `staticView`, `gotoHash`) |
| Pages | `/about`, `/projects`, `/projects/[id]`, `/ai-tools`, `/outils/allure-denivele`, `/carnet`, `/carnet/[slug]`, `/contact`, `/mentions-legales`, `/accessibilite`, `error.vue` | `pages/`, `error.vue` |
| Admin | CRUD projets, étapes, carnet, profil, outils IA ; upload ; génération d'article (Gemini) ; photos d'ambiance (Unsplash) | `pages/admin/**`, `server/api/admin/**` |
| SEO | `usePageSeo` sur toutes les pages publiques, `robots.txt` et `sitemap.xml` dynamiques, JSON-LD sur l'accueil | `composables/usePageSeo.ts`, `server/routes/*`, `pages/index.vue` |
| Contact | `POST /api/contact` (Resend), honeypot | `server/api/contact.post.ts`, `pages/contact.vue` |
| Données | Mongo + repli statique dans `data/` | `stores/*.ts`, `data/*.ts` |

### 1.6 Contenus, images, projets présents

- **Projets** (`data/projects.ts`, repli ; la source réelle est Mongo, non consultée) : Click2SellSite (accessibilité), CoachFlow, RunFit Advisor, Job Search Automator, Outil Métier DGFiP, DressMeUp. Statuts : « En production », « En cours », « Case study pro ».
- **Étapes** (`data/stages.ts`) : UCPA/Decathlon (2010–2021), freelance (2021–2023), DGFiP via BeTeam (2023–2025), projets personnels (2025–2026), Tyredating/YepGarage (2026), étape finale « à écrire ».
- **Images** : couvertures de projets en WebP (`public/recentprojects/`), 4 fonds de héros en WebP à deux tailles (`public/loop/hero-*.webp`), un modèle 3D de chaussure (`public/models/trail-shoe.glb`, 872 Ko).
- **Photographies de montagne** : aucune photo de montagne propre identifiée comme telle ; l'univers montagne passe par la 3D, les courbes de niveau et les fonds de gorge/canyon. **À confirmer** : disposez-vous de photos personnelles à intégrer ?
- **Contenu non vérifié** : tous les chiffres affichés (voir §5, risque R1).

---

## 2. Audit UX/UI

### 2.1 Points forts [vérifiés dans le code ou la doc du dépôt]

- Concept cohérent et reconnaissable (trace GPS du sommet au bivouac), accroche « Beaucoup ont le cap. Peu connaissent le sentier. », vocabulaire d'aventure tenu jusque dans le menu (« métaphore · libellé »).
- Navigation unique alimentée par `data/navigation.ts` (accueil, en-tête des pages, pied de page).
- Changement de page accessible : focus sur le `h1` + annonce `aria-live` (`layouts/default.vue`).
- Parcours clavier déjà conçu comme une expérience (WAYFINDER, rail d'altitude « 02 / 05 »).
- Fiche projet orientée récit (Défi → Solution → Résultat) et vue statique éditoriale à part entière (`docs/preferences-visiteur.md`).

### 2.2 Constats UX

| # | Constat | Preuve | Statut |
|---|---|---|---|
| U1 | **Deux univers visuels** : accueil (Cormorant + palette nuit/jour de la boucle) vs pages (Inter + DM Serif + tokens `main.css`). Rupture au premier clic hors accueil | §1.2 ; `docs/audit-coherence.md` | [vérifié côté code] ; ressenti visuel [non vérifié] |
| U2 | Hero mobile : titre puis grand vide, ni montre ni bouton « Visite guidée » dans la première vue (émulation 375×812) | `CLAUDE.md` (audit du 13/11, site en ligne) | [déclaré, non revérifié, à tester sur téléphone réel] |
| U3 | 7 cibles sur 47 sous 44 px en mobile ; Lighthouse signale `target-size` sur les zones `.hot` du cadran (a11y 95 en mobile) | `CLAUDE.md` ; `docs/performance.md` | [déclaré] |
| U4 | `/outils` répond 404 alors que « Outils » est un item du menu (le panneau « Outils » est en réalité les réglages, pas une page) ; le sitemap ne contient pas `/outils` mais `/outils/allure-denivele` | `data/navigation.ts`, `server/routes/sitemap.xml.ts`, `pages/outils/` | [vérifié] : ambiguïté de libellé à lever |
| U5 | Lien/bouton « Espace admin » dans le panneau Outils, visible de tous les visiteurs | `components/navigation/ToolsList.vue`, `AdminNavButton.vue` | [vérifié] |
| U6 | Parcours daté et chiffres encore à trancher : « 10 ans », « 11 ans », « 5 ans de code » vs chronologie 2021/2023 | `CLAUDE.md` (décision du 18/11 : 11 + 5, reste à vérifier la chronologie de `/about`) | [déclaré] |
| U7 | Positionnement : `data/projects.ts` utilise encore « Développeur Full-Stack » (CoachFlow l.81, RunFit l.111, DGFiP l.164, DressMeUp l.200) alors que le site se présente « front-end Vue 3 / accessibilité » | `data/projects.ts` | [vérifié sur le repli ; la base Mongo peut différer] |
| U8 | Fiches projet écrites pour des développeurs, pas pour des clients ; pas d'offre explicite « ce que je peux faire pour vous » | `design/audit-projets-clients.md` (projet claude.ai) ; `CLAUDE.md` | [déclaré] |
| U9 | Plus de 40 sections « finitions » dans `CLAUDE.md` (cairns, goutte, pluie, cadran, etc.) : la boucle est très travaillée, mais **la lisibilité du discours professionnel** (qui est Adri, que vend-il) passe après l'expérience | `CLAUDE.md` | Observation, à arbitrer (voir décision D2) |

### 2.3 Écarts entre la direction artistique envisagée et l'existant

| Élément | Demandé | Existant | Écart |
|---|---|---|---|
| Palette | Deep Forest `#202925`, Warm Paper `#F1F0E9`, Signal Orange `#D9764E`, Stone Grey `#A6AE9F` | Pages : `#F5F0E8` / `#A84E20` (jour), `#1A1410` / `#E07840` (nuit), nuit bleue `#0E1A1F`. Boucle : `--bg #F4F8FA`/`#070A0E`, `--acc #DF6C4F`/`#E26D3B`, etc. | **Les 4 valeurs ne sont pas dans le code** |
| Contraste de l'orange | Signal Orange `#D9764E` comme accent | Le site a dû assombrir son orange à `#A84E20` (4,8:1 sur le fond) pour le texte | Contrastes calculés sur vos couleurs : `#D9764E` sur `#F1F0E9` = **2,76:1** (échoue même le seuil de 3:1 des composants : ni texte, ni trait porteur de sens) ; `#D9764E` sur `#202925` = 4,73:1 (texte correct en mode sombre) ; `#A6AE9F` sur `#F1F0E9` = **2,0:1** (décoratif uniquement en clair) et sur `#202925` = 6,53:1 ; `#202925` sur `#F1F0E9` = 13,08:1. Il faut donc un orange foncé pour le clair (comme le `#A84E20` actuel) |
| Serif titres | Serif éditoriale | DM Serif Display (pages), Cormorant Garamond (accueil) | Deux serifs : à unifier |
| Sans UI | Sans moderne | Inter (variable) | OK |
| Mono | Monospace pour données | JetBrains Mono (variable) | OK |
| Mode haute lisibilité | FIELD MODE | Inexistant | Création |

---

## 3. Audit accessibilité et performances

### 3.1 Accessibilité — mesures en place [vérifiées]

- `lang="fr"`, un seul `h1`, repères `main/nav/header/footer`, lien d'évitement, focus programmé sur le titre après navigation, 8 `canvas` en `aria-hidden`, 5 `dialog` natifs, `noscript` (`assets/loop/loop.html`).
- Contenu de l'accueil 100 % HTML ; 3D décorative.
- `prefers-reduced-motion` → vue statique ; bouton Pause ; réglage Jour/Nuit partagé.
- Tests axe sur 8 pages × 2 thèmes avec `reducedMotion: 'reduce'`, toute règle autre que `color-contrast` à 0, et **baseline de contraste désormais à 0 partout** (`tests/e2e/a11y-baseline.json`) — la dette de 32 nœuds de l'audit du 03/11 est donc soldée **dans ce fichier** (à confirmer par une exécution réelle).
- Formulaire de contact : états annoncés (`role="status"` / `alert`) et validation par champ (commentaires de `pages/contact.vue`).
- Page « photo révélée au survol » de `/about` corrigée : c'est maintenant un `button` avec `aria-pressed`, activable au clic, au clavier et au survol (`pages/about.vue` l.74–83).

### 3.2 Accessibilité — limites et points d'attention

| # | Point | Preuve | Gravité |
|---|---|---|---|
| A1 | axe sur l'accueil est mesuré en **mouvement réduit** (donc vue statique) : la scène 3D animée et les interactions (cadran, cartes, visite guidée) ne sont pas couvertes par l'automatique | `a11y.spec.ts` (`test.use({ reducedMotion: 'reduce' })`) | Haute |
| A2 | Aucun test lecteur d'écran (VoiceOver, NVDA) ni test clavier complet de la visite guidée consigné | `CLAUDE.md` (« Avant toute mise en ligne ») | Haute |
| A3 | Cibles < 44 px (zones `.hot`, 7/47 mesurés) vs règle interne ≥ 44 px (le critère WCAG 2.1 AA est 24 px en 2.2, 44 px est du AAA en 2.1 : bon choix de rester ambitieux) | §2.2 U3 | Moyenne |
| A4 | Honeypot : conteneur en `position:absolute; left:-9999px; aria-hidden="true"` mais champ potentiellement focusable au clavier ; vérifier `tabindex="-1"` et `autocomplete="off"` | `pages/contact.vue` l.145 | Moyenne [à vérifier] |
| A5 | Les rendus 3D de la scène « chaussure / flaque / pluie » comportent des effets lumineux et mouvements (gouttes, caustiques) : critère 2.3.1 (pas de flash > 3/s) et 2.2.2 (pause > 5 s) à contrôler | `CLAUDE.md` sections « Rain », « Flaque » | Moyenne [à vérifier] |
| A6 | La déclaration d'accessibilité (`/accessibilite`) affirme un état de conformité : son contenu doit refléter des **tests réels datés** | `pages/accessibilite.vue` | À relire |

### 3.3 Performances — mesures existantes (non revérifiées)

Source : `docs/performance.md` et `docs/lighthouse/*.json` (Lighthouse 12.6.1, médiane de 3 passages, **build local, sans compression**, Chrome headless sans GPU).

| Date | Contexte | Perf | A11y | BP | SEO | LCP | TBT | Poids |
|---|---|---|---|---|---|---|---|---|
| 14/11/2026 | accueil, mobile, avant phase 3 | 37 | 95 | 100 | 100 | 6,6 s | 4,8 s | n.d. |
| 14/11/2026 | accueil, mobile, après phase 3 | 44 | 95 | 100 | 100 | 6,7 s | 1,3 s | n.d. |
| 14/11/2026 | accueil, bureau, après phase 3 | 70 (68–81) | 100 | 100 | 100 | 1,4 s | 0,63 s | 1 875 Ko |

**L'objectif interne « perf ≥ 90 mobile » n'est donc pas atteint** sur l'accueil (44 mesuré). La mesure est biaisée à la baisse (pas de GPU, pas de compression) mais ne peut pas être présentée comme un résultat. **Aucune mesure** disponible pour les autres pages ni pour la production [non mesuré]. Un audit du 13/11 en ligne annonce ≈ 0,55 Mo / 35 requêtes avant interaction, LCP ≈ 2,4 s (bureau, une seule charge) [déclaré].

### 3.4 Performances — coûts identifiés dans le code

| # | Coût | Preuve | Mitigation en place |
|---|---|---|---|
| P1 | `loop.js` 446 Ko non minifié dans le dépôt (compression au build non vérifiée) + three r128 (~600 Ko) + GLTFLoader (95 Ko) : ~250 Ko compressés annoncés | `assets/loop/`, commentaires de `LoopHome.vue` | Chargement différé après `load` et au premier geste |
| P2 | `loop.css` 174 Ko, injecté **inline** dans le HTML de l'accueil (≈ 12 Ko compressés annoncés) | `LoopHome.vue` (`style: [{ textContent: loopCss }]`) | Évite une requête bloquante, alourdit le HTML |
| P3 | 8 canvas WebGL / contextes ; DPR plafonné via `QDPR()` ; qualité réglable (`setQuality`) | `loop.js` l.323, 2107, 4287 | Plafond de DPR présent ; **pause hors écran / onglet caché non retrouvée** par recherche rapide (`visibilitychange` / `IntersectionObserver` : 0 résultat dans `loop.js`) [à vérifier] |
| P4 | Effets coûteux de l'étape « Persévérer » : goutte réfractive, pluie en volume (InstancedMesh), caustiques, éclaboussure 3D | `CLAUDE.md` (commits récents) | Coupés en mouvement réduit |
| P5 | `FEU_DE_CHEMINEE.mp3` 6,8 Mo, `NATURE.mp3` 1,9 Mo dans `public/` | `du -ah public` | `preload="none"` annoncé |
| P6 | Poids du dépôt suivi par git : `content/sample_*.glb` 10,2 Mo, `models-src/trail-shoe.original.glb` 6 Mo, dossier `Claude outputs/` avec un bundle git de 219 Ko | `git ls-files` | Hors déploiement mais alourdit le clone |
| P7 | Compression Draco/KTX2 du GLB impossible en l'état (r128 + `fitModel`) | `CLAUDE.md` (« tension à trancher ») | Décision en attente |
| P8 | Hotlink d'images Unsplash (`images.unsplash.com`) non optimisées par `@nuxt/image` | `CLAUDE.md` | Exigence de licence Unsplash |

### 3.5 Responsive

- La boucle compte **99 blocs `@media`** dans `loop.source.css` (breakpoints 900 / 1000 px, `max-height:700px`, `hover/pointer`, `reduced-motion`) [vérifié].
- Vue statique conçue « tout dans le flux, colonne 1 040 px, 400 % de zoom » (`docs/preferences-visiteur.md`) [déclaré].
- Aucun test de rendu mobile réel consigné ; le seul indice (hero mobile vide, cibles < 44 px) est une émulation d'audit externe [déclaré].
- Le viewport n'est pas défini dans `nuxt.config.ts` (Nuxt injecte le viewport par défaut) ; ne bloque pas le zoom [vérifié par absence de `maximum-scale` dans la config].

---

## 4. Fonctionnalités à conserver, améliorer, supprimer

### 4.1 Tableau de décision

| Fonctionnalité | Décision | Intérêt | Complexité | Impact |
|---|---|---|---|---|
| Concept trace GPS / cordée et accroche | **Conserver** | Identité forte et déjà cohérente avec le parcours | — | Haut |
| Boucle d'accueil 3D (5 scènes) | **Conserver, alléger** | Signature « Awwwards » | Élevée (446 Ko JS monolithique) | Haut |
| Vue statique + `prefers-reduced-motion` + appareil léger | **Conserver, promouvoir** | Garantit l'accessibilité de base ; socle de FIELD MODE | Faible | Haut |
| WAYFINDER | **Conserver** ; auditer clavier réel et VoiceOver | Fonction distinctive déjà livrée et testée | Faible | Moyen |
| Admin + Mongo + repli statique | **Conserver** | Permet d'éditer sans déployer | — | Moyen |
| Tests unit + e2e + axe + baseline | **Conserver, étendre** (axe sur accueil animé, FIELD MODE) | Preuve de qualité | Moyenne | Haut |
| SEO (usePageSeo, sitemap, robots, JSON-LD) | **Conserver, compléter** (OG 1200×630 par page/projet, `twitter:card` large, domaine unique) | Aperçus de partage | Faible | Moyen |
| Pages classiques (about, projects, carnet…) | **Améliorer** : harmoniser charte et typo avec l'accueil | Supprime la rupture d'univers | Moyenne | Haut |
| Fiches projets | **Améliorer** : gabarit client (problème → action → résultat → « pour votre projet »), chiffres sourcés | Conversion contact | Moyenne | Haut |
| Carnet | **Conserver en rubrique secondaire** (conforme à votre demande) | SEO long terme | Faible | Faible |
| Lecteur audio d'ambiance (MP3 sur les pages) vs Web Audio de la boucle | **Unifier ou supprimer** (deux systèmes) | Cohérence, poids | Faible | Moyen |
| `sweetalert2`, `pg`/`pgsql.ts`, dépendances de build en `dependencies` | **Supprimer** | Hygiène | Faible | Faible |
| `heroTitle`, `headerSubtitle` (champs admin orphelins) | **Supprimer ou relier** | Évite la confusion | Faible | Faible |
| Lien « Espace admin » dans la navigation publique | **Déplacer** (URL non liée ou pied de page discret) | Réduit la surface perçue | Faible | Faible |
| Photo d'ambiance Unsplash + recherche Gemini | **Évaluer** : utile en admin, mais images génériques, hotlink et crédit à gérer ; des visuels réels de projets valent mieux | Crédibilité | Faible | Moyen |
| Effets 3D les plus coûteux (pluie en volume, caustiques, goutte réfractive) | **Réévaluer** au regard du budget perf | Gain TBT/LCP | Moyenne | Moyen |
| FIELD MODE | **Créer** (§4.2) | Fonction distinctive et utile | Moyenne | Haut |

### 4.2 FIELD MODE : ce qui existe déjà et ce qui manque

Briques existantes réutilisables [vérifiées] : vue statique (`asc-static`), bouton Pause (`#tgPause`, `ToolsList.vue`), Jour/Nuit, mode « appareil léger », `forced-colors` pris en compte dans WAYFINDER, `prefers-reduced-motion`, baisse de qualité 3D (`setQuality`).

Manque : un **réglage unique et mémorisé** qui les regroupe, plus ce qu'aucun élément actuel ne fait :
- contraste renforcé (tokens dédiés, ≥ 7:1 pour le texte, contours ≥ 3:1 plus épais) ;
- arrêt réel des rendus coûteux (pause WebGL, `renderer.setAnimationLoop(null)`), pas seulement le masquage ;
- aides clavier : liens de saut par section, focus plus épais ;
- synchronisation avec `prefers-contrast: more` (aucune occurrence dans le code aujourd'hui) [vérifié par grep].

Contrainte de conception conforme à votre demande : **le site de base doit rester conforme sans FIELD MODE** ; le mode est une aide supplémentaire, jamais une condition.

---

## 5. Risques et dépendances

| # | Risque | Probabilité | Impact | Mitigation |
|---|---|---|---|---|
| R1 | **Chiffres et noms non sourcés** : « 30 → 52 % de conformité RGAA », « 100+ sites corrigés », « −50 % de temps de traitement », « 500+ personnes formées », « management jusqu'à 25 personnes », « −80 % de temps de candidature », noms DGFiP/BeTeam/Euromaster/Tyredating. Aucune source ni autorisation de citer dans le dépôt | Élevée | Élevé (crédibilité, risque contractuel) | Demander à Adri sources et accords écrits ; sinon retirer ou formuler sans chiffre. Je ne reprends aucun de ces chiffres comme vérifiés |
| R2 | Performance mobile de l'accueil sous l'objectif (44 mesuré contre ≥ 90 visé), mesures biaisées | Élevée | Élevé (recruteur sur mobile) | Mesure réelle (PageSpeed, vrai téléphone), budget perf validé, allègement |
| R3 | Monolithe `loop.js` (446 Ko, non modulaire, hors lint, hors typage) : tout lot « DA » sur l'accueil est risqué et lent | Élevée | Élevé | Cartographier d'abord ; découper par scène ; tests de contrat existants (`loopMarkup`, `loopTokens`) |
| R4 | Refonte de palette : `loop.css` est **compilé** depuis `loop.source.css` via un script ; oublier de recompiler désynchronise l'accueil | Moyenne | Moyen | Ajouter une vérification en CI |
| R5 | Régression d'accessibilité en changeant palette/typo : la baseline de contraste est à 0, le moindre écart casse la CI | Moyenne | Moyen (bénéfique) | Utiliser les tests comme filet ; valider les paires de couleurs avant intégration |
| R6 | Deux domaines Vercel (`adrienneyronportfolio` et `adrien-neyron-portfolio`) : canonical/OG/sitemap sur l'un seulement | Moyenne | Moyen (SEO) | Choisir un domaine, redirection 301 de l'autre |
| R7 | En-têtes de sécurité absents (CSP, X-Content-Type-Options, Referrer-Policy, Permissions-Policy) ; CSP délicate avec `v-html` et styles inline | Moyenne | Moyen | Lot dédié après stabilisation |
| R8 | CI incomplète : pas de job lint alors que la doc l'affirme ; `eslint` non installé | Élevée | Faible/Moyen | Installer, ajouter l'étape, corriger la doc |
| R9 | Dépôt local en avance de 96 commits sur `origin/dev` et branche de travail annoncée `feat/ascension` introuvable localement | Moyenne | Moyen (perte de travail) | Pousser/sauvegarder avant de commencer, clarifier la branche de base |
| R10 | Photos de montagne et visuels produits : droits (photos personnelles, Unsplash), confidentialité des captures de missions | Moyenne | Moyen | Inventaire des droits avant intégration |
| R11 | Dépendance à des services tiers : Mongo (pause du plan gratuit possible), Auth0, Resend (`onboarding@resend.dev` en expéditeur par défaut), Vercel Blob | Moyenne | Faible/Moyen | Le repli statique couvre l'affichage ; contact dépend de Resend |
| R12 | Tension GLB/Draco (r128 lit les attributs bruts) | Faible | Moyen | Décision explicite avant de compresser |

---

## 6. Écarts relevés entre documentation et code

1. `docs/tests.md` : « job **lint** » en CI → absent de `.github/workflows/ci.yml` (jobs : `unit`, `e2e`).
2. `eslint.config.js` présent, script `lint` présent, mais **aucune dépendance ESLint** dans `package.json`.
3. `CLAUDE.md` > Architecture mentionne `ui.ts` (store) et `components/background/` « Three.js 3D scene, particle effects, music » : `stores/ui.ts` n'existe pas ; `AppBackground.vue` ne contient que des halos CSS floutés.
4. Les audits du 03/11 signalaient un `README` d'une ligne : il est désormais complet (3 Ko, `README.md`).
5. La branche annoncée `feat/ascension` n'existe pas localement ; le travail est sur `dev`.
6. Les audits du 03/11 (dans le projet claude.ai) listaient comme ouverts `robots.txt`, sitemap, page d'erreur, OG par page, mentions légales, déclaration d'accessibilité, lint cassé, suivi des visiteurs RGPD, baseline de contraste : **tous sont désormais présents dans le code**, sauf le lint (voir 1–2) ; à valider en exécutant les tests.

---

## 7. Proposition d'architecture cible

### 7.1 Principes

1. **Garder Nuxt 3 / Vue 3 / TypeScript et l'architecture multi-URL** : une URL par section (SEO, partage, RGAA) ; l'accueil reste l'immersion, les pages en sont le détail.
2. **Une seule charte** : un jeu de tokens unique (couleurs, typo, espacements) consommé par la boucle et par les pages ; la boucle et le site lisent les mêmes variables CSS.
3. **Contenu toujours en HTML**, 3D décorative, repli sans JavaScript (principes déjà en place).
4. **Capacités avant effets** : budget de performance et FIELD MODE conçus en même temps que la DA.

### 7.2 Mapping des sections

| Section | URL cible | Remarque |
|---|---|---|
| LE CAP | `/` | Identité, proposition de valeur, un seul appel à l'action principal |
| L'ATELIER | `/atelier` (alias de `/ai-tools` + calculateur) | Lève l'ambiguïté du libellé « Outils » ; 301 depuis `/ai-tools` |
| LES RÉALISATIONS | `/realisations`, `/realisations/[slug]` | 4–5 réalisations complètes plutôt qu'une longue liste ; 301 depuis `/projects/*` |
| LE PARCOURS | `/parcours` (+ méthode) | Chronologie unique, cohérente avec `data/stages.ts` |
| LA PROCHAINE CORDÉE | `/contact` (ou `/cordee`) | Offre explicite (audit RGAA, remédiation Vue 3, front-end), e-mail visible, formulaire |
| Carnet (secondaire) | `/carnet` | Hors des cinq sections principales |

Les renommages d'URL sont une **décision** (D4), pas une évidence : ils imposent des redirections 301, une mise à jour du sitemap, des liens internes et des tests.

### 7.3 Système de design

- Tokens en deux couches : **primitives** (`--forest-900: #202925`, `--paper-100: #F1F0E9`, `--orange-500: #D9764E`, `--stone-400: #A6AE9F`…) puis **rôles** (`--bg`, `--fg`, `--muted`, `--accent`, `--accent-text`, `--focus`, `--line`) pour jour, nuit et FIELD MODE.
- Tout couple texte/fond validé automatiquement (test unitaire de contraste, sur le modèle de `tests/unit/loopTokens.test.ts`).
- Typographies : une serif titre (Cormorant ou DM Serif, à trancher, puis unifier), Inter pour l'interface, JetBrains Mono pour données/repères ; polices locales, sous-ensemble latin (déjà fait).
- Source unique des jetons dans un fichier partagé (CSS) importé par `main.css` et par `loop.source.css` ; la compilation scopée de la boucle reste, mais lit les mêmes valeurs.

### 7.4 Découpage de la boucle (progressif)

Ne pas réécrire `loop.js` d'un bloc. Cible : modules par scène (`scenes/watch`, `tools`, `map`, `puddle`, `bivouac`), chargés **à la demande** quand la scène approche, avec une API commune (`mount`, `pause`, `resume`, `destroy`). Prérequis : mesurer d'abord ce qui coûte réellement (profil de charge par scène).

### 7.5 FIELD MODE et WAYFINDER

- `html[data-field="on"]` + `localStorage['asc-field']` + `@media (prefers-contrast: more)` comme déclencheur automatique **proposé**, jamais imposé.
- FIELD MODE appelle : vue statique, pause WebGL, tokens haut contraste, focus renforcé, suppression des effets décoratifs.
- WAYFINDER inchangé dans son principe ; adapter ses couleurs aux nouveaux tokens et ajouter les liens de saut par section.

### 7.6 Performance et qualité cibles (à valider, voir D6)

Point de départ proposé par vos audits : ≤ 0,8 Mo avant interaction, LCP mobile ≤ 2,5 s, CLS ≤ 0,05, INP ≤ 200 ms. À mesurer sur production avant d'en faire un engagement public.

---

## 8. Plan de réalisation en lots

Chaque lot : une branche courte, un commit clair, documentation mise à jour, tests verts. Complexité : S (< ½ j), M (≈ 1–2 j), L (≈ 3–5 j), XL (> 1 semaine). Ces estimations sont indicatives.

| Lot | Contenu | Intérêt | Complexité | Impact | Dépendances |
|---|---|---|---|---|---|
| **L0 — Sécuriser la base** | Pousser les 96 commits locaux, clarifier la branche de base, installer ESLint, ajouter le job lint, nettoyer deps mortes, ranger les 7 docs vides, archiver `Claude outputs/` | Éviter toute perte et partir d'une CI fiable | S | Moyen | Décision D1 |
| **L1 — Mesurer** | Lighthouse mobile/bureau sur build **et** production (7 pages), PageSpeed, test sur 1 iPhone Safari + 1 Android moyen de gamme, parcours clavier, VoiceOver/NVDA ; consigner dans `docs/performance.md` | Remplacer les suppositions par des mesures | M | Élevé | L0 |
| **L2 — Vérité du contenu** | Sources et accords de citer pour chaque chiffre/nom ; trancher les durées ; intitulés alignés sur « front-end Vue 3 / accessibilité » ; retirer ce qui n'est pas sourcé | Crédibilité professionnelle | M (dépend de vos réponses) | Élevé | D3 |
| **L3 — Charte unique** | Primitives + rôles (§7.3), palette validée en contraste, unification serif, migration pages puis boucle, recompilation `loop.css` | Fin de la rupture d'univers, nouvelle DA | L | Élevé | D2, L1 |
| **L4 — Architecture éditoriale** | 5 sections, URL cibles, redirections 301, sitemap, menu « métaphore · libellé », lien admin déplacé, OG 1200×630 | Lisibilité de l'offre | M–L | Élevé | D4, L3 |
| **L5 — Réalisations et offre** | Gabarit client des fiches, 4–5 projets complets, visuels nets, bloc « ce que je peux faire pour vous », CTA contact | Conversion recruteur/client | L | Élevé | L2, L4 |
| **L6 — FIELD MODE** | Réglage unique, tokens haut contraste, arrêt réel du rendu, liens de saut, tests e2e + axe en mode champ | Fonction distinctive, accessibilité renforcée | M–L | Élevé | L3 |
| **L7 — Performance de l'accueil** | Profil par scène, chargement à la demande, réduction des effets les plus coûteux, minification/compression vérifiées, audio unifié, budget en CI | Atteindre le budget mobile | L–XL | Élevé | L1, D6 |
| **L8 — Parcours et photos** | Chronologie unique, photographies de montagne et portraits (droits vérifiés), section méthode | Humaniser et illustrer | M | Moyen | L2, D5 |
| **L9 — Sécurité et finitions** | En-têtes de sécurité, domaine unique, JSON-LD enrichi, honeypot, déclaration d'accessibilité mise à jour avec tests réels | Mise en production propre | M | Moyen | L1, D1 |
| **L10 — Éditorial et lancement** | Carnet (article making-of), audit final complet, relecture contenus | Lancement | M | Moyen | L1–L9 |

**Ordre recommandé** : L0 → L1 → L2 (en parallèle de L3) → L4 → L5 → L6 → L7 → L8/L9 → L10. L1 et L2 sont à faire **avant** la DA : sans mesure ni contenu vérifié, on risque de polir ce qui sera retiré ou allégé.

---

## 9. Décisions à prendre avant le lancement

| # | Décision | Pourquoi elle bloque |
|---|---|---|
| D1 | Branche de base (`dev`, `main`, nouvelle branche ?) et sauvegarde des 96 commits locaux ; un seul domaine de production | Éviter toute perte ; conditionne sitemap/OG |
| D2 | Palette : adopter vos 4 couleurs telles quelles (avec un orange texte plus foncé) ou conserver les tokens actuels ? Une ou deux serifs ? | Détermine l'ampleur de L3 |
| D3 | Pour chaque chiffre et nom de client : source, date, autorisation de citer (DGFiP, BeTeam/Amiltone, Euromaster, Tyredating) | Bloque L2 et L5 |
| D4 | Renommer les URL (`/atelier`, `/realisations`, `/parcours`) ou garder `/ai-tools`, `/projects`, `/about` avec de nouveaux libellés ? | Impact SEO/redirections |
| D5 | Photos : lesquelles possédez-vous (montagne, portraits) ? | Bloque L8 |
| D6 | Budget de performance : objectif interne ou engagement public ? Quelle cible mobile ? | Cadre L7 |
| D7 | Le monolithe `loop.js` : on le découpe progressivement (L7) ou on le garde en l'état et on ne touche qu'au CSS/HTML ? | Cadre le coût de toute la DA sur l'accueil |
| D8 | Admin et photos Unsplash/Gemini : on conserve ces outils ? | Hygiène et surface d'attaque |

---

## 10. Ce qui n'a pas été vérifié

- Aucune exécution : pas de `npm run dev/build/test/lint`, pas de Lighthouse, pas de lecture du site en ligne, pas de test mobile réel.
- Contenu Mongo réel (seul le repli statique `data/` a été lu) ; le site en production peut différer.
- Le contenu de `assets/loop/loop.js` au-delà de sa structure et de quelques points d'entrée ; le comportement exact de la pause hors écran reste à confirmer.
- `.env` : non lu (secrets).
- Le contenu du CV PDF, des fichiers `context/*.md` en détail (seules leurs sections résumées dans `CLAUDE.md` ont été lues).
- Le projet claude.ai « Portfolio » contient d'anciens audits (03/11, 15/10) : leur état est antérieur aux évolutions du code décrites ici et n'a servi que de point de comparaison.
