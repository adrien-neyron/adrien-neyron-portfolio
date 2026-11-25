# 03 · Maquette et sections

> Ce que contient chaque scène de l'accueil et chaque page, avec les fichiers clés. Sources : `ascension-boucle.md`, `admin-boucle.md`, `architecture-site.md`, `fiche-projet.md`, `preferences-visiteur.md`, `CLAUDE.md`. Statut au 22/11/2026 d'après la documentation (pas de nouvelle vérification dans un navigateur).

## Deux manières de voir le site

| Vue | Quand | Particularités |
|---|---|---|
| **Boucle animée** (accueil `/`) | par défaut, appareil capable | 3D Three.js (r128), scroll en 5 scènes, visite guidée |
| **Vue statique** | `prefers-reduced-motion`, appareil léger, ou bouton « Vue statique » (`localStorage['asc-static']`) | page éditoriale dans le flux, 3D en simples bandeaux décoratifs, texte jamais sur un canvas, aucune animation |

Dans les deux cas, **tout le texte est en HTML** rendu côté serveur (utile au SEO, aux lecteurs d'écran et sans JavaScript).

## L'accueil, scène par scène

| Scène | Contenu | Liens vers |
|---|---|---|
| 01 Le cap | titre, accroche, bouton « Lancer la visite guidée », montre 3D | — |
| 02 S'équiper (`/#equiper`) | domaines d'intervention puis « Mes instruments » (poussoirs de la montre, carte HUD) ; lien « Explorer l'inventaire complet (n outils) » | `/ai-tools` |
| 03 L'ascension (`/#ascension`) | carte, trace GPS, cairns, panneau d'étape, compteur Km · D+ | `/projects`, fiches projet |
| 04 Persévérer (`/#randonneur`) | pluie, flaque, basket ; deux accès : Le Randonneur et Le Carnet | `/about`, `/carnet` |
| 05 Le bivouac (`/#bivouac`) | feu, montre, formulaire de contact, CV, rendez-vous | `/contact` |

Éléments permanents : en-tête (marque « Cordée », menus « Étapes » et « Outils »), barre d'altitude, pied de page (CV, Contact), lien d'évitement, boutons Pause, Son (coupé par défaut), Jour / Nuit, Vue statique. Le menu « Étapes » ouvre directement une scène (`/#equiper`, etc.) ; chaque page de détail commence par un lien « Retour à la scène » (`components/trail/BackToScene.vue`).

Fichiers : `pages/index.vue`, `components/loop/LoopHome.vue`, `assets/loop/loop.html` (balisage), `loop.source.css` → `loop.css` (via `node scripts/scope-loop-css.cjs`), `loop.js` (module `initLoop`, volumineux : ne pas le lire en entier, chercher par fonction).

## Les pages

| Page | Rôle | Fichiers clés |
|---|---|---|
| `/projects` | catalogue des projets **publiés** (type + défi + solution + résultat renseignés), filtre Tous / Missions / Projets perso, bandeau de chiffres, cartes classées par étape | `pages/projects/index.vue`, `components/ui/UiProjectCard.vue`, `utils/stages.ts` |
| `/projects/[id]` | fiche topo : en-tête, fiche technique, chapitres, fin « Un besoin proche de celui-ci ? », voisins | `pages/projects/[id].vue` |
| `/about` (« Le Randonneur ») | histoire, parcours, profil | `pages/about.vue` |
| `/ai-tools` | outils IA et inventaire | `pages/ai-tools.vue`, `stores/aiTools.ts` |
| `/outils/allure-denivele` | calculateur d'allure et de dénivelé | `pages/outils/allure-denivele.vue`, `utils/allure.ts` ; `/outils` seul n'a pas de page (404 relevé le 13/11, point ouvert) |
| `/carnet`, `/carnet/[slug]` | blog en Markdown, édité depuis l'admin | `pages/carnet/*`, `stores/carnet.ts` |
| `/contact` | formulaire et coordonnées, même route d'envoi que le bivouac | `pages/contact.vue`, `server/api/contact.post.ts` |
| `/mentions-legales`, `/accessibilite` | pages légales (déclaration d'accessibilité comprise) | `pages/mentions-legales.vue`, `pages/accessibilite.vue` ; contenu juridique (SIRET, état de conformité) **à faire valider par Adri** |
| `/admin/**` | back-office (projets, étapes, carnet, profil, outils IA), lisible par tous, modifiable par l'administrateur seul | `layouts/admin.vue`, `pages/admin/**`, `components/admin/*Form.vue` |

Chaque page a son `<title>`, ses balises de partage (`composables/usePageSeo.ts`) et, après navigation, le focus va au `h1` avec une annonce « Page : … » dans une zone `aria-live` (`layouts/default.vue`).

## La carte des étapes (accueil, scène 03)

- **Source unique** : les étapes saisies dans `/admin › Étapes` (Mongo `Stage`, repli `data/stages.ts`). `buildStageView` (`utils/stages.ts`) calcule libellé, numéro, position sur la trace, km, D+, résultat clé et liens ; la même fonction alimente l'accueil, `/projects`, la fiche et l'admin.
- Types d'étape : Départ, Étape, Bivouac, Cairn final. La trace totale affichée (180 km, 10 200 m de D+) est répartie à parts égales entre les étapes : ce sont des valeurs de mise en scène, pas des mesures.
- Le cairn est gravé (étape, lieu, année, projet, km, D+, altitude, technos) ; tout ce que montre la stèle est répété en texte pour les lecteurs d'écran.
- Navigation : un cran de molette, un balayage ou une flèche = une étape ; le panneau d'étape a trois niveaux (titre et chiffre clé / images de projets / histoire dépliable).
- Le cairn final (« Une étape à écrire ensemble ») mène à `/contact` ; la pluie qui s'y déclenche relie la carte à la scène Persévérer.

## Structure transversale

Le menu (`data/navigation.ts`, `components/navigation/TrailNav.vue`) est la source unique de l'ordre et des libellés, copiée à la main dans `assets/loop/loop.html` (`#railNav`) ; un test (`tests/unit/navigation.test.ts`) échoue si les deux divergent. Ajouter une page : l'ajouter à `NAV_STEPS`, au menu de la boucle, à `TIME_BY_SECTION` (moment de la page) et à la liste des tests smoke et axe.
