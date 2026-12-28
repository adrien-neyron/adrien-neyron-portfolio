---
name: deploiement
description: Liste de contrôle avant mise en ligne du portfolio et du coach. Prépare la demande d'accord, ne déploie jamais.
---
# Préparer une mise en ligne

Ne jamais exécuter : push, publication, déploiement. Les hooks les bloquent. Prépare la demande d'accord d'Adri.

Liste de contrôle :
- tests, lint, build verts ; `npm run test:e2e` lancé ou dit non lancé ;
- `docs/coach-course.md` : cases cochées, seuils validés par Adri ;
- mentions légales à jour (hébergeur, envoi à Anthropic sur demande) ;
- variables : `ANTHROPIC_API_KEY` créée par Adri, plafond de dépense réglé chez Anthropic ;
- hébergement : conditions d'usage commercial vérifiées (l'offre gratuite de Vercel est non commerciale) ;
- plan de retour arrière ;
- ce qui part en ligne, en une phrase.
