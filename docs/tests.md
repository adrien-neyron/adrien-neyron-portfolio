# Tests — filet de sécurité avant la production

Objectif : qu'une erreur (régression, route admin non protégée, page cassée, contraste, etc.) soit détectée **avant** le déploiement.

## Lancer les tests

| Commande | Rôle | Prérequis |
|---|---|---|
| `npm test` | Tests unitaires (Vitest), ~quelques secondes | `npm install` |
| `npm run test:watch` | Idem, en continu | |
| `npm run test:coverage` | Unitaires + couverture (plancher bloquant : 50 % lignes, à relever progressivement) | |
| `npm run test:e2e` | Navigateur réel (Playwright) + accessibilité (axe) | `npm run build` puis `npx playwright install chromium` |
| `npm run test:all` | Les deux | |

Les e2e démarrent eux-mêmes le serveur de production (`node .output/server/index.mjs`, port 3100) **sans base de données** (`MONGODB_URI` et `POSTGRES_URL` vides) : ils vérifient donc aussi le mode dégradé (repli sur les données statiques). Il faut donc **reconstruire (`npm run build`) avant `test:e2e`**.
**Important** : `runtimeConfig` est figé au build avec les valeurs de ton `.env`. Le serveur de test les neutralise via `NUXT_MONGODB_URI` / `NUXT_POSTGRES_URL` vides (`playwright.config.ts`) ; sans cela les tests se connecteraient à la vraie base (et attendraient 30 s son délai de connexion). Si tu ajoutes un secret dans `runtimeConfig`, neutralise-le de la même façon.
Si un test échoue en masse : un ancien serveur est peut-être resté actif sur le port 3100 (`lsof -ti :3100 | xargs kill`). Le serveur n’est plus réutilisé par défaut (`E2E_REUSE_SERVER=1` pour le permettre).
Variables utiles : `CHROMIUM_PATH` (navigateur Chromium déjà installé), `E2E_SERVER_LOGS=1` (affiche les logs du serveur).

## Ce qui est couvert

