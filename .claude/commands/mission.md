---
description: Lance une mission de développement : cadrer, planifier, coder, tester, préparer le déploiement
argument-hint: <ce qu'il faut faire>
---
Mission : $ARGUMENTS

Suis le cycle de la skill `coach-course-dev` quand la mission touche au coach, sinon le même cycle sans ses règles métier.

1. **Cadrer** : reformule en 5 lignes (besoin, public, hors périmètre). Une question au plus, seulement si la réponse change la décision.
2. **Planifier** : fichiers touchés, tests à ajouter, risques. Crée une branche courte. Attends mon accord si la mission touche à la sécurité, aux données, aux mentions légales ou à un seuil d'entraînement.
3. **Coder** : un changement à la fois, dans les fichiers nécessaires.
4. **Tester** : `npm test`, `npm run lint`, `npm run build`, puis demande un verdict au sous-agent `relecteur` et, si l'interface change, à `audit-a11y`.
5. **Préparer** (jamais exécuter) : liste de contrôle de la skill `deploiement` et demande d'accord.

Termine par : ce qui change, ce qui est vérifié, ce qui ne l'est pas, la décision attendue.
