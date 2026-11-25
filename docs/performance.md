# Performance : mesurer avec Lighthouse

Objectif du projet : **performance ≥ 90** (mobile) et **accessibilité 100** sur les pages publiques (`CLAUDE.md`). Jusqu'ici il n'y avait aucune mesure consignée ; cette page donne la méthode et sert de journal.

## Méthode (à refaire après chaque changement important)

Toujours mesurer le **build de production**, jamais `nuxt dev` (non optimisé).

```
npm run build
npm run preview            # http://localhost:3000
# dans un autre terminal, une page à la fois :
npx lighthouse http://localhost:3000/            --preset=perf --form-factor=mobile --output=json --output-path=./lh-home.json --quiet --chrome-flags="--headless"
npx lighthouse http://localhost:3000/projects    --form-factor=mobile --only-categories=performance,accessibility,best-practices,seo --output=html --output-path=./lh-projects.html --quiet --chrome-flags="--headless"
```

Pages à mesurer : `/`, `/about`, `/projects`, `/projects/click2sellsite`, `/carnet`, `/contact`, `/outils/allure-denivele`. Mobile (émulation par défaut de Lighthouse : réseau « Slow 4G », CPU ralenti ×4), **3 passes, on garde la médiane**.

Mesurer aussi la production : <https://adrien-neyron-portfolio.vercel.app/> via PageSpeed Insights, qui donne en plus les données réelles de visiteurs (CrUX) quand le trafic le permet.

## Points d'attention connus

- **Accueil (boucle 3D)** : Three.js (≈ 600 Ko) est chargé en différé au premier geste (`LoopHome.vue`) et le JS d'entrée est retardé après `load` (`server/plugins/home-low-priority-js.ts`). Le LCP est donc le texte du premier écran, pas le canvas.
- **Images** : fonds et visuels en WebP (`bivouac*.webp`, `sculpture.webp`, couvertures de projets).
- **Audio** : `preload="none"` sur le lecteur d'ambiance ; le MP3 de feu est compressé (≈ 7 Mo, mono 48 kbit/s), chargé seulement à la lecture.
- **Polices** : locales (`public/fonts`), préchargées.
- **Base de données** : `/api/loop-content` est mis en cache CDN 60 s ; si la base est en pause, l'accueil garde ses textes par défaut.

## Journal des mesures

| Date | Page | Perf | A11y | Bonnes pratiques | SEO | LCP | CLS | TBT | Remarque |
|---|---|---|---|---|---|---|---|---|---|
| 14/11/2026 | `/` mobile | 37 (33–38) | 95 | 100 | 100 | 6,6 s | 0,001 | 4,8 s | Référence avant phase 3 (hero), branche `dev` `fcdb4ed`. Build local, sans compression gzip/brotli (Vercel compresse : ≈ 980 Ko de moins) ; Chrome headless sans GPU : la 3D gonfle le TBT. A11y 95 = `target-size` (zones du cadran `.hot`). |
| 14/11/2026 | `/` bureau | 67 (61–81) | 100 | 100 | 100 | 1,3 s | 0,000 | 0,85 s | Même build. Élément LCP = `h1` dans les deux cas. |
| 14/11/2026 | `/` mobile | 44 (41–45) | 95 | 100 | 100 | 6,7 s | 0,001 | 1,3 s | Après phase 3 (hero : titre, actions, courbes en 3 profondeurs, waypoint). Mêmes conditions. Poids +13 Ko. LCP inchangé (élément : `.lede`). La baisse du TBT tient surtout à la variabilité de la 3D sans GPU, pas à la phase 3. A11y 95 : toujours `target-size` (`.hot`). |
| 14/11/2026 | `/` bureau | 70 (68–81) | 100 | 100 | 100 | 1,4 s | 0,000 | 0,63 s | Après phase 3. Élément LCP : une ligne du titre (`span.ln`). |
| 22/11/2026 | `/` mobile | 75 (74–76) | 100 | 100 | 100 | 2,3 s | 0,000 | 0,74 s | Build de production avec le contenu du lot L0 (branche `refonte/l0-base`). **Conditions différentes de celles du 14/11** (autre machine, Lighthouse 13.6.0, Chrome headless sans GPU) : la comparaison avec 44 n'est pas fiable. A11y 100 (le `target-size` du cadran n'apparaît plus). |
| 22/11/2026 | `/` bureau | 93 (93–93) | 100 | 100 | 100 | 1,6 s | 0,000 | 0,10 s | Mêmes conditions. |
| 22/11/2026 | `/projects` mobile | 80 | 96 | 96 | 100 | 1,7 s | 0,004 | 0,74 s | 1 passe. |
| 22/11/2026 | `/projects/click2sellsite-accessibilite` mobile | 57 | 96 | 100 | 100 | 8,5 s | 0,023 | 0,74 s | 1 passe. LCP non fiable : les images Unsplash sont injoignables depuis l'environnement de mesure. |
| 22/11/2026 | `/about` mobile | 95 | 96 | 96 | 100 | 1,3 s | 0,000 | 0,24 s | 1 passe. |
| 22/11/2026 | `/carnet` mobile | 65 | 93 | 96 | 100 | 7,8 s | 0,000 | 0,41 s | 1 passe. LCP à remesurer avec la vraie base. |
| 22/11/2026 | `/contact` mobile | 92 | 91 | 96 | 100 | 1,2 s | 0,000 | 0,33 s | 1 passe. |
| 22/11/2026 | `/ai-tools` mobile | 90 | 96 | 96 | 100 | 1,2 s | 0,000 | 0,40 s | 1 passe. |
| 22/11/2026 | `/outils/allure-denivele` mobile | 94 | 96 | 100 | 100 | 1,1 s | 0,001 | 0,30 s | 1 passe. |
| 22/11/2026 (après L1b) | `/` mobile | 75 (71–78) | 100 | 100 | 100 | 2,4 s | 0,000 | 0,71 s | Après correction du pied de page, de `/contact`, du carnet et des API vides. Mêmes conditions que la mesure du matin ; la performance ne bouge pas au-delà du bruit. |
| 22/11/2026 (après L1b) | `/` bureau | 90 | 100 | 100 | 100 | 1,6 s | 0,000 | 0,15 s | 1 passe. |
| 22/11/2026 (après L1b) | `/projects` mobile | 79 | **100** | 96 | 100 | 1,7 s | 0,004 | 0,85 s | La seule erreur de console restante vient d'une image Unsplash injoignable depuis l'environnement de mesure. |
| 22/11/2026 (après L1b) | fiche, `/about`, `/carnet`, `/contact`, `/ai-tools`, `/outils/allure-denivele` mobile | 57 / 82 / 62 / 93 / 97 / 94 | **100 partout** | 100 | 100 | LCP fiche 8,7 s et carnet 8,2 s (non fiables, images Unsplash bloquées) | | | Performance de `/about` : 82 contre 95 le matin, écart de bruit sur 1 passe (TBT 0,72 s contre 0,24 s), à surveiller. |