### Unitaire (`tests/unit/`)
- `trail`, `badges`, `data` : logique et données statiques (cohérence, champs obligatoires).
- `allure` : calculateur d'allure (`utils/allure.ts`) — formules, formats, entrées vides/invalides.
- `loopMarkup` : injection des textes admin dans `loop.html` (contrat avec les balises, échappement HTML / pas d'injection).
- `loopContent` : API `/api/loop-content` (fusion, repli, étapes de la base ou par défaut).
- `apiError` : messages d'erreur de l'admin selon le code (401, 403, 404, 409, 422, 5xx, réseau).
- `stages` : réorganisation (déplacer sans passer devant le Départ / derrière le Cairn final, numéro qui suit la position, contrôle d'ordre serveur) ; emplacement d'une étape (options « Après … », rang calculé, renumérotation des suivantes), validation de la saisie (clé unique, un seul Départ / cairn final) ; source unique des étapes (`utils/stages.ts`) — ordre, numéros, km / D+ répartis, bivouac, résultat clé jamais inventé, liens seulement vers les fiches présentes, règle de publication sur `/projects` (type + défi, solution, résultat).
- `requireAuth` + **`apiGuards`** : chaque fichier de `server/api/admin/**` doit appeler `await requireAdminWrite(event)` **avant** tout accès base/corps ; les routes d'écriture hors admin sont dans une liste blanche (seulement `visitors.post.ts`). Une nouvelle route admin non protégée fait échouer le test.
- `projectCover`, `stores` : stores Pinia (repli sur données statiques en cas d'erreur API) et utilitaires serveur.
- `loopTokens` : symétrie jour/nuit des variables CSS de la boucle, contrastes AA des tokens, `loop.css` = résultat du script `scripts/scope-loop-css.cjs`.
- `wayfinder` : WAYFINDER (`utils/wayfinder.ts`) — nom de la destination, cadre du viseur, tronçon de trace, placement du nom ; aucune touche interceptée ni `tabindex` dans le code, calque `aria-hidden` sans clic, trace coupée en mouvement réduit, aucun `tabindex` positif dans `loop.html`.

### E2E (`tests/e2e/`)
- `smoke` : 8 pages publiques (titre, `lang=fr`, un seul `h1`, aucune erreur JS/console, aucune ressource du site en 4xx), 404, slug de carnet inconnu, polices et glb servis. Aussi lancé en mobile (Pixel 7).
- `api` : `/api/loop-content` ; 13 routes admin d'écriture → 401 sans session ; `GET /api/admin/projects` → 401 ; aucune écriture publique.
- `home` (vue statique) : cartes du randonneur visibles, pied de page dans le flux, ordre du DOM, focus du menu « Étapes », rien de coupé en 320 × 568 et 1280 × 420.
- `home` : arrivée directe sur la montre sans clic, défilement libre tout de suite, économiseur de données / 2G.
- (`home` couvre aussi la transition en éclats : canvas `.intro-shatter` créé puis retiré, repli sans canvas en `prefers-reduced-motion`.)
- `calculator` : calculateur d'allure (valeur par défaut, saisie, champ vide sans `NaN`, `aria-pressed` au clavier).
- `admin` : `/admin*` redirige vers la connexion.
- `stages` : lien « Projets » de l'en-tête visible avant la 3D ; en mouvement réduit, toutes les étapes dans l'ordre avec dates et liens (aucun lien mort) ; filtre « Missions / Projets perso » et bandeau de chiffres de `/projects`.
- `a11y` : axe-core (WCAG 2.1 A/AA) sur 8 pages × thème clair/sombre.
- `wayfinder` : au clavier le viseur entoure l'élément actif (±2 px) avec son nom et le contour natif reste ; la souris seule ne l'allume jamais et un clic l'éteint ; pas de trace en mouvement réduit ; aucun `tabindex` positif sur `/projects`, `/about`, `/contact`.

## Accessibilité : politique « cliquet »
- Toute règle axe **autre que `color-contrast`** doit être à **0** violation.
- `color-contrast` : suivi dans `tests/e2e/a11y-baseline.json` (nombre maximal de nœuds par page/thème). **Depuis novembre 2026, toutes les valeurs sont à 0** : plus aucune dette de contraste détectée par axe, en clair comme en sombre. Le test échoue dès qu'un contraste insuffisant réapparaît. Le fichier est conservé pour tolérer, si besoin, une dette temporaire documentée ; il peut être supprimé si l'on préfère un test strict.
- axe n'attrape qu'une partie des critères RGAA : l'audit manuel (clavier, lecteur d'écran, zoom 200 %) reste nécessaire (voir `docs/audit-ux-ui.md`).

## CI
`.github/workflows/ci.yml` : sur chaque PR et push sur `main` → job **lint** (`npm run lint` : ESLint + `eslint-plugin-vuejs-accessibility`, règles RGAA/WCAG sur les templates Vue), puis `npm ci`, `test:coverage`, `build`, `test:e2e`. Le rapport Playwright est conservé 7 jours en cas d'échec.
**À faire côté GitHub** : Settings → Branches → règle sur `main` → « Require status checks to pass » avec les jobs *Lint*, *Tests unitaires + couverture* et *Build + e2e + accessibilité*. Sans cela, Vercel déploie même si la CI est rouge.

## Ajouter un test
- Nouvelle route `server/api/admin/**` : rien à faire pour la garde (testée automatiquement) ; ajouter la route à la liste de `api.spec.ts`.
- Nouvelle page publique : l'ajouter à `PAGES` dans `smoke.spec.ts` et `a11y.spec.ts` (+ une entrée à 0 dans la baseline).
- Logique pure : l'extraire dans `utils/` (comme `allure.ts`, `loopMarkup.ts`) pour la tester sans Nuxt.

## Limites connues
- Pas de test avec une vraie base (Mongo/Postgres) : les handlers sont testés avec des modèles simulés.
- Les e2e ne couvrent pas la connexion Auth0 (service tiers).

- `tests/unit/wheelStep.test.ts` : filtre « un cran = un projet » de la carte des expériences (crans, rafales et inertie de pavé tactile, bouts de carte).

- `tests/unit/stages.test.ts` : suite « infos d'affichage » (km/D+/altitude, `steleTags`, `images`, `ctaLabel`, `validateStageDisplay`, `withStageDefaults`, `STAGE_DISPLAY_MAP`).

- `tests/unit/imageWebp.test.ts` : dimensions, nom de fichier et formats de la conversion WebP (la conversion canvas elle-même demande un navigateur : non testée).

- `tests/unit/blobTrash.test.ts` : URLs supprimables (Blob store seulement) et images encore utilisées conservées.

## Lint
`eslint.config.js` (ESLint 9, flat config) : `typescript-eslint` (recommended), `eslint-plugin-vue` (essential : vraies erreurs seulement) et `eslint-plugin-vuejs-accessibility` (recommended). `assets/loop/**` (boucle 3D compilée à la main), `public/`, `content/` sont ignorés. Les dépendances sont dans `package.json` (`npm install` suffit). Règles ajustées (20/11/2026) : `label-has-for` accepte un label qui enveloppe son champ **ou** qui le désigne par `for` / `id` (la valeur par défaut exigeait les deux : faux positifs sur les pages publiques) ; `ul role="list"` et `header role="banner"` tolérés. Les formulaires `components/admin/*Form.vue` ont leurs labels reliés (22/11/2026) : `label-has-for` et `form-control-has-label` sont en erreur partout. Les avertissements (`no-explicit-any`, variables inutilisées) ne bloquent pas ; une erreur d'accessibilité Vue (image sans `alt`, label non associé, clic sur un élément non interactif…) fait échouer la CI.

## Lancer l'e2e sur un portable (22/11/2026)
L'accueil charge Three.js et démarre la 3D en plus de la page : sur un MacBook Air, un test axe de `/` prend ≈ 40 s (≈ 21 s en conteneur Linux). Avec les workers par défaut (un par cœur), la machine sature et les tests de l'accueil (`home`, `stages`, `wayfinder`, axe de `/`) dépassent leurs délais de 20 s, de façon irrégulière (16 puis 10 échecs sur un même code, qui passe en CI et en conteneur). Consigne : fermer `npm run dev` et les applications lourdes, puis `npx playwright test --project=desktop --workers=2`. Un test qui échoue doit être relancé seul avant d'être jugé en cause. La CI (`retries: 1`) reste la référence. Le poids de l'accueil est traité au lot L7.

## Tests de bout en bout stabilisés (06/12/2026)

- **Deux navigateurs à la fois** (`workers: 2` dans `playwright.config.ts`) : l'accueil dessine sa 3D sans carte graphique (rendu logiciel) ; avec plus de navigateurs en parallèle, la machine saturait et les tests de la vue statique et d'axe sur « / » dépassaient leurs délais, alors qu'ils passaient un par un. Durée de la série : ≈ 3,5 min.
- **Ordre des actions du hero** : le test attend « Explorer le parcours » (`#cta`) puis « Voir les réalisations » (`#ctaAlt`), ordre retenu le 03/12/2026.
- **Économiseur de données / 2G** : délai porté à 30 s (la vue statique n'est posée qu'après le chargement de la boucle), comme `stages.spec`.
- Résultat : 102 / 102 sur un build de production local. À savoir : avant cette correction, 8 tests échouaient déjà sur la version en ligne.

