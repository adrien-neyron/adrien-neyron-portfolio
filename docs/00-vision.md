# 00 · Vision

> Point d'entrée de la documentation. Les fichiers `00` à `06` sont des **synthèses lisibles** ; le détail (et l'historique) reste dans les documents thématiques de `docs/`, cités à chaque section. En cas de doute, le code et `CLAUDE.md` font foi.
> Synthèse établie le 22/11/2026 à partir de `CLAUDE.md` et des documents de `docs/` ; rien n'a été remesuré pour l'écrire.

## Ce qu'est le site

Un portfolio qui se présente comme un **site de vente de service**, sous la marque **Cordée**. Il montre le savoir-faire d'Adrien Neyron (développeur front-end Vue 3 / TypeScript, spécialisé accessibilité RGAA / WCAG) et vise deux publics : les recruteurs et les clients (audit RGAA, remédiation de composants Vue 3, développement front-end).

Le fil conducteur est une **ascension** : la page d'accueil est une carte avec une trace GPS qui part du sommet (Grandes Platières, 2 480 m) et suit les missions jusqu'au bivouac (le contact). La carte sert de plan du site : chaque étape de la trace correspond à une page.

## Les cinq étapes (découpage du 19/11/2026)

| N° | Étape | Libellé | Page | Scène de l'accueil |
|---|---|---|---|---|
| 01 | Le cap | Identité et introduction | `/` | `/` |
| 02 | L'atelier | Expertise, services et outils | `/ai-tools` | `/#equiper` |
| 03 | Les réalisations | Projets et études de cas | `/projects` | `/#ascension` |
| 04 | Le parcours | Expérience et profil (« Le Randonneur ») | `/about` | `/#randonneur` |
| 05 | La prochaine cordée | Contact et collaboration | `/contact` | `/#bivouac` |
| — | Le carnet (hors parcours) | Blog, notes de terrain et veille | `/carnet` | — |

Source unique : `data/navigation.ts` (`NAV_STEPS`, `NAV_SECONDARY`). Détail : `docs/audit-coherence.md` (section « Découpage des étapes du 19/11/2026 »).

## Positionnement et message

- Front-end Vue 3 / TypeScript / accessibilité en premier ; le full-stack vient en second plan.
- Expérience affichée : **11 ans de formation et de management, puis 5 ans de code** (décision d'Adri du 18/11/2026, `docs/audit-coherence.md`). Jamais « 17 ans ».
- Les chiffres affichés sans source datée (taux de conformité RGAA, nombre de sites corrigés, etc.) sont à sourcer ou retirer : voir `05-contenus-et-projets.md` et `01-audit-existant.md`.

## Principes qui guident chaque évolution

Repris de `CLAUDE.md` (« Règles pour toute évolution du portfolio ») :

1. **Accessibilité** : WCAG 2.1 AA et RGAA. Contenu 100 % HTML ; la 3D reste décorative (`aria-hidden`). Un raccourci clavier a toujours un bouton équivalent. `prefers-reduced-motion` respecté.
2. **Performance** : 3D chargée après le contenu, pause hors écran, pas de JavaScript bloquant. Pas de régression Lighthouse.
3. **Cohérence** : couleurs uniquement par rôles (jetons), jamais de couleur brute ; symétrie jour / nuit ; vocabulaire de l'aventure (sentier, étape, cordée, bivouac).
4. **Méthode** : un changement = une branche courte, un commit clair, uniquement les fichiers nécessaires.
5. **Documentation** : une fonctionnalité non documentée n'est pas terminée.

## Où lire la suite

| Je veux… | Lire |
|---|---|
| savoir ce qui a été audité et ce qui reste ouvert | `01-audit-existant.md` |
| comprendre le look (couleurs, typographie, interactions) | `02-direction-artistique.md` |
| retrouver ce que contient chaque scène et chaque page | `03-maquette-et-sections.md` |
| suivre l'historique, l'état d'avancement et la suite | `04-plan-et-realisation.md` |
| savoir d'où vient chaque contenu et qui le saisit | `05-contenus-et-projets.md` |
| comprendre l'architecture, les tests, la sécurité | `06-decisions-techniques.md` |

## Table de correspondance : où est passé chaque document détaillé

| Document détaillé (reste en place) | Synthétisé dans |
|---|---|
| `ascension-boucle.md`, `etape-4-boucle.md` | 00, 03, 04, 06 |
| `ecran-accueil-corde.md`, `intro-craquelure.md` (retiré, historique) | 02, 03 |
| `admin-boucle.md` | 03, 05, 06 |
| `architecture-site.md`, `coherence-informations.md` | 03, 05, 06 |
| `audit-coherence.md`, `audit-ux-ui.md`, `audit-ux-projets-contact.md` | 01, 04 |
| `charte-graphique.md`, `typographie.md`, `wayfinder.md`, `fiche-projet.md` | 02, 03 |
| `preferences-visiteur.md` | 03, 06 |
| `contact.md`, `purge-contacts.md`, `admin-lecture-seule.md`, `seo.md` | 05, 06 |
| `tests.md`, `performance.md`, `lighthouse/` | 01, 06 |
