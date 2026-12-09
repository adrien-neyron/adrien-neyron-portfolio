---
name: coach-course-dev
description: Règles métier du coach de course (portfolio Nuxt) : sécurité, accessibilité, autonomie. À utiliser pour tout changement de /outils/coach-course.
---
# Coach de course : règles de développement

Copie de la skill du compte (à garder synchronisée tant que les deux existent). Le cycle complet est dans la commande `/mission`.

## Principes
- Les règles décident, l'IA explique : le plan vient de `utils/coach.ts`, jamais du modèle. Le modèle rédige seulement le « mot du coach ».
- Sécurité d'abord : douleur, mineur ou signal d'urgence = arrêt, aucun appel à l'IA. Ne jamais assouplir ces arrêts.
- Aucun texte libre du visiteur vers le modèle. Aucune donnée de santé stockée. Aucune donnée Strava dans le produit public.
- Accessibilité : voir la skill `accessibilite-rgaa`. Couleurs : voir `charte-graphique`.

## Où
Règles : `utils/coach.ts`. Page : `pages/outils/coach-course.vue`. Appel IA : `server/api/coach/mot.post.ts`. Tests : `tests/unit/coach.test.ts`. Toute route d'écriture publique est ajoutée à la liste blanche de `tests/unit/apiGuards.test.ts` avec sa justification.

## Tests
Tout changement de règle ajoute ou adapte un test, y compris sur toutes les combinaisons : jamais plus de charge après un événement, une séance soutenue au plus, arrêts de sécurité toujours prioritaires. Un test rouge n'est jamais contourné.

## Autonomie
| Seul | D'abord demander | Jamais |
|---|---|---|
| Lire, coder sur branche locale, tester, documenter | Changer une règle ou un seuil, ajouter une dépendance, modifier les mentions légales | Publier, déployer, créer une clé, dépenser, assouplir un arrêt de sécurité, interpréter médicalement, stocker des données de santé |

Les semaines types et seuils sont des hypothèses validées par Adri avant publication.

## Pièges
- Une règle codée cite sa référence (`references/` côté `Claude/skills/coach-course`) : changer le savoir avant le code.
- Le mot du coach ne doit jamais contredire le plan : le plan est recalculé côté serveur.
