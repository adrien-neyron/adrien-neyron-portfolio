# 06 · Décisions techniques

> Pile, architecture, flux de données, tests et conventions, avec la raison de chaque choix. Sources : `CLAUDE.md`, `ascension-boucle.md`, `architecture-site.md`, `tests.md`, `performance.md`, `seo.md`, `preferences-visiteur.md`, `admin-lecture-seule.md`.

## Pile

Nuxt 3, Vue 3 (`<script setup>`), TypeScript strict, Pinia, Tailwind CSS 4, `@nuxtjs/color-mode`, `@nuxt/image`, `@vueuse/motion`. Serveur Nitro avec Mongoose (MongoDB) ; PostgreSQL gardé dans `server/lib/pgsql.ts` mais aucune route ne l'utilise. Authentification de l'admin : Auth0 (SPA) + vérification du jeton côté serveur (`jose`). Envoi de mails : Resend. Fichiers : Vercel Blob. Aides à la rédaction et aux photos : Gemini, Unsplash. Déploiement : Vercel.

## Flux de données

```
page / store Pinia ──► GET /api/* (public, sans authentification)
                          │
                          ├─► MongoDB (Mongoose) ── contenu saisi dans /admin
                          └─► si vide ou en erreur ─► repli statique (data/*.ts, data/resume.json)

/admin ─► Auth0 (session) ─► /api/admin/* ─► requireAdminWrite (jeton + e-mail = ADMIN_EMAIL) ─► Mongo / Blob

accueil ─► GET /api/loop-content (profil + projets + étapes + outils + carnet, cache CDN 60 s)
```

Raison du repli : le site doit s'afficher même si la base gratuite est en pause.

## Décisions et leur raison

| Décision | Raison |
|---|---|
| 3D de l'accueil en `three` direct (r128, alias `three-r128`), pas TresJS | le prototype dépend de l'éclairage de r128 ; conflit de versions avec le reste du site (`three ^0.178`) |
| 3D chargée **après** le contenu (premier geste ou 1,2 s ; JS d'entrée retardé après `load`) | le LCP doit être le texte du premier écran, pas le canvas |
| Tout le texte en HTML, canvas `aria-hidden` | lecteurs d'écran, SEO, repli sans JavaScript |
| Vue statique (mouvement réduit, appareil léger, choix du visiteur) | accessibilité et économie de ressources ; la 3D reste décorative |
| Styles de la boucle cantonnés derrière `html.loop-on` (`loop.css` généré par `scripts/scope-loop-css.cjs`) | éviter les fuites de styles vers les autres pages |
| Qualité adaptative en 3 niveaux, DPR ≤ 1,5, pause hors écran | tenir 30 images par seconde sur appareil modeste |
| Carnet en Mongo, pas en fichiers Markdown (`@nuxt/content` retiré) | écrire depuis l'admin ; le système de fichiers de Vercel est en lecture seule |
| Modèle 3D de la chaussure sans compression Draco / meshopt / quantification | r128 et `fitModel` lisent les attributs bruts ; compresser demande d'abord de changer de chargeur (décision en attente) |
| Une seule préférence jour / nuit (`localStorage['color-mode']`) | accueil et pages restent synchronisés ; la préférence du visiteur l'emporte toujours |
| Routes publiques en lecture : réponse vide (200, `no-store`) si la base est indisponible, au lieu d'un 500 | les stores retombent déjà sur les données statiques ; évite les erreurs en console et un `best-practices` abaissé ; l'erreur reste dans les journaux (`server/utils/publicRead.ts`) |
| Verrou d'écriture côté serveur, interface en lecture seule pour les visiteurs | l'admin est une vitrine ; l'interface n'est qu'un confort |
| Aucun suivi d'audience, pas de bannière | RGPD ; compteur de visites retiré |
| Un seul menu (`data/navigation.ts`), copié dans la boucle et gardé par un test | ordre et libellés identiques partout |
| `scripts/purge-contacts.gs` pour la conservation de 3 ans | Gmail n'a pas de suppression automatique par âge |

## Accessibilité : mesures en place

Lien d'évitement (sur l'accueil, il mène au titre de la scène courante), `lang="fr"`, un `<title>` par page, focus déplacé sur le `h1` et annonce `aria-live` après navigation, `<dialog>` natifs, contenu complet sans JavaScript (`noscript`, vue statique), cibles ≥ 44 px, focus visible, `prefers-reduced-motion` respecté, WAYFINDER (repère clavier décoratif), aucun élément invisible dans l'ordre de tabulation (`ghostGuard`), jamais d'`aria-label` sur un `div`. **Limites** : audit RGAA complet non fait, lecteurs d'écran non testés, dette d'accessibilité de l'admin (`01-audit-existant.md`).

