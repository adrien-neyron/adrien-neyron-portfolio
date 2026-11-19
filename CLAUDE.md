# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

-Le projet est un portfolio design qui présente mes appétences pour le développement, l'analyse et le code javascript avec une spécialisation en vue.js

## Règles pour toute évolution du portfolio

- **Accessibilité** : WCAG 2.1 AA + RGAA. Texte ≥ 4,5:1, composants et focus ≥ 3:1, cibles ≥ 44 px, focus visible, tout au clavier, `prefers-reduced-motion` respecté, contenu 100 % HTML (la 3D reste décorative, `aria-hidden`). Un raccourci clavier a toujours un bouton équivalent.
- **Performance** : 3D chargée après le contenu, DPR ≤ 1.5, pause hors écran, pas de JS bloquant. Pas de régression Lighthouse mobile (perf ≥ 90, a11y 100).
- **Cohérence** : couleurs uniquement via les rôles (tokens) — jamais de couleur brute. Accueil (boucle) : rôles de `docs/charte-graphique.md` (`--bg`, `--fg`, `--acc`, `--brand`…). Pages Nuxt et /admin : tokens de `assets/css/main.css` (`--color-bg`, `--color-surface`, `--color-text`, `--color-muted`, `--color-accent`, `--color-secondary`, `--color-highlight` décoratif uniquement, `--color-vue`, `--color-nuxt`). Symétrie jour/nuit. Vocabulaire de l'aventure (sentier, étape, cordée, bivouac).
- **Méthode** : un changement = une branche courte, un commit clair. Ne toucher qu'aux fichiers nécessaires.
- **Documentation** : à chaque étape, mettre à jour la doc concernée (`docs/` dans le dépôt ; `design/` / `dev/` côté projet claude.ai) et ce CLAUDE.md. Une fonctionnalité non documentée n'est pas terminée. Les audits externes (état en ligne, inspirations) sont rangés dans `context/` : voir la section « Audits du 13/11/2026 » en bas de ce fichier.
- **Fin d'étape** : lister ce qui a été vérifié (contrastes, clavier, Lighthouse) et ce qui n'a pas pu l'être.

## Commands

```bash
npm run dev        # Start development server
npm run build      # Production build
npm run generate   # Static site generation
npm run preview    # Preview production build locally
npm run lint       # Run ESLint
npm test           # Unit tests (Vitest)
npm run test:coverage  # Unit tests + coverage thresholds
npm run test:e2e   # Playwright e2e + axe a11y (needs `npm run build` first)
```

## Tests

Voir `docs/tests.md`. Avant tout push : `npm test` ; avant une release : `npm run build && npm run test:e2e`. Toute route `server/api/admin/**` doit appeler `await requireAdminWrite(event)` en premier (test `apiGuards`). Accessibilité : 0 violation axe hors `color-contrast` ; la dette de contraste est dans `tests/e2e/a11y-baseline.json` et ne doit pas augmenter. La CI est dans `.github/workflows/ci.yml`.

## Environment Variables

