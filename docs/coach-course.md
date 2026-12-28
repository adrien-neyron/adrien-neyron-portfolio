# Coach de course adaptatif — `/outils/coach-course`

Démonstrateur d'agent IA. Principe : **les règles décident, l'IA explique**.

| Fichier | Rôle |
|---|---|
| `utils/coach.ts` | Règles : arrêts de sécurité, semaine, adaptation. Testé (`tests/unit/coach.test.ts`) |
| `pages/outils/coach-course.vue` | Formulaire, semaine, profil décoratif, mot du coach |
| `server/api/coach/mot.post.ts` | Appel à Claude, plan recalculé côté serveur, aucun texte libre |

## Activer le mot du coach IA
Variable `ANTHROPIC_API_KEY` (serveur uniquement). Sans elle, la page fonctionne avec les règles seules.
Régler un plafond de dépense dans la console Anthropic : la limite du serveur (5 par IP / 10 min, 100 par jour et par instance) n'est qu'au mieux.

## Choix de sécurité
Douleur, mineur ou signal d'urgence : arrêt, aucune IA appelée. L'échelle de douleur de la skill n'est pas reprise ici.

## À faire avant publication
- [ ] Valider les seuils de faisabilité (`MINIMUMS`) et les semaines types.
- [x] Mentions légales : transmission des choix d'entraînement à Anthropic sur demande du visiteur (texte à valider par Adri).
- [x] Lien depuis la page Outils, plan du site et sitemap.
- [ ] Vérifier que l'offre d'hébergement autorise un site qui promeut une activité professionnelle.
- [ ] Test au lecteur d'écran (VoiceOver ou NVDA).
