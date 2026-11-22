# 01 · Audit de l'existant

> Synthèse des audits menés sur le site (octobre – novembre 2026). Pour chaque constat : ce qui est corrigé, ce qui reste ouvert, et le document détaillé. Ce qui n'a **pas été vérifié** est dit explicitement.

## Les audits réalisés

| Date | Audit | Document |
|---|---|---|
| 12–15/10/2026 | UX/UI mobile et revue d'accessibilité du mode jour (contrastes, focus) | `audit-ux-ui.md` |
| 19/10/2026 | Cohérence entre l'accueil (boucle 3D) et les autres pages | `audit-coherence.md` |
| 30/10/2026 | UX des pages Projets et Contact face à l'accueil | `audit-ux-projets-contact.md` |
| 28/10/2026 | Carte des informations saisies deux fois (étape / projet) | `coherence-informations.md` |
| 13/11/2026 | Site en ligne (grille Awwwards) et inspirations (Arc'teryx, Immersive Garden, Resn) | dossier `context/` (voir `CLAUDE.md`) |
| 19–20/11/2026 | Cadrage de la refonte (audit technique, UX/UI, accessibilité, performance) | projet claude.ai « Portfolio », `dev/audit-refonte-cadrage-2026-11-19.md` |

## Ce qui a été corrigé

- **Deux « sites » à unifier** (boucle vs pages) : menu unique (`data/navigation.ts`), même en-tête partout, thème jour / nuit partagé (clé `localStorage['color-mode']`), `/camp-de-base` redirigé en 301 vers `/`.
- **Contraste et focus** : pastilles, menus, champs et fiches corrigés (tableau détaillé dans `audit-ux-ui.md`). Depuis novembre 2026, la baseline axe est à 0 nœud de contraste partout (`tests/e2e/a11y-baseline.json`, `docs/tests.md`).
- **Contact** : l'envoi est réel (`POST /api/contact`, Resend), une seule route pour le Bivouac et `/contact`, retour honnête, anti-spam (`docs/contact.md`).
- **SEO de base** : `robots.txt`, `sitemap.xml`, balises par page, page d'erreur, JSON-LD (`docs/seo.md`).
- **Fiche projet** : refonte du 30/10/2026, grain retiré, appel à l'action vers le contact (`docs/fiche-projet.md`).
- **Lint** (20/11/2026, branche `refonte/l0-base`) : ESLint était configuré mais non installé ; dépendances déclarées, étape `Lint` ajoutée à la CI, formulaires de l'admin dont les `<label>` sont maintenant reliés à leurs champs.

## Ce qui reste ouvert (état connu)

Issu de l'audit du 13/11/2026 (mesures sur le site déployé, une seule charge, sans lecteur d'écran : à revérifier avant toute affirmation publique) :

| Priorité | Constat | Statut |
|---|---|---|
| P0 | Deux domaines en ligne (`adrienneyronportfolio…` et `adrien-neyron-portfolio…`) alors que canonical, sitemap et JSON-LD pointent l'un d'eux : n'en garder qu'un en 200 | décision d'Adri en attente |
| P0 | Hero mobile : grand vide, ni montre ni bouton « Visite guidée » dans la première vue (émulation 375 × 812) | à confirmer sur un vrai téléphone |
| P0 | 7 cibles interactives sur 47 sous 44 px en mobile (règle du projet : ≥ 44 px) ; Lighthouse a11y 95 sur mobile à cause de `target-size` (zones `.hot` du cadran) | ouvert |
| P0 | `/outils` répond 404 alors que le menu affiche « Outils » ; vérifier que toute URL du sitemap répond 200 | ouvert |
| P0 | Chiffres sans source datée (30 → 52 % de conformité RGAA, 100+ sites corrigés, −50 % de temps de traitement, 500+ personnes formées) et droit de citer les clients (DGFiP, Amiltone / BeTeam, Euromaster, Tyredating) | à sourcer ou retirer |
| P1 | Carnet et `/about` absents du menu principal (partiellement traité par le découpage du 19/11), lien « Admin » dans la navigation publique | à revérifier |
| P1 | En-têtes de sécurité absents ou non vérifiés (`Content-Security-Policy`, `X-Content-Type-Options`, `Referrer-Policy`, `Permissions-Policy`) ; pas de `vercel.json` | ouvert |
| P1 | `twitter:card` en `summary`, `og:image` = `profile.png` (prévoir 1200 × 630 par page) | ouvert |
| P1 | Intitulés « Full-Stack » encore visibles alors que le positionnement est front-end | ouvert |
| P1 | Dette d'accessibilité de l'admin (consultable par tous) : pas de `<title>` propre aux pages, couleurs brutes dans les encadrés d'erreur, contraste du lien actif de la barre latérale | ouvert (les labels sont corrigés) |

Autres points relevés par les audits d'octobre : textes de `/contact` et du Bivouac à fusionner dans une source unique (profil admin) ; ordre chronologique inversé entre la carte et `/projects` ; doublons de champs entre étape et projet (`05-contenus-et-projets.md`).

## Mesures de performance consignées

Une seule série, du 14/11/2026, sur **build local** (sans compression gzip / brotli que Vercel applique, Chrome sans GPU : la 3D gonfle le temps de blocage). Médiane de 3 passages, Lighthouse 12.6.1. Détail : `docs/performance.md`, `docs/lighthouse/`.

| Page | Moment | Performance | Accessibilité | LCP |
|---|---|---|---|---|
| `/` mobile | avant la phase 3 du hero | 37 | 95 | 6,6 s |
| `/` mobile | après la phase 3 | 44 | 95 | 6,7 s |
| `/` bureau | avant | 67 | 100 | 1,3 s |
| `/` bureau | après | 70 | 100 | 1,4 s |

Objectif du projet : performance ≥ 90 (mobile) et accessibilité 100. **L'objectif n'est pas atteint sur l'accueil mobile** dans ces mesures ; les autres pages n'ont pas été mesurées. Aucune mesure sur la production ni sur un appareil réel.

## Ce qui n'a pas été vérifié

Lighthouse sur les autres pages, VoiceOver / NVDA, Safari et Firefox, un vrai téléphone (Pixel 8, iPhone), parcours clavier complet de la visite guidée, poids de la page après la visite guidée complète. Liste « Avant toute mise en ligne » dans `CLAUDE.md`.