## Tests, lint et intégration continue

| Outil | Rôle | Commande |
|---|---|---|
| Vitest | tests unitaires (`tests/unit/`), dont la garde `apiGuards` : toute route `server/api/admin/**` appelle `requireAdminWrite` en premier | `npm test`, `npm run test:coverage` (plancher 50 % de lignes) |
| Playwright + axe | parcours et accessibilité sur les pages publiques en clair et en sombre, contre le build de production, **sans base de données** (teste aussi le repli) | `npm run build` puis `npm run test:e2e` |
| ESLint 9 | `typescript-eslint`, `eslint-plugin-vue`, `eslint-plugin-vuejs-accessibility` ; `assets/loop/**` hors périmètre | `npm run lint` |
| GitHub Actions | `.github/workflows/ci.yml` : jobs `Lint`, tests unitaires + couverture, build + e2e + accessibilité | sur chaque PR et push |

- **Politique « cliquet » axe** : zéro violation hors `color-contrast` ; la dette de contraste (`tests/e2e/a11y-baseline.json`) ne peut pas augmenter (toutes les valeurs sont à 0 depuis novembre 2026).
- **ESLint** : 0 erreur ; restent des avertissements sans lien avec l'accessibilité (`any`, variables inutilisées). Les règles `label-has-for` et `form-control-has-label` sont en erreur partout, formulaires admin compris.
- **Limites connues** : pas de test avec une vraie base ; connexion Auth0 non couverte ; ni Safari ni Firefox, ni appareil réel.
- **À faire côté GitHub** : exiger les trois contrôles sur `main` (sinon Vercel déploie même si la CI est rouge).

## Conventions

- Jetons de couleur uniquement ; jamais de couleur brute (`02-direction-artistique.md`).
- Une nouvelle route d'admin : `await requireAdminWrite(event)` en premier ; un nouveau formulaire d'admin : prop `readonly` et `<fieldset disabled>` ; tout champ a un `<label for>` relié.
- Une nouvelle entité gérée : copier l'implémentation des Projets (modèle → `GET` public → CRUD admin → store avec repli → pages admin → formulaire).
- Un nouveau bloc interactif de l'accueil qui s'efface par opacité : l'ajouter à `GHOST_SEL` dans `loop.js`.
- Après chaque modification de `loop.source.css` : `node scripts/scope-loop-css.cjs`.
- Une branche courte par changement, un commit clair, documentation et `CLAUDE.md` mis à jour.

## Variables d'environnement

`MONGODB_URI`, `POSTGRES_URL` (facultative), `AUTH0_DOMAIN`, `AUTH0_CLIENT_ID`, `ADMIN_EMAIL`, `BLOB_READ_WRITE_TOKEN`, `RESEND_API_KEY` (+ `CONTACT_TO`, `CONTACT_FROM`), `GEMINI_API_KEY`, `UNSPLASH_ACCESS_KEY`, `SITE_URL` (domaine du canonical, du sitemap et du JSON-LD). Aucun fichier `.env.example` n'existe : créer un `.env` à la main. Détails dans `CLAUDE.md`.

## Sécurité et SEO : état

Sitemap et `robots.txt` dynamiques (`server/routes/`), balises par page (`composables/usePageSeo.ts`), JSON-LD sur l'accueil. En-têtes de sécurité et CSP via `routeRules` (`utils/securityHeaders.ts`, `docs/securite.md`). Changer de domaine = changer `SITE_URL` et rediriger l'ancien (`docs/seo.md`).
