# 04 · Plan et réalisation

> Historique, état d'avancement et suite. Sources : `etape-4-boucle.md`, `ascension-boucle.md`, `audit-coherence.md`, `CLAUDE.md`, et le cadrage de la refonte du 19/11/2026 (projet claude.ai). Les dates viennent de ces documents.

## Historique résumé

| Période | Ce qui s'est passé |
|---|---|
| 01/10/2026 | Intégration de la boucle 3D dans le dépôt Nuxt (prototype → `assets/loop/`, `LoopHome.vue`, Three.js r128 en alias), testée sur une copie du dépôt |
| 11–15/10/2026 | Mode jour (contrastes, fond, cadran clair), revue d'accessibilité, bouton de visite guidée, fond photographique du hero |
| 19/10/2026 | Audit de cohérence boucle ↔ pages ; décisions : charte de la boucle comme référence, ordre de navigation de la boucle, `/camp-de-base` en 301 |
| 26–30/10/2026 | Ménage de composants et couleurs brutes, trace en étapes éditables, Resend pour le contact, refonte de la fiche projet, audit UX Projets et Contact |
| 02–06/11/2026 | Menu unique, vue statique éditoriale, SEO de base, retrait de l'écran d'accroche et de l'intro (06/11) |
| 13/11/2026 | Audits externes (site en ligne, inspirations) rangés dans `context/` |
| 14–17/11/2026 | Hero phase 3, cadran épuré, azimut en direct, infobulle HUD, bouton fantôme, premières mesures Lighthouse |
| 18–19/11/2026 | WAYFINDER, « S'équiper » connecté, carte des étapes retravaillée, transition pluie → flaque (goutte en 3D), durée d'expérience tranchée (11 + 5), nouveau découpage en cinq étapes |
| 20/11/2026 | « L'atelier en deux temps » (domaines d'intervention puis instruments) ; lot L0 de la refonte (lint, CI, labels admin) |

## Plan de cohérence (`audit-coherence.md`)

| Étape | Objet | Statut |
|---|---|---|
| 1 | Correctifs immédiats (CV, durées, fil d'Ariane, pied de page, 301) | fait |
| 2 | Préférences partagées (thème, son) | thème partagé fait le 03/11 ; son : voir la doc |
| 3 | Navigation unique | fait (02/11), redécoupée le 19/11 |
| 4 | Charte unique | à faire (lot L3) |
| 5 | Pied de page commun, mentions légales, accessibilité | partiellement fait, à revérifier |
| 6 | Contenus (qualités, parcours, formulaire, chiffres) | formulaire fait ; reste les sources et la source unique des textes |

## Refonte : plan en lots (cadrage du 19/11/2026)

La refonte vise un rendu de très haut niveau, rapide, accessible, crédible, sur l'identité montagne / carte topographique / GPS. Elle s'appuie sur l'existant : une grande partie (sections, WAYFINDER, vue statique, SEO de base, tests axe) est déjà là ; le travail est surtout éditorial et de direction artistique. Rythme retenu : **un lot = un aperçu des changements, puis un commit après accord**.

| Lot | Objet | Statut |
|---|---|---|
| L0 | Sécuriser la base : lint dans la CI, dépendances, doc corrigée, labels admin | **fait**, branche `refonte/l0-base` |
| L1 | Mesurer : Lighthouse en production, appareils réels, clavier, lecteur d'écran | **partiellement fait** (22/11 : build local, Lighthouse, e2e + axe ; reste la production, les appareils réels, le clavier et les lecteurs d'écran) ; L1b fait le 22/11 : pied de page, contraste de `/contact`, titres du carnet, API publiques tolérantes) |
| L2 | Vérité du contenu : sources et droit de citer les chiffres et les clients | à faire (décisions d'Adri) |
| L3 | Charte unique et jetons ; palette Deep Forest / Warm Paper / Signal Orange / Stone Grey avec orange foncé en clair | pages Nuxt faites (22/11) ; boucle d'accueil (L3b) à faire |
| L4 | Sections et URLs | fait (22/11) : URLs conservées (décision D4), titres de page et surtitres alignés sur les 5 sections + carnet |
| L5 | Réalisations et offre de service | offre de l'atelier faite (3 offres, contact seul, sans tarif) ; gabarit des fiches fait (contexte → problème → action → résultat → besoin proche) ; rédaction des fiches projet par projet à faire |
| L6 | FIELD MODE | « Mode terrain » fait (25/11) : un réglage partagé accueil / pages ; aide clavier et renfort dans la boucle d'accueil à faire |
| L7 | Performance de l'accueil | à faire |
| L8 | Parcours et photos | chronologie unique et section « Ma méthode » faites (25/11) ; photos : aucune fournie pour l'instant (D5), emplacements prêts depuis /admin |
| L9 | Sécurité et finitions (en-têtes HTTP, partage) | fait (25/11) : en-têtes + CSP testés sur 12 pages, image de partage, JSON-LD, déclaration d'accessibilité ; reste Vercel (`SITE_URL`, 301) et contrôle en production — `docs/securite.md` |
| L10 | Éditorial et lancement | à faire |

## État d'avancement et priorités

Détail des constats et priorités P0 / P1 : `01-audit-existant.md`. En résumé, avant toute mise en ligne :

- **P0** : domaine unique, hero mobile, cibles ≥ 44 px, `/outils` en 404, chiffres sourcés, Lighthouse mobile ≥ 90.
- **P1** : en-têtes de sécurité, images de partage, positionnement front-end dans les intitulés, dette d'accessibilité de l'admin.
- **P2** : décisions de fond (compression du modèle 3D, découpage de `loop.js`, page « Coulisses »).

## Règle de fin d'étape

Chaque étape liste ce qui a été **vérifié** (contrastes, clavier, Lighthouse) et ce qui **n'a pas pu l'être** ; la documentation concernée et `CLAUDE.md` sont mises à jour dans le même commit.