Copy `.env.example` to `.env` and fill in:
- `MONGODB_URI` — MongoDB connection string (stores projects, profile, AI tools)
- `POSTGRES_URL` — PostgreSQL connection string (optional; no route uses it since the visitor counter was removed in Nov 2026, `server/lib/pgsql.ts` kept for future use)
- `AUTH0_DOMAIN` / `AUTH0_CLIENT_ID` — Auth0 SPA app, used to recognise the admin on `/admin/**` (visitors browse it read-only without logging in)
- `ADMIN_EMAIL` — the only email allowed to write via the admin API (`requireAdminWrite`)
- `BLOB_READ_WRITE_TOKEN` — Vercel Blob store token, used by `/api/admin/upload` for image/CV uploads from the admin
- `RESEND_API_KEY` — Resend (free tier), used by `POST /api/contact` (Bivouac form and `/contact`); optional `CONTACT_TO` (default `ADMIN_EMAIL`) and `CONTACT_FROM` (default `onboarding@resend.dev`, which only delivers to the Resend account's own address until a domain is verified). Details: `docs/contact.md`
- `GEMINI_API_KEY` — Gemini API key (free, no credit card — aistudio.google.com/apikey), used by `/api/admin/carnet/generate` to draft/improve Carnet articles from the admin

## Architecture

This is a **Nuxt 3 portfolio** with a Nitro backend, redesigned around a "trail/outdoor" theme. Each route is its **own bespoke page** — `pages/index.vue`, `pages/about.vue`, `pages/contact.vue`, `pages/projects/*`, `pages/ai-tools.vue` — not a single-page scroll of stacked sections.


### Frontend

- **Layout** (`layouts/default.vue`): 3D background, `NavigationTrailNav` (header « Étapes | Projets | Outils », same as the home), `AppFooter`, and a `ClientOnly` contact-access overlay. No header component — page titles/identity live inside each page.
- **Admin layout** (`layouts/admin.vue`): sidebar with Projets / Étapes / Carnet / Profil / Outils IA, used by every `/admin/**` page (`ssr: false` via `routeRules`).
- **UI components** (`components/ui/`): Reusable pieces — cards, modals, forms, animated wrappers.
- **Background** (`components/background/`): Three.js 3D scene, particle effects, and background music player.

### State Management (Pinia)

Stores in `stores/`, all following the same pattern — fetch the Mongo-backed API, fall back to a static default if it's empty/erroring (so the site still renders if Mongo is paused):
- `ui.ts` — Controls popup modal visibility
- `projects.ts` — Projects, falls back to `data/projects.ts`
- `profile.ts` — Singleton bio/contact/CV profile, falls back to `data/resume.json` + `staticProfileFallback` (used by `pages/index.vue` for the hero title/tagline, `pages/about.vue`, `pages/contact.vue`)
- `aiTools.ts` — AI tools list, falls back to `data/ai-tools.ts` (used by `pages/ai-tools.vue`)
- `carnet.ts` — Carnet (blog) articles, falls back to `data/carnet.ts` (used by `pages/carnet/index.vue` and `pages/carnet/[slug].vue`)
- `stages.ts` — trail stages, falls back to `data/stages.ts` (used by `/projects` and `/projects/[id]`; the home gets them from `/api/loop-content`)

### Composables

- `useAdminSession` (admin session + `list(entity)`), `useCarnetCategory` / `useDifficultyBadge` (icon + badge class per category / difficulty), `useBackgroundAudio` / `useSceneState` (shared state of the pages' background music and 3D background).
- `useTextDecrypt` and `components/ui/TextDecrypt.vue` were removed on 2026-10-26: no page used them any more since the home became the loop (`docs/audit-coherence.md`, « Ménage du 26/10 »).

### Backend (Nitro / `server/`)

Two databases:
- **MongoDB** (via Mongoose, `server/lib/mongodb.ts`) — Projects (`server/models/project.ts`), Stages (`server/models/stage.ts`), Profile singleton (`server/models/profile.ts`), AI tools (`server/models/aiTool.ts`), Carnet articles (`server/models/carnetArticle.ts`).
- **PostgreSQL** (via pg pool, `server/lib/pgsql.ts`) — No route uses it at the moment (the visitor counter was removed in Nov 2026 for GDPR reasons: no audience tracking, see `/mentions-legales`).

Public API routes in `server/api/` (no auth): `GET /api/projects`, `GET /api/stages`, `GET /api/profile`, `GET /api/ai-tools`, `GET /api/carnet`, `POST /api/contact` (contact form, validated, honeypot + 5/10 min/IP), `GET /api/auth/role` (`{ role: "admin" | "lecteur" }` from the optional Bearer token, via `isAdminRequest` — never throws, UI hint only).

Admin API routes in `server/api/admin/` (all behind `requireAdminWrite` from `server/utils/requireAuth.ts` — verifies the Auth0 JWT and checks the email against `ADMIN_EMAIL`):
- Projects: `GET/POST /api/admin/projects`, `PUT/DELETE /api/admin/projects/[id]`, `POST /api/admin/seed` (imports the static list into Mongo, upsert-only-on-insert)
- Profile: `PUT /api/admin/profile` (upsert — first save creates the singleton doc)
- AI tools: `GET/POST /api/admin/ai-tools`, `PUT/DELETE /api/admin/ai-tools/[id]`, `POST /api/admin/ai-tools/seed`
- Stages: `GET/POST /api/admin/stages`, `PUT/DELETE /api/admin/stages/[id]`, `POST /api/admin/stages/seed` (insert-only by `key`)
- Carnet: `GET/POST /api/admin/carnet`, `PUT/DELETE /api/admin/carnet/[id]`, `POST /api/admin/carnet/seed`, `POST /api/admin/carnet/generate` (Gemini API — see below)
- Uploads: `POST /api/admin/upload` — accepts `multipart/form-data` with a `file` field, pushes it to Vercel Blob, returns `{ url }`. Used by `components/admin/FileUpload.vue` for project images, the profile picture, the CV PDF, and Carnet cover photos. Images are converted **in the browser** to WebP (≤ 1600 px, quality .82, `utils/imageWebp.ts`) before the upload — lighter, and under Vercel's 4.5 MB function body limit; PDF, SVG and GIF are sent as-is. The component shows a « WebP : 3,2 Mo → 210 Ko » status (`role=status`) or an error (`role=alert`). Only the resulting Blob URL is stored in Mongo. **Replaced images are deleted**: `FileUpload` queues the previous URL (`composables/useBlobTrash.ts`) and the save pages call `commit(payload, token)` after a successful save → `DELETE /api/admin/upload` (`{urls}`, `requireAdminWrite`, Blob-store URLs only, `utils/blobTrash.ts`); nothing is deleted before saving, the queue is dropped on navigation (`plugins/blob-trash.client.ts`), and a URL still present in the saved payload is kept. A new save page with an image field must call `commit` too.

### Admin backoffice (`/admin/**`)

**Readable by everyone, writable only by `ADMIN_EMAIL`** (details: `docs/admin-lecture-seule.md`). `middleware/admin.ts` never forces a login: it picks up an existing Auth0 session and asks `GET /api/auth/role`; `composables/useAdminSession.ts` exposes `isAdmin`, `getToken`, `login`/`logout` and `list(entity)` (admin → `/api/admin/*` with the token, visitor → the public `GET` routes, same data, `id` mapped from `_id`). Visitors get a « Visite en lecture seule » banner (`layouts/admin.vue`), no create/import/delete actions, a « Consulter » link per row, `*/new` redirected to the list, and every `components/admin/*Form.vue` takes a `readonly` prop that wraps the form in `<fieldset class="admin-form-body" disabled>` (values kept at text contrast, submit button removed, `onSubmit` returns early). The UI is cosmetic — the real lock is `requireAdminWrite` on every `server/api/admin/**` route. New admin forms must take `readonly` too. Each managed entity follows the same pattern: Mongoose model → public `GET` → admin CRUD → Pinia store with fallback → admin list/form page(s) → `components/admin/*Form.vue`. When adding a new manageable entity, copy the Projects implementation (`server/models/project.ts`, `server/api/admin/projects/*`, `stores/projects.ts`, `pages/admin/projects/*`, `components/admin/ProjectForm.vue`) rather than inventing a new pattern.

### Carnet (blog) — `/carnet/**`

Follows the standard Mongo-backed pattern above — **not** Nuxt Content: articles are edited live from `/admin/carnet` (title, slug, excerpt, category, date, cover photo via `AdminFileUpload`/Vercel Blob, an optional `data` block for D+/FC/allure on trail-outing posts, and a Markdown `content` body), not git-committed Markdown files. This was a deliberate pivot — an earlier version used `@nuxt/content` with articles as `.md` files in `content/carnet/`, but that's incompatible with "editable from the backoffice" since Vercel's serverless functions have a **read-only filesystem in production**, so an admin API route can never write a `.md` file there. `@nuxt/content` and `better-sqlite3` were removed accordingly.

- `pages/carnet/[slug].vue` renders the Markdown `content` field with `marked` (`v-html`, no separate sanitization step — content is written exclusively by the authenticated admin, not public input).
- **AI-assisted writing**: `components/admin/CarnetForm.vue` has two buttons calling `POST /api/admin/carnet/generate` (Gemini API via `@google/genai`, model alias `gemini-flash-latest`, free tier — needs `GEMINI_API_KEY`): "Générer un brouillon" (`mode: "draft"` — full title/excerpt/content from a topic + optional notes, uses `responseMimeType: "application/json"`) and "Améliorer avec l'IA" (`mode: "improve"` — rewrites the current `content` textarea per an optional instruction). Both show the AI's output in a preview card with "Utiliser ce texte" / "Ignorer" before it overwrites the form — never applied silently.
  - Chosen over Claude (paid) and Groq (free, but weaker French output — and Groq had already dropped Llama from its free tier once, in favor of `gpt-oss` models, showing the free-model lineup there isn't stable). Gemini Flash writes noticeably better French than Groq's `gpt-oss-120b` for this use case, still free with no credit card.
  - Deliberately pinned to the `gemini-flash-latest` **alias**, not a dated version like `gemini-2.5-flash`: Gemini's model numbering moved fast through 2026 (2.5 → 3.8 within the year) and access to older pinned versions can become restricted to accounts with prior usage of that exact model — the alias always resolves to Google's current default Flash model instead. Free-tier limits as of writing: ~15 RPM / ~1500 requests per day / ~1M TPM — verify current numbers at `ai.google.dev/gemini-api/docs/rate-limits` if generation starts failing with a quota error.
- `composables/useCarnetCategory.ts` maps the `Trail` / `Dev` / `Coulisses` category to an icon and a fixed-hex badge class (`.badge-carnet-trail` / `-dev` / `-coulisses` in `assets/css/main.css`), same convention as `useDifficultyBadge.ts`.

### Styling

- **Tailwind CSS 4** with custom design tokens in `assets/css/main.css`
- Accent color: `#A84E20` (light) / `#E07840` (dark) — via `--color-accent`
- Highlight color: `#E8A838` (light) / `#F0C050` (dark) — via `--color-highlight` (decorative use only — not contrast-checked for text, see the comment in `main.css`)
- `--color-vue` / `--color-nuxt` — tech-stack badge colors used in `components/AppFooter.vue`, darkened in light mode (`#065F46` / `#166534`) to clear 4.5:1 contrast against `--color-bg`; full brand brightness (`#41B883` / `#00C16A`) in dark mode, where contrast against the dark background is already sufficient. Never hardcode the raw Vue/Nuxt brand hexes directly in a template — go through these tokens so contrast stays correct in both modes.
- Dark mode: `@nuxtjs/color-mode` puts `.dark` on `<html>` (localStorage key `color-mode`, `preference: "system"` → follows the device until the visitor changes it in the « Outils » panel). Tailwind's `dark:` variant is redefined in `main.css` with `@custom-variant` so it follows that class instead of Tailwind 4's default `prefers-color-scheme` media query.
- Page moment (`data-time` on `<html>`, set in `layouts/default.vue` from the route): `dawn` (/about), `day` (default: /, /projects, /ai-tools, /outils), `golden` (/carnet), `night` (/contact). Only `--color-bg` / `--color-surface` change (text/accent/muted keep their values, contrast re-checked ≥ 4.5:1 on every bg and surface). The visitor's Jour / Nuit choice always wins: `night` is a light "dusk" palette in light mode and the concept's blue night only in dark mode — never force dark mode on a page (the toggle must keep working everywhere). When adding a route, add it to `TIME_BY_SECTION`.

### Static Data (fallbacks only — not the source of truth once Mongo has data)

- `data/resume.json` — original profile/contact seed data, superseded by the `Profile` collection
- `data/ai-tools.ts` — original AI tools seed data, superseded by the `AiTool` collection
- `data/projects.ts` — original projects seed data, superseded by the `Project` collection
- `data/carnet.ts` — seed/fallback article for the Carnet, superseded by the `CarnetArticle` collection

### Key Nuxt Modules

`@pinia/nuxt`, `@nuxtjs/color-mode`, `@nuxt/image`, `@vueuse/motion/nuxt` (Three.js r128 is loaded only by the home page, as `three-r128`)

### Accessibility

Components follow WCAG AA / RGAA patterns: semantic HTML, `:focus-visible` styles, and `prefers-reduced-motion` support throughout.

- `<html lang="fr">` is set via `app.head.htmlAttrs` in `nuxt.config.ts`.
- Every page sets a page-specific `<title>` via `useHead({ title: ... })` (see the top of each `pages/*.vue`); the homepage is the loop (`components/loop/LoopHome.vue`). The old home `/camp-de-base` redirects (301) to `/` (`routeRules`).
- Rule kept from the removed `UiTextDecrypt`: never put `aria-label` on a `<div>` (no implicit ARIA role → WCAG 4.1.2 / RGAA 7.1.1, axe `aria-prohibited-attr`); expose the real text through a `.sr-only` span and mark animated copies `aria-hidden="true"`.
- Footer tech badges go through the `--color-vue` / `--color-nuxt` tokens (see Styling above) so their contrast passes WCAG AA / RGAA 3.2 in both color modes instead of using the raw brand hexes directly (those fail ~2:1 against the light background).
- **Photos d'ambiance** (`cover` + `coverCredit`, `coverCreditUrl`) : shown **in colour** on `UiProjectCard` (prop `cover`) and as the visual of the fiche header. The « grain skate » treatment (`.grain-photo`: B&W, vignette, animated film grain) was **removed on 30/10/2026** at Adri's request — don't reintroduce it; `DuotoneFilterDefs.vue` is unused too (candidate for deletion). Mood photos are decorative (`alt=""`, the card title carries the information); the fiche shows a « Photo : <credit> » link. Default covers are Unsplash photos (Unsplash licence, hotlinked from `images.unsplash.com` — not optimised by `@nuxt/image`) set in `data/projects.ts`; `stores/projects.ts` (`withDefaultCover`) fills a missing Mongo `cover` from the fallback by slug, and a cover typed in /admin always wins. A `.gps-tag` (place · coordinates, fixed dark text on light plate, 12:1) is shown on the photo when the project has `place` / `coords`.
- **Mood photos stored in Mongo, admin first** (`server/utils/projectCover.ts`). Priority: (1) a photo typed/uploaded in /admin → `coverSource: "admin"`, never replaced automatically (a legacy `cover` without `coverSource` counts as admin); (2) an Unsplash photo stored in the DB → `coverSource: "unsplash"` + `coverUnsplashId`, `coverQuery`; (3) front-end fallbacks (`withDefaultCover` from `data/projects.ts`, then the screenshot, then `/projectsoon.png`). A project without `cover` gets one once: on admin create/update (`findCoverFor(..., { force: true })`), on `POST /api/admin/projects/covers` (backfill all), or lazily in `GET /api/projects` (failed searches not retried for 24 h via `coverCheckedAt`). Search order: hand-picked default for the slug in `data/projects.ts` → `coverQuery` typed in /admin → 2-4 English keywords from Gemini (title + description, "no screens/no text") → a per-category map. Unsplash API: `search/photos` landscape + `content_filter=high`, stored URL = `urls.raw` cropped 16:9 1600 px (hotlinked, as the API guidelines require), credit + UTM link, `download` endpoint pinged when a photo is kept. `POST /api/admin/projects/cover-suggestions` returns 6 candidates for the « Photo d'ambiance » fieldset (radio grid, « Autres photos » excludes ids already shown). Needs `UNSPLASH_ACCESS_KEY` (runtimeConfig `unsplashAccessKey`, server only); without it nothing is searched and the defaults apply. The photo is stored as is (no filter).
- `UiProjectCard`: status badge text colours darkened (`-800` / blue `-700`) in light mode — the original `-600` failed AA (2.4–4.2:1); verified ≥ 4.5:1 on every page-moment surface, light and dark. Card title level set by the `headingLevel` prop (default `h3` under the home's h2; `h2` on `/projects`, right under the page h1) so no heading level is skipped.
- Audited with Lighthouse (2026-09); fixed as a result: `aria-prohibited-attr` (TextDecrypt), `color-contrast` (footer badges), `document-title` (homepage was missing one), `html-has-lang`.

## Refonte « L'ascension » (branche `feat/ascension`)

Redesign in progress, decided in the claude.ai « Portfolio » project (docs `design/home-ascension.md`, `design/architecture-site.md`, `dev/etape-1-audit-code.md`). Prototypes: 3D home https://claude.ai/artifact/6gugNaV3KuPngLuDh74JVK · inner pages https://claude.ai/artifact/RP2eUZAUKrBVk1VA2ucJQt · Figma https://www.figma.com/design/QYD86pMLGOMrM6IAyrgCkn

- **Concept**: the home is a map with a GPS trace from the summit (Grandes Platières, 2 480 m) to the missions — Paris (DGFiP) then Lyon (Click2SellSite) — ending at the Bivouac (contact). 2D map view at each stop, 3D flight in between. The map is the sitemap: summit → Le Randonneur, stops → Sentiers, viewpoint → Équipement, refuge → Carnet, bivouac → Contact.
- **Architecture**: "single page" feel, multi-URL. One persistent map scene in the layout (never unmounted); each route moves the camera and the page content slides over it. Keep real URLs for sharing, SEO and RGAA.
- **Colours**: two independent axes — `data-time` (page moment, narrative) and `.dark` (visitor preference, always wins — no page forces dark mode). Existing fonts kept (DM Serif Display / Inter / JetBrains Mono).
- **3D**: do NOT use TresJS for the map (see the version conflict in `components/background/AppBackground.vue`); use `three` directly in a client-only component, like the prototype.
- **Content stays in Mongo + /admin** (no Nuxt Content). Project fiche sections map to existing fields: `challenge` → « Passages délicats », `solution` → « L'itinéraire choisi », `result` → « Arrivée ». Topo fields added in step 2 (all optional, backward compatible): `place`, `coords {lat, lon}`, `startDate`, `cover` / `coverCredit` / `coverCreditUrl` (mood photo, in colour), `profile` (numbers 0–100; empty → deterministic profile generated from the slug), `milestones [{label, detail}]`, `stats [{value, label}]` — in the model, admin POST/PUT, store, static fallback and `components/admin/ProjectForm.vue` (« Fiche topo » fieldset). Existing Mongo docs don't have them until edited in /admin (the seed is insert-only).
- **Steps**: 1. foundations (colour axes, nav « métaphore · libellé », accessible route changes, project page via store) ✅ · 2. Sentiers (index + topo fiche) ✅ in progress · 3. Le Randonneur, Bivouac, Équipement · 4. persistent 3D map · 5. Carnet launch (making-of article). Lighthouse + RGAA check at each step.
- **Accessible route changes** (`layouts/default.vue`): after client navigation, focus moves to the page `h1` (tabindex -1, no visible outline) and « Page : <title> » is announced in an `aria-live` region.
- **Trail components** (`components/trail/`, auto-imported as `Trail*`) + pure helpers in `utils/trail.ts` (deterministic, SSR-safe — no `Math.random`):
  - `TrailContourBackground` — decorative static contour-line SVG (seeded), `aria-hidden`, fades out on the left so text stays readable.
- **Projets pages (ex-« Sentiers », renommées le 02/11/2026)**: `/projects` loads projects, stages and profile server-side, lists only **published** projects (`isListedProject`: a `type` — `mission` / `perso`, admin field or `DEFAULT_PROJECT_TYPES` by slug — and `challenge`, `solution`, `result` all filled; others stay reachable by URL), filter « Tous / Missions / Projets perso » (`aria-pressed`, count in `aria-live`), a figures strip under the h1 (`Profile.trailStats`, admin › Profil), cards sorted by stage (most recent first) with their stage heading and key result (`UiProjectCard` props `stage`, `keyResult`). The fiche shows its stage label instead of « Sentier NN » plus « Étape NN · titre · période » and the key result; neighbours cycle over published projects. `/projects/[id]` is the topo fiche: breadcrumb, « Sentier NN · place — coords », fiche technique `<dl>`, no side TOC (removed 02/11/2026), sections Départ (`description`) / Passages délicats (`challenge`) / Itinéraire (`solution`) / Arrivée (`result` + `stats` + stack), previous/next neighbours. **Layout redone 30/10/2026** (`docs/fiche-projet.md`): two-column header (title, tagline, key result, « Voir le site » / « Voir le code » buttons at the top | colour mood photo, else the screenshot in a browser frame), fact cards, numbered chapters on a vertical dotted trail, closing « Une étape à écrire ensemble ? » → `/contact`, neighbour cards. Texts are split into paragraphs on blank lines (`toParagraphs`).
- **Trail shoe on the home loop (`assets/loop/loop.js`, `SHOE`)**: a real 3D model `public/models/trail-shoe.glb` (generated for free with Microsoft TRELLIS from a photo of Adri's own shoe, then `npx @gltf-transform/cli optimize … --compress false --simplify-ratio 0.5 --texture-compress false`) replaces the procedural shoe (`buildShoe`) as soon as it loads; missing/broken file → procedural shoe stays. `fitModel` auto-orients any GLB (yaw = narrowest width, toe = lower end → +x, then sole plane levelled from down-facing normals, scaled to `SHOE_GLB.len`); overrides in `SHOE_GLB` (`toe`, `right`). The left foot is the right one mirrored. `GLTFLoader` is vendored as `assets/loop/GLTFLoader.r128.js` because the package's copy imports `'three'` (the site's 0.178) instead of `three-r128`. Don't quantize/Draco/meshopt-compress the GLB: r128 + `fitModel` read raw attributes. Only free tools/assets.
- **Menu → scènes de l'accueil (03/11/2026)** : the « Étapes » panel of the pages links to the home *scenes* (`sceneHref(step)` → `/#equiper`, `/#ascension`, `/#randonneur`, `/#bivouac`; `NAV_STEPS[].scene`, mirrored by `data-h` on `#railNav` buttons, tested). A deep link: `gotoHash()` in `loop.js` opens the scene once loaded (instantly in static view). Each scene has a link to its detail page (`#eqMore`, `a` in `#dlgProfil`/`#dlgCarnet`, `Page Contact`) and each detail page starts with `<TrailBackToScene scene="…" />` (`components/trail/BackToScene.vue`). A new page = add `scene`, a `data-h` button and the back link. Details: `docs/audit-coherence.md`.
- **Navigation (one menu, 02/11/2026)** : a single source `data/navigation.ts` (`NAV_STEPS`: metaphor + label + page links, loop order — La trace · Accueil et déroulé → S'équiper · Outils développés → L'ascension · Les projets → Le randonneur · Profil et blog → Le bivouac · Me contacter (renommé le 03/11/2026)) feeds the pages' header (`TrailNav.vue`, **same header as the home since 02/11/2026**: brand « Cordée » on the left, then « Étapes | Projets | Outils » — same labels, same order, dropdown panels centred under the header; « Étapes » lists the 5 steps with « vous êtes ici » (`aria-current`) (no project detail in this panel since 03/11/2026: the projects are listed on `/projects`; the stages sub-menu was removed); « Outils » = `ToolsList.vue` (night mode, sound, pause the scene, admin) replacing the old `SettingsGear`; Escape closes and returns focus to the opener; all colours via `--color-*` tokens; no scroll-progress bar), the footer links, and is mirrored by hand in the home's « Étapes » menu (`assets/loop/loop.html`, `#railNav`; the test `tests/unit/navigation.test.ts` fails if they diverge). Adding a page = add it to `NAV_STEPS` and to the loop menu. Details: `docs/audit-coherence.md` step 3.

### Courbes filaires du premier écran (17/11/2026)
Le massif et la nappe de vagues en fil de fer (`mtnMesh`, `nearMesh` dans `buildScenery`, `assets/loop/loop.js`) ne sont plus ajoutés à la scène : le fond de gorge (`#hphoto`) reste seul derrière la montre. La carte des étapes garde ses courbes de niveau. Détails : `docs/ecran-accueil-corde.md`.

### Coherence loop ↔ pages
Audit and step plan: `docs/audit-coherence.md` (decisions: the loop's charter is the reference, loop navigation order everywhere, `/camp-de-base` → 301, experience = **11 years training/management + 5 years dev** (Adri's decision of 18/11/2026; was « 12 + 5 ») — never « 17 ans »). Tick the step there when it is done. CV links in the loop carry `data-cv`: default `/CV_Adrien_Neyron.pdf`, replaced server-side and in `loop.js` by the admin `cvUrl`.

### Known gaps (not fixed as part of the backoffice work)

- `npm run lint` : `eslint.config.js` (flat config, ESLint 9) ajouté le 05/11/2026 avec `typescript-eslint`, `eslint-plugin-vue` (essential) et `eslint-plugin-vuejs-accessibility` ; `assets/loop/**` est hors périmètre. Dépendances : `npm i -D eslint typescript-eslint eslint-plugin-vue eslint-plugin-vuejs-accessibility`. Étape `lint` dans la CI (`.github/workflows/ci.yml`), voir `docs/tests.md`.
- ~~`pages/projects/[id].vue` read `data/projects.ts` directly~~ — fixed on `feat/ascension`: it now goes through `stores/projects.ts` (slug or `_id`), and `challenge` / `solution` / `result` were added to the store type and fallback.

`job1` / `job2` / `summary` / `about` / `heroTitle` on the `Profile` model are now displayed live:
- `heroTitle` and `job1`/`job2` used to feed the homepage hero. Since the home is the loop (`pages/index.vue` only renders `LoopHome`), **no page displays `heroTitle` any more** (nor `headerSubtitle`); the fields and their admin inputs remain in the model, the store and `ProfileForm.vue`. The loop is fed by `loopLead` / `loopFacts` (`docs/admin-boucle.md`). To decide: remove the two inputs or connect them.
- `pages/about.vue`'s tagline uses `label` instead — `job1`/`job2` turned out to be full marketing sentences rather than short titles, so joining them there read as garbled text; `summary` + `about` render in a "Mon histoire" section on that page.
- `headerSubtitle` is not displayed anywhere at the moment (it was briefly slated for `pages/about.vue`, then dropped as redundant with `label`). The field and its admin input are kept in case it's wanted again later.

### Admin → home loop

The home loop (`assets/loop/loop.js`) is driven by `/admin` content through `GET /api/loop-content` (profile lead/facts/CV/contact/booking link, projects, AI tools, carnet). Hardcoded texts are the fallback (empty field or API failure = unchanged). New fields: `Profile.bookingUrl/loopLead/loopFacts`, `Project.order`. Escape every admin string with `esc()` before `innerHTML`. /admin › Profil pre-fills the home texts never typed in (`data/loopTexts.ts`, mirror of `loop.html`, tested). Details: `docs/admin-boucle.md`.

### Départ cairn
The stages map starts with the Départ stage (`STOPS[0]`, id `depart`), engraved and carded like the others from its stage record (no fiche link). The first 18 units of the trace are forced onto the needle axis `hd` (blended back to the real track by 50 units, `START_STRAIGHT` / `START_BLEND`). It is **not under the needle**: `placeBlocks` shifts it (`depOff`) 17 units left of the trace on wide screens, 20 units behind the needle on narrow ones (`cam.aspect < .9`), so only the needle tip marks the trace start. At t = 0 its stone faces the trace extended backwards, and the ball/bead sit just *after* it (`rig`: `aw===0` → +11 units). During the dive the needle points north and the trace start sits under its **pivot** (base of the north triangle), so the needle covers the start of the trace: the dial centre maps to `C0 = P[0] − hd × PIV` (`PIV = RFIN × NEEDLE_PIV / DIAL_R`), used by `topoInfo` and the top-view camera; `rig` also nudges the top-view camera each frame so `P[0]` lands exactly under the measured pivot (`NDL.piv`). On the map there is **no ball**: only the needle's **north triangle** (variable still named `ball`), at the start only — it never disappears: it softens to `NEEDLE_SUB` opacity (.8) as the trace advances (`NEEDLE_OUT`) and stays, small, at the head of the glow all the way to the last cairn (30/10/2026); the glow runs from the start to the arrow's base (18 px wide). Cable and glow are never drawn under the needle (`uH0`..`uH1` discarded in `FAT_F`, plus the start cap), so nothing pokes out of the triangle. The overlay is weighted by the watch needle's fade (`NDL.w`). The last stop's cairn is shifted aside too (`depOff`). Exact overlay during the dive via `NDL` (watch needle tip/pivot on screen, unprojected onto the trace plane while `t < 0.006`). Details: `docs/admin-boucle.md`.

### Rain on the last cairn (map → puddle)
After the final cairn (« Étape à écrire ensemble »), it rains on the cairn before the puddle scene: `rainR = clamp((p − .478)/.062)` passed as `PARC.update(..., rain)`. Drops are an `InstancedMesh`; each drop raycasts its impact point at spawn (stele and rocks, else the ground) and leaves a splash ring there. The stone gets wet (darker, rougher → shinier) and dries when scrolling back. Camera: zoom in on the stele, then zoom out high above it while the puddle fades in (map fade .525–.555, puddle .53–.56; `WK_V[2]` = .555 so it plays in the slow part of the scroll). No drops or zoom under `prefers-reduced-motion`. Details: `docs/admin-boucle.md`.

### Stages map: engraved stele + stop panel
The 3D stele (`paintBlock`, canvas 768×576 drawn in 512×384 units) engraves the stage, place and year (`yearOf`), project name, km and D+ (`kmLine`), altitude (`altAt`) and techs. The stop panel `#stopCard` (« Option A », `fillCard`) has **three levels since 18/11/2026**: title, big proof figure `#scF` (stage `figure` + `figureLabel`, mono, only if entered — never invented), images; the stage story sits behind a native `<details>` « Lire le parcours » (closed on every stage change), then the links; **paper palette by day** (`--exp-*` redefined under `:root[data-theme="light"]`, contrasts tested), dark glass by night (420px max, 80vh max, scrolls only when the story is open), `<aside aria-label="Détails du projet …">`: year · category meta, `h2` serif title, summary, up to 3 key points, all techs as badges, « Voir le site ↗ » (first non-repo link) and « Code source ↗ » (GitHub/GitLab/Bitbucket link), a discreet « Fiche complète → » (main button when there is no public link). Text ≥ 7:1 (AAA). ✕ or Escape closes it for the current stop only (`cardShut`; capture-phase listener, never during the tour or with a dialog/menu open). What only the stele shows (stage, place, altitude, km, D+) is repeated for screen readers in `#scSr`. **Project previews** (`#scI`, `stageImgs` in `loop.js`): one image per linked project (3 max, 16:10, caption = short project title under it) **under the title and before the descriptive text** (order: meta, title, images, summary, key figure). Source order per project: screenshot from /admin (`image.light` / `image.dark` per theme, exposed by `/api/loop-content`) → screenshot from the `data/projects.ts` fallback → mood `cover` (admin, then fallback) → `data/stageImages.ts` (last-resort image per project slug for projects that are only in Mongo: StockPulse = capture of stockpulse-secours.fr, C+Paie = capture of cpluspaie.vercel.app, in `public/recentprojects/`; plus `Stage.images` (`{src,title}`, 3 max, edited in /admin › Étapes, default in `data/stages.ts`: the Départ shows UCPA Formation and Decathlon captures, chosen without recognisable faces — brands belong to their owners and only illustrate the career path; absent = defaults via `withStageDefaults`, `[]` = none), shown before the linked projects' images); `/projectsoon.png` is never shown. An image entered in /admin always wins over this fallback. No linked project or no image = no preview. Decorative (`alt=""`, the caption and the « Fiche … » links carry the text; caption ≥ 4.5:1 like `.gps`), `loading="lazy"`, a broken image removes itself, images of the next two stops are preloaded while the camera rests. Hidden under 620 px of height; on narrow screens a 64 px strip without captions. Details: `docs/admin-boucle.md`.

### Trail stages — single source (`utils/stages.ts`)
Everything visible on the cairn or in the card is stored in `Stage` and editable in /admin › Étapes (form sections « Sur le cairn » / « Dans la card », table `STAGE_DISPLAY_MAP`): `steleTitle` / `stelePeriod` (title and period engraved on the cairn; empty = the card's `title` / `period`), `km`, `gain`, `altitude` (null = computed), `steleTags` (bottom line, 4 max), `images`, `ctaLabel` (main link text). `docs/admin-boucle.md` (« Cairn, card et liste »).

The home trace no longer has one cairn per project: it follows **stages** edited in `/admin/stages` (Mongo `Stage`: `key`, `order`, `kind` depart/etape/bivouac/final, `period`, `title`, `place`, `summary`, `figure`, `figureLabel`, `projects` slugs; fallback `data/stages.ts`). `buildStageView` computes label (« Départ », « Étape 01 », « Bivouac », « Cairn final »), number, `t`, km / D+ (`TRAIL_TOTAL` 180 km / 10 200 m shared equally between depart, stages and final cairn; bivouac between its neighbours), key result (empty without a figure — never invent one) and links (only to existing projects; final → `/contact`). Same function for `/api/loop-content` (`stages`), the SSR list `#pList` (`renderStageList` in `utils/loopMarkup.ts`: real `<a href>`, shown in static view / reduced motion), `loop.js` (`loopStages(CMS)` → `PROJECTS`/`STOPS`), `/projects`, the fiche and the admin list. In `loop.js`: stop panel shows label · period, title, summary, figure and one link per fiche; `#plMore` is now an `<a>`; clicking the active stele follows the same link; bivouac = small marker (`SMALL_K` 0.62); each stage change is announced in `#live` (joined with the scene announcement on map entry, `sceneSay`); the needle triangle only exists at the start (fades out over `NEEDLE_OUT`) and the glow is drawn from the start to the reached point. The stage `summary` keeps its layout (blank line = paragraph, newline = `<br>`, text escaped) through `summaryHtml` in the card and the SSR list. `CV_FACTS` / `CMS_ALIAS` now only feed the workshop sheets. The Cordée logo (`#brand`) and the header link « Projets » (`.top-link`) are the only header items visible before `html.loop-live`. `LoopHome.vue` `useFetch(..., { pick: ['hero','toolsHead','stages'] })` keeps the SSR payload small. Details: `docs/admin-boucle.md` (« Étapes de la trace »), `docs/architecture-site.md`.

### One scroll notch = one stage
On the stages map each wheel notch, trackpad swipe or finger swipe moves to the next/previous stop (`cinematicTo` ease-out, `STEP_MS` = 0.6 s; scene smoothing 20/s during the move, camera 9/s, stop panel after 0.12 s). The pure gate `utils/wheelStep.ts` (`wheelGate`, unit-tested) never lets one gesture move two projects: strict lock for `LOCK_MS` = 0.3 s after a step, then the inertia tail (close, shrinking events) stays absorbed — but a **new gesture is recognised at once** (pause > 280 ms, direction change, a delta that rises again, or a mouse notch ≥ 90 ms after the previous event) and interrupts the running transition. Before 2026-10-26 the whole 0.6 s transition plus every event < 280 ms apart was absorbed, so a notch every ~350 ms lost one in two and a 2nd trackpad swipe was swallowed by the 1st one's inertia (« il faut scroller plusieurs fois »). Native scroll resumes past both ends; a stop panel that overflows owns the wheel/touch while the cursor or finger is on it (`inScroller` in `loop.js`): it scrolls alone, and at its top/bottom nothing bubbles up to the trace (event swallowed, `overscroll-behavior: contain`) — move the cursor off the panel to change stop; keyboard, « Étapes » menu, tour, dialogs, static view untouched. The wheel listener is capture-phase and stops propagation so `stopCine` doesn't cancel its own transition. **Warm-up** (`warmAhead` in `PARC.update`): a cairn is only sent to the GPU (engraved-stone texture, rocks) and its shaders compiled on the first render where it is visible *and* in the camera frustum, which used to cost a frame hitch on arrival (« sensation de chargement »). While the camera rests on stop n, stops n+1 and n+2 (`WARM_AHEAD`) are drawn once each, one per frame, into a 1 px scissor that the normal render overwrites right after (visibility and `frustumCulled` restored). Details: `docs/admin-boucle.md`.

### Inscription des technos (cairn)
La ligne des technos reste une gravure fixe. Les effets lumineux essayés le 28/10 (guirlande, énergie, lave) ont été retirés ; leçons dans `docs/admin-boucle.md`.

### Persévérer : ondes d'eau et carte au focus
Les deux cercles au sol de la flaque invitent par deux ondes d'eau translucides (couleur eau, pas d'orange) sur un voile d'eau ; fixes sous `prefers-reduced-motion`, éteintes pendant une interaction, renforcées au survol / focus. Plus de consigne affichée (conservée en `sr-only`) ; au focus clavier ou au survol, la carte de la zone (`.pcard.lit`) apparaît à sa place comme libellé visible. Chaque carte porte un vrai bouton d'accès (`.route`, 44 px) et reste affichée tant que la zone ou la carte est survolée / a le focus (`Tab` depuis la zone atterrit sur le bouton). Détails : `docs/admin-boucle.md`.

### Cohérence étape ↔ projet
Carte des informations saisies à deux endroits (étape / projet) et règle proposée (le projet est la source, l'étape ne garde que le propre du parcours) : `docs/coherence-informations.md`. Propositions non appliquées.

### Calm trace
The GPS trace is smoothed twice: `smoothPath` (GPS noise) then `calmPath` (wide gaussian, `TRACE_SIGMA` = 15 points ≈ 1.5 km, x/z and y, ends pinned), so switchbacks don't show. The smoothed trace is rescaled to its original plan length, otherwise stops get closer and the map camera hits the previous cairn. Figures (altitude, D+) still use raw GPS altitudes. Details: `docs/admin-boucle.md`. The section title (`#s2 .head`, top left) uses **the same typography as steps 1 and 2** since 18/11/2026 (mono eyebrow, serif italic title « Un parcours, des projets »), editable in /admin › Profil › « Étape « L'ascension » » (`loopMapEyebrow`, `loopMapTitle` → `/api/loop-content` `mapHead` → `applyLoopContent`, ids `#mapEyebrow` / `#h-map`, defaults in `loop.html` + `data/loopTexts.ts`, tested); contour lines fade under it (`textMask`). Details: `docs/admin-boucle.md`.

### Watch strap (buckle and keepers)
In `buildStrapRing` the buckle and the two keepers are rounded, bevelled frames (`frame()`), sized from the strap stack at their position (`stackAt`) plus `RING_GAP` = 0.02 clearance, so they never clip the strap mesh. Buckle: brushed steel `steelBuckle` (metalness .8, roughness .3, env intensity .35); don't use `orPoli` there (its env reflections turn copper/cyan). Keepers: `keeperM`, same rubber colour as the strap, updated in `strapApply`. The buckle is assembled like a real tang buckle: the plain strap ends inside the hinge bar (`sA`, tube thicker than the strap); a rigid planar frame hangs from it to the end bar (`s1`); the holed strap goes under the end bar, crosses the frame plane at `sx` (bisection on `offB`), over the hinge, then lies on the plain strap through the keepers; the tongue goes through the hole placed exactly at `sx` and rests on the end bar. All on the ring's inner face (`D = -1`). Details: `docs/ascension-boucle.md`.

### Guided-tour button
« Lancer la visite guidée » (`.cta`, `assets/loop/loop.source.css`) sits inside `#head1`, right after the lede: left-aligned with the text on wide screens, centred on narrow ones, 15–17 px, 56 px high. Since 14/11/2026 it is the home's primary button: opaque deep-copper pill (`--cta-bg-1`/`--cta-bg-2`/`--cta-fg`/`--cta-edge`/`--cta-sheen`, text 5.0:1, edge ≥ 3:1 on both backgrounds, checked in `tests/unit/loopTokens.test.ts`), hover/focus glow (`--cta-ring`, `--cta-glow`) and ▶ icon sliding 3 px (0.3 s, none under reduced motion), `aria-label` « Lancer la visite guidée interactive du portfolio ». Hidden, it keeps its place, so the title doesn't move when it appears. `#head1` is above the watch hit zones (`.hot`), the tooltip `.tip` above `#head1`. A `.lens` overlay (`aria-hidden`, above the 3D canvas, under the text) adds a 3 px `backdrop-filter` blur on the bottom foreground (wide screens with a mouse only) and a vignette towards `--vignette`; its opacity follows the ground fade `fG` in `loop.js`. On the first screen the wireframe relief is held back in both themes (`calm` .18 night / .28 day). Details: `docs/ecran-accueil-corde.md` (« Profondeur de champ »). Edit `loop.source.css`, then regenerate `loop.css` with `node scripts/scope-loop-css.cjs`.

### Hero phase 3 (14/11/2026)
Hierarchy eyebrow → title → lede → action (`.cta` only; the « Voir les projets » link `.cta2` was removed on 17/11/2026) → watch (14 % smaller and slightly further right on the wide first screen, `hs`, `hk*1.07`; title `clamp(40px,5vw,76px)`, lede in retreat at opacity .8–.84 with measured contrast ≥ 5:1, vertical rhythm 18 / 28 / 40 px — see « Hiérarchie du hero » in `docs/ecran-accueil-corde.md`). Title: one sentence per line via `titleHtml` (`utils/loopMarkup.ts`, also for /admin titles; escaped). Default texts « Trouver le cap. Concevoir le chemin. » in `loop.html` + `data/loopTexts.ts` (/admin › Profil still wins). Waypoint `--wpt` (orange signal diamond): removed from the eyebrow on 17/11/2026, no diamond on the home any more; the token is kept for later use. The coordinates line `.hcoord` under the button was **removed on 17/11/2026**; if coordinates come back, never invent them (the Grandes Platières are not in the GPS trace). The 3-depth contour layer `#topo3` was **removed on 17/11/2026** (the gorge photo stands alone, no curves over it); don't reintroduce it. Decorative non-essential elements carry class `decor` (hook for FIELD MODE). Details: `docs/ecran-accueil-corde.md` (« Hero, phase 3 »).

### Guided-tour button: ghost style (17/11/2026)
On the gorge photo the `.cta` has a **transparent background and no border** (since 17/11/2026, Adri's request): `--fg` text with the `#head1` halo, preceded by an orange `--cta-line` ▶ triangle (no ring), aligned on the text column; hover/focus `--cta-tint` pill, icon slides 3 px; keyboard focus outline `--focus` 3 px. Real contrast measured on the photo pixels: text ≥ 12:1, border ≥ 4:1. The old filled-pill tokens (`--cta-bg-*`, `--cta-fg`, `--cta-edge`, `--cta-sheen`, `--cta-glow`) are gone. Details: `docs/ecran-accueil-corde.md`.

### Hero top colour `--hero-top` (17/11/2026)
While scrolling, the sticky `.stage` can lag a frame and reveal up to ~90 px of what is behind it. Fix (Adri's idea): the image's top colour `--hero-top` (`#ECE0D0` day, `#182C42` night, measured) as a flat `#hback` behind the scene + a `.htop` fade over the photo (solid to 7 %, clear at 24 %), vignette `.lens::after` masked on that band; opacity `--phk` = hero photo opacity (`loop.js`). A photo copy behind does not work (the cursor relief zooms/shifts the photo). If the hero image changes, re-measure `--hero-top`. Don't use `body::before` (used by other pages, disabled on the home). Details: `docs/ecran-accueil-corde.md`.

### Dial onboarding hint (17/11/2026)
On first load the existing ring of the « E » dial zone pulses (`.hot.hint`, `hotPulse`, same `--acc` ring as keyboard focus). The micro-card `#dhint` (« Explorer l'instrument ») was **removed on 18/11/2026** at Adri's request (HTML, CSS, JS positioning); don't reintroduce it. No separate waypoint, no English. Once per visit (`sessionStorage['cordee-hint']`), stops on first click/key/wheel/touch/dial-zone hover or after 8 s; mouse movement alone keeps it. Ring static under reduced motion. Details: `docs/ecran-accueil-corde.md`.

### Dial tooltip and sapphire glass (17/11/2026)
`#tip` is a frosted-glass holographic panel (`--card` 86 % night / 90 % day, blur, `--holo-a/-b/-edge` tokens, sheen `--sx` following the mouse) that tilts with the dial (`--rx/--ry` from `stand.rotation` ×0.6, clamped, set in `placeHot`); day description uses `--fg` (contrast). `sapMat` (loop.js) is an additive sapphire layer over the glass: diagonal reflection band split in R/G/B (dispersion), Fresnel rim and spot, all opposite to the cursor via `tiltS`; dimmed by day, faded before the dive. Keep it subtle (dial text must stay readable). Details: `docs/ecran-accueil-corde.md`.

### Dial zone proximity (17/11/2026) — removed
The mouse-proximity effects on dial zones (`--pk` glow, targeting ring `.hot::before`, `nearKey` annotation at a distance) were removed the same day: zones are too close together, several rings blinked at once. Rings react only on direct hover, click and keyboard focus; the slight watch pivot while a zone is aimed (`aimK`) is kept. Don't reintroduce proximity triggers on the dial.

### Clean dial (17/11/2026, option 1 of 3)
The hero dial (`makeDial`) shows only ticks, N E S O, the name and the needle (role line removed too on 17/11/2026; in « S'équiper » only the selected tool's name appears (the « ATELIER » subtitle was removed on 18/11/2026); admin role input removed, `loopDialRole` kept in DB/API). Intercardinals, degrees, experience (`xpLabel`/`xpValue`) and the qualities are no longer painted: they live in HTML (dial zones' `aria-label`, holographic `#tip`, `sr-only` paragraph, guided tour). `drawReadout` no longer repeats dial-zone text (tools preview in « S'équiper » kept). Admin › Profil no longer shows the two experience inputs (data kept in DB/API). Options 2 (altimeter) and 3 (changing screen) were not chosen: see `docs/ecran-accueil-corde.md`.

### Dial name (17/11/2026)
Default dial name is « Find your direction » (painted uppercase, auto-shrunk to fit; `DIAL_T.name` in `loop.js`, hint in `ProfileForm.vue`). The admin field `loopDialName` (/admin › Profil › Cadran de la montre › Nom) still wins: it must be emptied or retyped there for the new text to show.

### Footer CV / Contact hover, day mode (18/11/2026)
In light mode, hovering/focusing the footer pills « CV » and « Contact » fills them with `--acc-text`, text + icon `--brand-fill` (5.0:1), 1 px lift and copper-tinted shadow (no lift under reduced motion). Night mode unchanged. Details: `docs/ecran-accueil-corde.md`.

### Dial azimuth snapping (18/11/2026, step 1 of « Le cadran se montre », revised)
The needle follows the mouse; when the mouse is at a cardinal point's azimuth (±12° `AZ_IN`, leave beyond ±18° `AZ_OUT`, seen from the dial centre, angles to the projected `.hot` buttons, zone = the whole page since 18/11/2026 (`AZ_REACH = Infinity`, Adri's request; only the 18 % dial centre is neutral; side effect: the left text column is at « O » azimuth); `sectorAt`/`updateSector` in `loop.js`), the needle snaps, the letter lights up on the dial (orange, +12 %, glow; `dialAimK`) and the HUD card opens; between points nothing opens. Click while aimed = pin. Cards always close when leaving the step (`placeHot`: `!sectorOn` clears pin/hover/aim and blurs the zone button). Beacons and 90° sectors were removed (Adri's choice). `.hot` buttons don't react to hover (keyboard focus ring + touch only). Steps 2 (auto-demo + micro-legend, replaces the E pulse hint) and 3 (reticle) pending. Details: `docs/ecran-accueil-corde.md`.

### Dial live azimuth and watchmaker signature (17/11/2026)
The dial no longer shows a name: the readout plate (`drawReadout`, `roMesh` at y .70) shows the live azimuth of the needle (« 066° ENE », French 16-point rose `AZ16`, from `nRot` without the wobble, redrawn only when the integer degree changes); a selected tool in « S'équiper » shows only its name on top (« ATELIER » and the description were removed on 18/11/2026). Bottom = the current step in straight text (« 01 LA TRACE », « 02 S'ÉQUIPER », « 05 LE BIVOUAC » — `DIAL_STEPS`, mirror of the « Étapes » menu names; `dialStep` set in `update()`, dial redrawn only on change); « 03 L'ASCENSION » as soon as the « S'équiper » paragraph has faded out (`#head2` opacity < 5 %), before the dive (18/11/2026); the curved watchmaker signature was dropped the same day. No coordinates or place on the dial (none verified). Admin « Nom » input removed (`loopDialName` kept in DB/API). This supersedes « Dial name » and the job arc of « Dial zones and job line ». Details: `docs/ecran-accueil-corde.md`.

### Dial HUD tooltip (17/11/2026)
`#tip` is a floating HUD: same dark glass in both themes (`--hud-bg` stone at `--hud-a` .6, scanline texture, `backdrop-filter … brightness(.62)` so text stays ≥ 5:1 even over white), copper edge `--hud-edge`, deep shadow `--hud-shadow`, copper glow `--hud-glow` when shown, badge with pulsing dot = zone title (`HOT[k].t` → `#tipK`), then the phrase (`d`, serif) and a short « Ex. » example (`x`, fixed texts, no figures or client names); zone button name = title, phrase + example via `aria-describedby` (`hudPing`, static under reduced motion, badge `aria-hidden`). Desktop (≥ 1000 px): beside the zone with a glowing horizontal line that leaves the bezel (`.side-r` / `.side-l`, variable `--lead` ≥ `TIP_LEAD` 40 px up to `TIP_DIAL_R`; E right, O left, N/S right else left; never over the dial, else below); mobile: below with a vertical line. Contrast tested in `loopTokens.test.ts`. Details: `docs/ecran-accueil-corde.md`.

### Dial zones and job line (17/11/2026)
Only the four cardinal zones remain interactive (`HOT` n/e/s/o); « Adrien Neyron » and « Expérience » zones were removed. « DÉVELOPPEUR - MANAGER - FORMATEUR » is painted under the needle as an arc following the dial's curvature (letters on a radius-330 circle, ≤ 2.3 rad; fixed text in `makeDial`, not the admin `loopDialRole`). The onboarding pulse is on « E »; its card goes right of the ring if it fits, else under the dial.

### WAYFINDER — keyboard navigation signature (18/11/2026)
Site-wide (home + pages), keyboard only (first Tab, or a focus move < 0.4 s after a nav key; first pointerdown turns it off). A. Viseur: 4 orange corner brackets + top notch around the **real** `document.activeElement`, slides 0.2 s, destination name for 1.8 s. B. Trace: dotted contour-like curve between successive focus positions, fades in 1.6 s (none under reduced motion). C. Altitude: on the home, the right `.altrail` shows « 02 / 05 S'ÉQUIPER » (vertical, on the line) and stays visible on every screen **permanently from the first navigation key or the first scroll** (Tab, arrows, Space, PageUp/Down, Home/End, wheel, touchmove, scroll → `html.wf-nav`, never removed during the visit, not even by a click; only the untouched first screen stays clean) and stage names on hover (« suivant » marked, Escape hides), synced with `announce`. Decorative overlay (`aria-hidden`, `pointer-events: none`, top layer via `popover` to sit above `<dialog>`); no key intercepted, no `tabindex` set (tested). **Coherence rules (18/11/2026 review)**: one indicator at a time (`html.wf-on` removes the native outline with `outline-style: none` — not `outline-color`, which Tailwind's `transition-colors` animated for ~150 ms — plus `.hot` ring and active-tab brackets, while the viseur is shown; native outline is the fallback); name only on icon-only controls (no visible text, no `data-tip`/`aria-describedby`, never fields); trace = topographic-map trail (later the same day): edge to edge (`edgeAnchor`), on the curve side crossing the least content, **cut wherever it would cross a letter, image or control** (stack probe `elementsFromPoint` + text line rects, mask `knockRuns`, no crumbs `dropShort`), dotted 3 px dots with a background halo, drawn start → end in .32 s, previous segment dimmed, faded on scroll/resize, none inside tab/menu groups or beyond 75 % of the diagonal, cleared on dialog enter/exit; no viseur on programmatic targets (`tabindex=-1` non-interactive); two motions only: glide (near) / lock-on (far); one tempo `--wf-t` .18 s. Code: `utils/wayfinder.ts`, `plugins/wayfinder.client.ts`, `assets/css/wayfinder.css` (+ home roles `--wf-*` in `loop.source.css`, orange = `--wpt`), `railMark` in `loop.js`. Details: `docs/wayfinder.md`.

### No invisible element in the Tab order (18/11/2026)
`ghostGuard` in `loop.js` (called from `draw`, every 100 ms at most): each interactive block of `GHOST_SEL` (`#head1`, `#head2`, `#eqHud`, `.pl-stages`, `.pl-dock`, `#plMore`, `#stopCard`, `#s3`, `#bivtext`, `#restart`, `.hot`) becomes `inert` while its real opacity (product of ancestors) is under 35 %; never in static view. Audit found nothing obsolete (nothing deleted). **A new interactive block that fades by opacity must be added to `GHOST_SEL`** (tested: each selector exists). Menu underline: « Étapes » / « Outils » use the same solid 1 px underline as « Projets » (hover, keyboard focus, open menu), home and pages. Details: `docs/ecran-accueil-corde.md`.

### Skip link vs logo (18/11/2026)
On the home, « Aller au contenu » (`.skip`) focuses the **current scene's heading** (`HW[curName]`, no scroll, no scene change; static view: first scene heading below the header; `#main` without JS), so it no longer duplicates the « Cordée » logo, which still returns to the start. Details: `docs/ecran-accueil-corde.md`.

### Stage map: the cairn as the single focal point (18/11/2026)
Stop camera 1.2 × closer, same angle (`STOP_ZOOM`; the stele looks ≈ 1.5 × bigger; 1.5 × camera pushed it off screen); engraved canvas 2.5 × / 2 × / 1.5 × the 512 × 384 layout by quality tier, max anisotropy; engraving reused as `bumpMap` (.22) + a raking `DirectionalLight` (`rake`) that follows the shown stele; denser, offset ground shadow. Contour lines tone-on-tone (day paper grey-brown, night slate), 30 % / index 40 %, thinner (≈ .75 px) with a thicker index line every five, faded under the scene overline/title and the header (`textMask` → `uMask`/`uHdr`); the dial glass topo (`makeTopoTex`) uses the same style so the dive stays seamless. Details: `docs/admin-boucle.md`.

### Stage map: odometer counter and Départ framing (18/11/2026)
`#mapTot` (Km · D+) is a rolling-digit odometer (`odoSet`/`odoNum`, .45 s, no roll under reduced motion; grey 11 px labels, bold mono figures; still `aria-hidden`). The top view at the start of the map now lasts only the dive instant (`iL` eases out between `STOPS[0].a` and the Départ's middle): at rest on the Départ the camera frames its cairn like any stop; the needle is drawn over the stele only while `intro > .5`. Details: `docs/admin-boucle.md`.

### Stage map: the trail tells the story (18/11/2026)
Travelled path = solid 4 px core under the glow; remaining path = dashed cable (`uDash` in `FAT_F`, light slate by night); the head triangle stays solid (`NEEDLE_SUB` 1) with two pulsing ground rings (`pulse`, one static ring under reduced motion); the next cairn is more present (`CAIRN_NEXT` .5) with a breathing halo (`nextHalo`). Beware inline `//` comments in `loop.js` one-liners: one silently commented out the end of a `parcTheme` line (fixed). Details: `docs/admin-boucle.md`.

### Stage map side navigation (18/11/2026)
During the map, the cairn dots (`.pl-stages`) are the navigation: 14 px dots in WAYFINDER roles, 44 px targets everywhere, a readable plate on hover/focus with number, **bold years** (from the stage period) and name (read as « Départ · Le camp de base, 2010–2021 »); the rail's « 03 / 05 » marker and hover list hide on the map (`.altrail.map`). Details: `docs/admin-boucle.md`.

### Stage map finishing touches (18/11/2026)
The footer copyright is hidden in the animated home (kept in static view). Arrival choreography: the next cairn's stele waits lifted, then lands on its stones with a small bounce once the camera has settled (`bk.air`/`bk.landT`); the stop card composes in cascade (`#stopCard.rev`, title reveal, proof figure, images opening one by one, then links). None under reduced motion. Details: `docs/admin-boucle.md`.

### Shorter dive into the dial (18/11/2026)
The scroll warp table has an extra point at the zoom start (`WK_DIVE` .20): the dive (p .20 → .30) now takes ≈ 3.7 % of the scroll instead of ≈ 5.7 % (−35 %); the map gets the freed space. `warp`/`unwarp` loop over the whole table (`WK_N`). Details: `docs/ecran-accueil-corde.md`.

### Step 4 (Persévérer) finishing pass (18/11/2026)
Floating concentric sky rings (`topoSpr`) removed; the shoes touch the water (`PAIR_Y` −.03, contact shadows `contacts`, depth-faded inverted reflection in a mirrored group `mirG` with own materials `dimMirror`); « Le Randonneur » / « Le Carnet » cards in the scene family (`--exp-*`, button first, short Inter text); visible « Profil » / « Carnet » water markers inside the zone buttons (`.zmk`, placed in `layoutZones`); day title veil in `--hero-top` without text-shadow, eyebrow `--exp-meta`. Details: `docs/admin-boucle.md`.

### Transition 3 → 4: rain links map and puddle (19/11/2026)
Drizzle from p .42 around the shown cairn (`rainStep` `dz`), contour lines fade under the last cairn's rain (`uLineK`), longer puddle fade-in (.515 → .56), a centre ripple founds the puddle, the shoe descends and lands with an impact (`SHOE.entry`), the step-4 title arrives last (`--h3k`). None under reduced motion. Details: `docs/admin-boucle.md`.

### Hero drop (step 3 → 4 cinematic), step A prototype (19/11/2026)
On the last cairn, `heroStep` (driven by `rainR`, reversible) replaces the stele zoom-in: camera joins a deterministic hero drop, follows its fall, impact crown + first ring; the pull-back remains. First verdict (no ground on the map, marble-like drop, card on top, rocks in frame) fixed the same day: local wet-sand disc under the impact (flat mesh, normal blending), water-like drop shader, card and dock hidden during the sequence (`#s2.hero`), camera in front of a drop placed ≥ 15 units left of the cairn (cairn out of frame), outward arc. Step B awaits Adri's decision. Details: `docs/admin-boucle.md`.

### Footer slide (18/11/2026)
On the first screen (`html.at-hero`, set by `initHeroClean` while `scrollY < 0.6 × innerHeight`) the footer links (CV, Contact, icons) are centred; leaving the top slides them smoothly to the right (0.8 s). The layout stays `space-between` and `translateX(calc(50% - 50cqw))` (footer = `container-type: inline-size`) centres them, because `justify-content` can't be animated. ≥ 900 px only, no transition under reduced motion, none in static view. Details: `docs/ecran-accueil-corde.md`.

### Needle blink timing (18/11/2026)
The needle blink + halo of the dive (`transW` in `loop.js`) starts with the zoom toward the dial (p .20 → .235, full until .285, out at .32), no longer during « S'équiper » (was .10 → .15). Details: `docs/ecran-accueil-corde.md`.

### « S'équiper » inventory link (18/11/2026)
The bottom-centred pill « Voir tout l'équipement → » is gone. `#eqMore` is now inside `#head2`, under the paragraph: ghost link `.eq-cta` styled like the guided-tour `.cta` (↗ `--cta-line`, `--cta-tint` hover), « Explorer l'inventaire complet (n outils) » → `/ai-tools`. `n` = real count of `/ai-tools` (`aiToolCount` from `/api/loop-content`, else `data/ai-tools.ts`), set server-side by `toolCount` in `utils/loopMarkup.ts`; never hardcode it. It fades with the paragraph (`#head2` opacity) and is only hidden (`visibility`, unfocusable) under 5 %, not at mid-fade (18/11/2026). Details: `docs/ecran-accueil-corde.md`.

### « S'équiper » connected HUD (18/11/2026)
Each watch pusher carries a copper LED (no number around it since 18/11/2026, Adri's request: numbers 01–06 only in the card's tabs); one tool is selected (`eqSel`, 01 on entering the step) and shown in the glass card `#eqHud` (`--hud-*` tokens), linked to the active pusher by a 1 px copper SVG wire `#eqWire` that goes around the case. Selection: click a pusher, click a tab, or ← → Home End in the ARIA tablist `#eqTabs` (pushers are `aria-hidden`/`tabindex=-1` shortcuts). The selected tool also drives the dial screen (`toolAim`: tool name only, « ATELIER » subtitle removed on 18/11/2026; its description is no longer painted on the dial since 18/11/2026, it lives in the HUD card). The 6 `#tools` cards are hidden outside static view. The card, the wire and the pusher hit areas leave **together with `#head2`** when scrolling on (`eqVis` = min of their own fade-in and `#head2`'s opacity, 18/11/2026); before, they stayed until `CEND`, after the title. Step 2 done: the light is a copper LED on each 3D pusher (`pushCaps`, halo on the active one; HTML dot removed, hit area + wire start projected on the LED, `PUSH_Z`), the pusher presses in on every selection (`PRESS`), the watch tilts slightly toward the active pusher (`eqRot`, spring, `eqAnim`). Details: `docs/ecran-accueil-corde.md`.

### Watch-button hint (S'équiper) — removed
The `#eqTip` pill « Cliquer sur les boutons de la montre » was removed on 18/11/2026 at Adri's request (HTML, CSS `.eq-tip`, JS timer `EQ_TIP_MS`/`eqMoved`/`pushUsed`). Don't reintroduce it. Details: `docs/ecran-accueil-corde.md`.

### LatheGeometry orientation
A `LatheGeometry` profile must be listed so its faces point outwards (the watch bezel goes outer edge → top → inner edge); listed the other way, back-face culling made the bezel rim see-through at some angles. Details: `docs/ascension-boucle.md`.

### Arrival on the watch
No intro screen and no loader since 06/11/2026: `#head1` shows at first paint (same place as `hero-split`), the HTML needle spins while the 3D loads, then the watch takes over. Scrolling is never blocked; the first scroll settles the needle (`finishLoad`). Details: `docs/ecran-accueil-corde.md`.

### Sol et flaque de Persévérer (relief, sable mouillé, anneaux d'eau)
Sol = plan subdivisé déplacé par une texture de hauteur tuilable (`sandMaps()`), rivage irrégulier, sable mouillé via masque de rugosité (shader sur mesure), ondes d'eau réelles + ondes translucides irrégulières, plus d'ovale autour de la flaque : l'eau est animée par le shader (caustiques, ondes, déformation autour du curseur `uPtr`) et l'orange de la charte ne sert que de micro-indicateurs (petit anneau fixe au focus clavier, onde pulsante au survol ; `.pside.ring3d`, contour orange DOM conservé sans 3D). Détails et limites : `docs/admin-boucle.md`.

### Pas de texte fantôme entre scènes
`crisp()` (`assets/loop/loop.js`) raidit les fondus entre scènes et retire une scène sous 5 % d'opacité : plus de filigrane quasi transparent (contraste ≈ 1,1:1) quand le défilement s'arrête dans un fondu. Détails : `docs/admin-boucle.md`.

### Lumière de la chaussure (Persévérer)
Contre-jour doré (`rimL`, haut à droite) + intensités de jour (`dayK`) + matériaux du GLB plus brillants (`fitModel`). Détails : `docs/admin-boucle.md`.

### Flaque : caustiques et déformation au curseur
Le shader du sol (`GFS`, `assets/loop/loop.js`) ajoute des caustiques (`caust()`) et une onde circulaire qui suit le curseur sur la flaque (`SHOE.pointer` → `uPtr`, souris seulement, coupée sous `prefers-reduced-motion`) ; le halo cuivré en ovale de nuit est retiré. Détails : `docs/admin-boucle.md`.

### Pluie ralentie par la souris (Persévérer)
Plus de cercle orange sur l'eau : pluie dense et rapide (`InstancedMesh`, 130/90/50 gouttes, vitesse du dernier cairn) dont le temps ralentit exponentiellement autour du curseur (`SHOE.cursor`, `stepDrops`), soulevée lentement près de lui ; coupées sous `prefers-reduced-motion`. Seul reste, au focus clavier, un anneau d'encre (WCAG 2.4.7). Détails : `docs/admin-boucle.md`.

En fin de scène Persévérer (`l > .8`), la pluie est presque figée (`SHOE.calm`) et les cartes Le Randonneur / Le Carnet s'affichent seules (`.pcard.peek`) avant le contact. Détails : `docs/admin-boucle.md`.

Menu du haut au bivouac : son halo suit `--hdr-halo` (mélange de `--bg` et du ciel `--sky4-top`, dosé par `--hdr-k` = opacité de la scène, posée par `loop.js`) ; sans ça, en jour, il dessinait un contour beige sur le ciel bleu. Ne pas remettre `var(--bg)` directement dans les halos de `.top-link` / `header.top .burger`. En mode jour, le bivouac garde une palette claire dans les deux chartes (`E_DAYC` dans `LIGHT_E` et `LIGHT`) : jamais `NIGHT` en jour, sinon texte blanc et pied de page foncé sur le décor de jour. Détails : `docs/ecran-accueil-corde.md`.

Le sol du bivouac (contact, `CAMP`) est le même sable que Persévérer (`sandTex`, teinte `dayC` : boue bleutée de nuit, sable clair de jour). Détails : `docs/admin-boucle.md`.

Le sac de trail a été **retiré** de la scène du bivouac (29/10/2026) : trop complexe pour un rendu réaliste (`buildPack` supprimé). Le bivouac garde feu, bûches, gamelle et montre. Détails : `docs/admin-boucle.md`.

Montre du bivouac (`buildWatchGps`) : poussoirs posés sur le cercle du boîtier, collés au flanc (29/10/2026). Détails : `docs/admin-boucle.md`.

Bracelet de la montre du bivouac : brins extrudés à bouts finis (bout arrondi + trous + passant, boucle à ardillon, barrettes et cornes), 29/10/2026. Détails : `docs/admin-boucle.md`.

Proportions de la montre du bivouac (boîtier 0,22, bracelet 0,50, brins inégaux 1,9 / 1,2 diamètre, montre tournée à gauche), 29/10/2026. Détails : `docs/admin-boucle.md`.

Montre du bivouac dégagée des pierres du foyer (rotation −1,15, position −0,3 / 1,6, brin long 1,65 diamètre), 29/10/2026. Détails : `docs/admin-boucle.md`.

Fonds en courbes de niveau : toujours des isovaleurs d'un champ d'altitude (`contourPaths` dans `utils/trail.ts`, `isoLines` dans `assets/loop/loop.js`), jamais des ellipses déformées une à une : elles se croisent (29/10/2026). Détails : `docs/admin-boucle.md`.

Jour / Nuit partagé accueil ↔ pages (03/11/2026) : une seule clé `localStorage['color-mode']` (@nuxtjs/color-mode). La boucle la lit/écrit (`theme` dans `loop.js`, événement `cordee-theme` relayé par `LoopHome.vue` vers `useColorMode().preference`) ; plus de clé `asc-theme`. Détails : `docs/audit-coherence.md`.

Vue statique de l'accueil (`body.static`, 05/11/2026) : page éditoriale dans le flux, 3D en bandeaux décoratifs, texte jamais sur un canvas 3D, pied de page non fixe, focus déplacé par `staticGo()`. Une nouvelle scène doit y être mise en page. Détails : `docs/preferences-visiteur.md`.

Fond minéral du hero et de « S'équiper » (15/11/2026) : calque `#hphoto` (`.hphoto`) sous la montre à la place du sol 3D (sol, rochers et ombres retirés de `loop.js`) ; images `public/loop/hero-canyon-*.webp` générées par `scripts/hero-canyon.py` (dalles fracturées, strates, veines ; pas de licence tierce) ; jetons `--hero-photo*`, `--hero-scrim`, `--hero-a1/a2`, `--hero-eyebrow` dans les deux palettes ; `phK` dans `update()` de `loop.js` (visible jusqu'à « S'équiper », fondu p .18–.27) ; voile à gauche pour l'accroche, à droite pour « S'équiper » (`--ph-l` / `--ph-r`) ; masqué en vue statique. Contrastes mesurés, Lighthouse non mesuré. Détails : `docs/ecran-accueil-corde.md`.

Voiles du fond photo (18/11/2026) : `.hphoto::before` (droite, « S'équiper ») et `::after` (gauche, accueil) sont à `z-index: 2`, au-dessus du canvas du relief `.hrelief` ; à z 1, `::before` passait sous le relief et « S'équiper » n'avait presque pas de brume. Détails : `docs/ecran-accueil-corde.md`.

Variante photo « cordée » du fond du hero (15/11/2026, `feat/hero-cordee`) : jetons `--hero-photo*` sur `public/loop/hero-cordee-*.webp` (photo Unsplash de Sylvain Mauroux, étalonnée par `scripts/hero-photo.py`, licence Unsplash) ; le fond minéral `hero-canyon-*` reste disponible. Détails : `docs/ecran-accueil-corde.md`.

Variante « gorge » du fond du hero (15/11/2026, `feat/hero-gorge`) : jetons `--hero-photo*` sur `public/loop/hero-gorge-*.webp` (deux images Gemini nettoyées, agrandies et étalonnées par `scripts/hero-gorge.py` ; image générée, provenance non retirée) ; voile jour renforcé. Détails : `docs/ecran-accueil-corde.md`.
## Audits du 13/11/2026 (dossier `context/`)

Sources : `context/audit-portfolio-awwwards-2026-11-13.md` (site en ligne, grille Awwwards) et `context/audit-inspirations-arcteryx-immersive-resn-2026-11-13.md` (Arc'teryx System 0, Immersive Garden, Resn). Mesures faites sur le site déployé, ordinateur de bureau, **une seule charge**, sans Lighthouse ni lecteur d'écran : ce sont des indications, à revérifier avant toute affirmation publique. Rien ci-dessous n'est une décision tant qu'elle n'est pas cochée dans « Décisions en attente ».

### État constaté en ligne (13/11/2026)
- **Deux domaines** : audit fait sur `adrienneyronportfolio.vercel.app`, mais canonical, `og:url`, `og:image`, JSON-LD, sitemap et `robots.txt` pointent `adrien-neyron-portfolio.vercel.app`. Un seul domaine doit rester en 200, l'autre en 301.
- **Déjà en place** : `robots.txt`, `sitemap.xml`, JSON-LD (`WebSite` + `Person`), page 404 « Sentier introuvable », pages `/mentions-legales` et `/accessibilite`, `lang="fr"`, un seul `h1`, repères (`main`, `nav`, `header`, `footer`), 8 canvas `aria-hidden`, 5 `dialog`, lien d'évitement, honeypot sur le formulaire. Ces points de l'audit du 03/11 sont donc **résolus** (vérifier le code avant de les citer comme tels).
- **Mesures (accueil, bureau)** : ≈ 0,55 Mo et 35 requêtes avant interaction, DOMContentLoaded ≈ 1,1 s, LCP ≈ 2,4 s, CLS ≈ 0,005. Poids après la visite guidée complète : **non mesuré**. Lighthouse : **non mesuré à ce jour**.
- **Écarts ouverts (P0)** :
  1. Hero mobile (émulation 375 × 812) : titre puis grand vide, ni montre ni bouton « Visite guidée » dans la première vue — à confirmer sur un vrai téléphone.
  2. 7 cibles interactives sur 47 font moins de 44 px en mobile (la règle du projet est ≥ 44 px).
  3. `/outils` répond 404 alors que le menu affiche « Outils » ; une entrée du sitemap commence par `/out…` : vérifier que toutes les URL du sitemap répondent 200.
  4. Durées incohérentes : « 12 ans » (description de l'accueil), « 11 ans » (`/about`, héros et valeurs), « 10 ans » (chronologie 2010–2021), et « 5 ans de code » face à « 2023–aujourd'hui » dans la chronologie. La règle de ce fichier (section « Coherence loop ↔ pages ») dit 12 ans de formation/management + 5 ans de dev : aligner le site **ou** corriger la règle.
  5. Chiffres affichés sans source datée : 30 → 52 % de conformité RGAA, 100+ sites corrigés, −50 % de temps de traitement, 500+ personnes formées, management jusqu'à 25 personnes. Sourcer ou retirer ; droit de citer DGFiP, Amiltone / BeTeam, Euromaster, Tyredating à confirmer par écrit.
- **Écarts ouverts (P1)** : `/about` (Le Randonneur) et Carnet absents du menu principal ; lien « Admin » dans la navigation publique ; en-têtes de sécurité absents ou non vérifiés (`Content-Security-Policy`, `X-Content-Type-Options`, `Referrer-Policy`, `Permissions-Policy`) ; `twitter:card` en `summary` et `og:image` = `profile.png` (prévoir 1200 × 630 par page et par projet) ; honeypot sans `aria-hidden` sur son conteneur ; intitulés « Full-Stack » encore visibles alors que le positionnement est front-end Vue 3 / accessibilité ; fiches projet encore écrites pour des développeurs (gabarit problème → action → résultat → « pour votre projet »).

### Règles issues de l'audit des inspirations
- **Ne jamais** bloquer le zoom (`maximum-scale=1`, `user-scalable=0/no`) : Immersive Garden et Resn le font, pas ce site.
- **Contenu 100 % HTML**, jamais dans le canvas (Resn : 63 caractères de texte, aucun repère, aucun bouton dans le DOM).
- Une interaction « maintenir pour agir » (type « dénouer la corde ») a toujours un équivalent clavier et un bouton natif.
- Toute animation ou vidéo de plus de 5 s a une pause visible (le bouton Pause existe déjà).
- Aucune bannière de consentement envahissante : le site n'a aucun suivi, le garder ainsi.
- Ne reproduire ni assets, ni textes, ni modèles 3D, ni maquettes des trois références : s'inspirer des principes (rythme, hiérarchie, interaction).
- **Budget de performance proposé** (non validé) : ≤ 0,8 Mo avant interaction, ≤ 6 Mo après la visite guidée complète, modèle 3D le plus lourd ≤ 2 Mo, LCP mobile ≤ 2,5 s, CLS ≤ 0,05, INP ≤ 200 ms. Point de départ mesuré : ≈ 0,55 Mo et CLS ≈ 0,005 avant interaction.
- **Tension à trancher** : l'audit recommande la compression Draco / KTX2 (pratique d'Immersive Garden), mais la section « Trail shoe on the home loop » interdit Draco / meshopt / quantization du GLB parce que r128 + `fitModel` lisent les attributs bruts. Compresser demande d'abord de passer le chargeur 3D à un décodeur compatible ; ne rien changer tant que ce n'est pas décidé.
- **Pistes retenues pour décision** : numéroter les étapes I–V avec une progression textuelle « Étape n/5 » (l'altimètre 2 480 → 35 m comme repère) et une phrase d'étape dans le HTML ; page ou dialogue « Coulisses » (décisions techniques : 3D après le contenu, repli sans JavaScript, jetons de couleur, tests axe) ; « Dénouer la corde » comme geste signature ; chargement des assets 3D par étape ; 4 à 5 projets phares complets plutôt qu'une longue liste.

### Décisions en attente (Adri)
1. Domaine de production unique (et 301 de l'autre).
2. ~~Durées~~ : **tranché le 18/11/2026 : 11 ans de formation/management + 5 ans de code** (règle mise à jour dans « Coherence loop ↔ pages »). Reste à vérifier : « 10 ans dans les secteurs du sport, du tourisme et du social » (chronologie de `/about`) et le début du développement (2021 ou 2023).
3. Sources et droit de citer pour les chiffres et les noms de clients.
4. Hero mobile : reproductible sur un vrai téléphone ?
5. Cible de `/outils` (redirection vers `/outils/allure-denivele` ?) et nettoyage du sitemap.
6. Budget de performance : engagement public ou simple objectif interne ?
7. Compression Draco / KTX2 : oui ou non, et avec quel chargeur (voir la tension ci-dessus).
8. Numérotation I–V, page « Coulisses », nombre de projets phares sur l'accueil.

### Avant toute mise en ligne
Lighthouse mobile + bureau sur `/`, `/projects`, une fiche, `/about`, `/contact` (consigner les scores dans `docs/`) ; axe sur toutes les scènes et les deux thèmes ; parcours clavier complet de la visite guidée ; VoiceOver iOS et NVDA ; test sur iPhone Safari et un Android milieu de gamme ; toutes les URL du sitemap en 200.
