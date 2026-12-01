# 05 · Contenus et projets

> D'où vient chaque contenu, qui le saisit, comment il s'affiche, et quelles règles s'appliquent. Sources : `admin-boucle.md`, `coherence-informations.md`, `architecture-site.md`, `admin-lecture-seule.md`, `contact.md`, `purge-contacts.md`, `CLAUDE.md`.

## Principe : le contenu vit dans Mongo, le site garde un repli

Le contenu est saisi dans `/admin` et stocké dans MongoDB. Si la base est vide, en pause ou en erreur, chaque store Pinia retombe sur des données statiques du dépôt : le site s'affiche quand même.

| Contenu | Modèle Mongo | Repli statique | Saisie | Affiché sur |
|---|---|---|---|---|
| Projets | `server/models/project.ts` | `data/projects.ts` | `/admin/projects` | `/projects`, fiches, cairns de l'accueil |
| Étapes de la trace | `server/models/stage.ts` | `data/stages.ts` | `/admin/stages` | accueil (carte), `/projects`, fiche |
| Profil (singleton) | `server/models/profile.ts` | `data/resume.json` + `staticProfileFallback` | `/admin/profile` | `/about`, `/contact`, textes de l'accueil, CV |
| Outils IA | `server/models/aiTool.ts` | `data/ai-tools.ts` | `/admin/ai-tools` | `/ai-tools`, scène « S'équiper » |
| Carnet | `server/models/carnetArticle.ts` | `data/carnet.ts` | `/admin/carnet` | `/carnet` |

L'accueil lit tout cela d'un coup par `GET /api/loop-content` (cache CDN 60 s). Un champ vide ou une API en échec laisse le texte par défaut du fichier `assets/loop/loop.html` (miroir : `data/loopTexts.ts`). Toute chaîne issue de l'admin est échappée (`esc()`) avant d'être insérée dans le HTML.

## Projets

- **Publication** : un projet n'est listé sur `/projects` que s'il a un **type** (`mission` ou `perso`) et un **défi, une solution et un résultat** renseignés (`isListedProject`). Les autres restent joignables par leur URL.
- **Correspondance fiche** : `challenge` → « Passages délicats », `solution` → « L'itinéraire choisi », `result` → « Arrivée ». Champs de topo facultatifs : `place`, `coords`, `startDate`, `cover` (+ crédit), `profile`, `milestones`, `stats`. `profile` et `milestones` ne sont plus affichés (candidats à suppression).
- **Photos d'ambiance** : priorité à une photo saisie dans l'admin, sinon une photo Unsplash enregistrée en base (mots-clés proposés par Gemini), sinon les replis du dépôt, sinon la capture. Sans clé `UNSPLASH_ACCESS_KEY`, rien n'est cherché. Crédit toujours affiché.
- **Images envoyées depuis l'admin** : converties en WebP dans le navigateur (≤ 1 600 px), stockées sur Vercel Blob ; l'image remplacée est supprimée à l'enregistrement.

## Étapes et projets : un point d'attention

Une même information est saisie à deux endroits (étape et projet). La règle proposée, **non appliquée**, est : le projet est la source, l'étape ne garde que ce qui est propre au parcours (titre et période du chapitre, ordre, km, D+, altitude, images de contexte, lien principal), et un champ d'étape vide reprend celui du projet lié. Doublon principal : `summary` (étape) contre `tagline` / `description` (projet). Tableau complet : `docs/coherence-informations.md`.

## Contenu éditorial et chiffres

- Expérience : **11 ans de formation et de management + 5 ans de code**. À vérifier par Adri dans l'admin : les textes déjà enregistrés en base priment sur les textes par défaut et peuvent dire autre chose. Reste à trancher : « 10 ans dans les secteurs du sport, du tourisme et du social » (chronologie de `/about`) et le début du développement (2021 ou 2023).
- **Aucune nouvelle formulation de chiffres sans source.** Les chiffres actuellement affichés (conformité RGAA, 100+ sites, −50 %, 500+ personnes formées, management jusqu'à 25 personnes) n'ont pas de source datée dans le dépôt : à sourcer ou retirer. Le bandeau de `/projects` (`Profile.trailStats`) a pour repli 30 → 52 %, 100+, −50 %, 500+.
- **Clients et missions** : ne rien écrire au-delà de ce qui figure déjà sur le site. Le droit de citer DGFiP, Amiltone / BeTeam, Euromaster et Tyredating reste **à confirmer par écrit**.
- **Étapes de la carte** : un chiffre clé n'existe que s'il est saisi ; il n'est jamais inventé. Les coordonnées ne sont jamais inventées non plus (les Grandes Platières ne figurent pas dans la trace GPS).
- Les deux seuls appels à l'action de conversion : le formulaire du bivouac / `/contact`, et les boutons CV et Contact du pied de page.

## Carnet

Articles écrits dans l'admin (titre, slug, accroche, catégorie Trail / Dev / Coulisses, date, photo, bloc de données D+ / FC / allure facultatif, corps en Markdown), pas des fichiers du dépôt : le système de fichiers de Vercel est en lecture seule en production. Deux boutons d'aide à la rédaction (Gemini, modèle `gemini-flash-latest`) proposent un texte dans un aperçu, jamais appliqué sans « Utiliser ce texte ». Le corps est rendu par `marked` sans assainissement parce qu'il n'est écrit que par l'administrateur authentifié.

## Contact et données personnelles

- `POST /api/contact` (Resend) : validation, champ piège, 5 envois par 10 minutes et par IP. Rien n'est enregistré en base : le message part par e-mail. Variables : `RESEND_API_KEY` (obligatoire), `CONTACT_TO`, `CONTACT_FROM` (sans domaine vérifié, n'écrit qu'à l'adresse du compte Resend). `docs/contact.md`.
- **Conservation** : les mentions légales annoncent 3 ans maximum ; le script Google Apps Script `scripts/purge-contacts.gs` met à la corbeille les mails `Contact portfolio :` de plus de 3 ans (installation dans `docs/purge-contacts.md`). Il faut l'avoir installé pour que l'engagement soit tenu : **non vérifié**.
- **Aucun suivi d'audience** : le compteur de visites a été retiré (novembre 2026) pour des raisons de RGPD ; aucune bannière de consentement. À conserver ainsi.

## Administration : lisible par tous, modifiable par un seul

`/admin` sert de vitrine : tout le monde peut le parcourir en lecture seule (bandeau « Mode démo, lecture seule », formulaires désactivés, lien « Consulter »). Seul le compte dont l'e-mail est `ADMIN_EMAIL` peut écrire, et ce verrou est **côté serveur** (`requireAdminWrite` en première ligne de chaque route `server/api/admin/**`, testé automatiquement). L'interface masque simplement ce que le visiteur ne peut pas faire. `docs/admin-lecture-seule.md`.

## Gabarit de la fiche projet (lot L5, 22/11/2026)
Titres de chapitres en langage clair, surtitres en vocabulaire du sentier : **Le contexte** (`description`) · **Le problème** (`challenge`) · **Ce que j'ai fait** (`solution`) · **Le résultat** (`result` + `stats` + stack) · fin « Un besoin proche de celui-ci ? » → `/contact`, qui rappelle les trois offres de l'atelier. Aucun champ ni schéma modifié. Les chapitres vides ne s'affichent pas : à chaque projet de remplir problème, action et résultat avec des faits datés et sourcés (règle de `07-verite-du-contenu.md`).
