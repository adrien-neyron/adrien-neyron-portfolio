# Vérité du contenu (lot L2)

Décisions d'Adri du 22/11/2026 et état de chaque affirmation affichée sur le site.

## Décisions
| Sujet | Décision | Appliqué |
|---|---|---|
| Durées | 11 ans de formation/management (2010–2021) + 5 ans de code ; début du code en octobre 2021 (freelance) | Oui : `pages/about.vue` (« 10 ans » → 11, chronologie datée oct. 2021 / déc. 2023) |
| Domaine | Garder `adrienneyronportfolio.vercel.app` | Valeur par défaut de `SITE_URL` changée (nuxt.config, sitemap, robots, resume, admin). **À faire côté Vercel** : variable `SITE_URL` = ce domaine, et redirection 301 de `adrien-neyron-portfolio.vercel.app` (Settings → Domains) |
| Chiffres | Tous conservés avec périmètre et période ; « 7 langues » supprimé | Oui (22/11) : `data/stages.ts`, `data/projects.ts`, `assets/loop/loop.html`. Périmètres tirés du code existant ; « −80 % » marqué estimation. Restent à valider par vous : mode de mesure du 30 → 52 % et du −50 % |
| Noms de clients | Droit de tout citer (déclaré par Adri le 22/11/2026, sans écrit joint) | Rien à anonymiser ; conserver une trace écrite de l'accord |

## Chiffres à qualifier (source : « donnés par Adri », non sourcés)
| Chiffre | Où | Ce qu'il faut pour le garder |
|---|---|---|
| 30 → 52 % de conformité RGAA | `data/stages.ts` (Tyredating) | Périmètre (quel site/outil), dates des deux mesures, outil ou grille |
| 100+ sites corrigés | `data/stages.ts` | Ce que « corrigés » recouvre (sites générés par la plateforme ?) |
| −50 % de temps de traitement | `data/stages.ts`, `data/projects.ts`, `assets/loop/loop.html` | Processus ciblé, mesure avant/après |
| 500+ personnes formées | `data/stages.ts` | Estimation ou comptage ; période |
| Management jusqu'à 25 personnes | `data/stages.ts` | Poste et période |
| −80 % de temps de candidature | projet Job Search Automator | Mesure personnelle ? dire « estimé » |
| 7 langues de libellés | `data/projects.ts`, `assets/loop/loop.html` | Vérifiable dans le code Click2SellSite (à confirmer par vous) |
| « Réduit de 70 %/80 % » (outils IA) | `data/ai-tools.ts` | **Supprimés le 22/11** (aucune mesure) : formulations sans chiffre |

Formulation proposée pour ceux conservés : « environ », périmètre et année (ex. « −50 % de temps de traitement, mesuré sur X, 2024 »).

## Noms cités (droit de citer à confirmer)
DGFiP (via BeTeam), Tyredating / YepGarage / Click2SellSite, UCPA et Decathlon (captures de leurs sites dans `public/recentprojects/` et `data/stages.ts`). Version anonymisée prévue : « administration publique », « éditeur SaaS du pneumatique », « organisme de formation sportive », « enseigne de sport ».

## Reste à vérifier dans /admin
Les textes saisis en base (Mongo) priment sur ces valeurs par défaut : contrôler `/admin` › Profil, Étapes, Projets pour les mêmes durées et chiffres.