**Conditions du 22/11/2026** : serveur de production local lancé **sans base de données** (comme les tests e2e), donc les pages tombent sur leurs données de repli et `GET /api/profile` / `GET /api/carnet` répondent 500 (erreurs en console, `best-practices` 96 sur ces pages) ; pas de compression gzip / brotli (Vercel compresse) ; images Unsplash injoignables. Ces chiffres sont une base de travail, pas un score de production. Résumé complet : `docs/lighthouse/2026-11-22-mesures-production-locale.json`.

**Constats des mesures du 22/11/2026 — corrigés dans L1b (même jour), sauf le budget de poids** :
- `target-size` : les liens du pied de page (`components/AppFooter.vue`) et les liens de profils de `/contact` ont maintenant une hauteur minimale de 44 px (`min-h-11`).
- `color-contrast` sur `/contact` : l'opacité sur le texte (`/60`) est remplacée par le jeton `--color-muted` dans `pages/contact.vue`.
- `heading-order` sur `/carnet` : les titres de cartes passent de `h3` à `h2` (`pages/carnet/index.vue`).
- Sans base, l'API renvoyait 500 (bruit en console, `best-practices` 96, y compris si la base de production est en pause). Les cinq routes publiques (`/api/profile`, `/api/carnet`, `/api/ai-tools`, `/api/stages`, `/api/projects`) répondent désormais 200 avec une valeur vide (profil : 204) et `Cache-Control: no-store`, l'erreur reste écrite dans les journaux du serveur (`server/utils/publicRead.ts`, testé).
- Budget de performance : l'accueil transfère ≈ 2 Mo en mobile dans cette mesure, loin de l'objectif proposé (≤ 0,8 Mo avant interaction, non validé) ; la mesure n'est pas compressée, donc à relire avec la production.

Détail (médiane de 3 passages, Lighthouse 12.6.1) : `docs/lighthouse/2026-11-14-accueil-avant-phase3.json` et `…-apres-phase3.json`. INP n'est pas mesurable en laboratoire : Lighthouse donne le TBT à la place ; l'INP réel viendra de PageSpeed Insights (CrUX) quand le trafic le permettra.

### L7 — démarrage de l'accueil (25/11/2026)
Constats (profil CPU, mobile émulé ×4, build non minifié) : le HTML de l'accueil embarquait **deux fois** `loop.css` (≈ 150 Ko de plus : Nuxt réinjecte tout CSS importé depuis un `.vue`, même en `?inline` ; l'import passe par `assets/loop/loopCss.ts`, qui évite ce doublon), et la tâche de démarrage de `loop.js` calculait le relief de la carte (`buildTerrain`) et la texture du verre du cadran (`makeTopoTex`) avant le premier affichage.
Corrections : relief calculé à la première utilisation (`terrainAt`, `topoInfo`, maillage de la carte) ; texture du relief du cadran construite au repos après `finishLoad` (`topoEnsure`, `requestIdleCallback`) ou dès que le relief devient visible ; `ghostGuard` limitée à 4 passes par seconde.
Mesure (conteneur Linux, serveur local sans compression, Lighthouse mobile, 3 passes avant / 3 après, bruit élevé, **à refaire sur la production**) : performance 71 / 75 / 78 → 88 / 91 / 89 ; TBT 1 025 / 714 / 599 ms → 350 / 280 / 340 ms ; LCP ≈ 2,35 s → ≈ 1,72 s ; CLS 0. Le « avant » vient de la série du 22/11 (build sans la correction du CSS en double), le contexte n'est donc pas strictement identique.
Reste : le calcul du relief (≈ 110 ms réels) s'exécute encore d'un bloc au repos ; le découper en tranches si le TBT de la production le justifie. Poids du GLB (872 Ko, chargé à l'étape 4) inchangé, Draco toujours exclu (voir CLAUDE.md).

Règle : toute régression de plus de 5 points de performance sur une page entre deux mesures est analysée avant publication (rapport HTML, onglet « Opportunités »).
