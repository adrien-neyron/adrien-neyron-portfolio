---
description: Bilan de maintenance mensuel du portfolio et du coach
---
Prépare un bilan d'une page, sans rien modifier :
- dépendances et alertes de sécurité (`npm audit`, versions majeures disponibles) ;
- version et tarif du modèle utilisé par `server/api/coach/mot.post.ts`, coût réel de l'API si connu ;
- conditions de l'hébergeur (usage commercial, limites) ;
- politiques Anthropic et Strava susceptibles d'affecter le coach ;
- résultats de `npm test` et, si le navigateur est disponible, de `npm run test:e2e`.
Termine par ce qui a changé et ce qu'Adri doit décider.
