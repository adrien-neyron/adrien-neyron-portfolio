# Workflow de développement

## Rôle des dossiers
- `Dev/<projet>` : le code, avec git et GitHub. C'est ici que Claude travaille, jamais sur une copie cloud (sauf lecture).
- `Claude/` : agents, skills et contexte. Pas de code.

## Branches
`main` = en ligne. `dev` = intégration. Une branche courte par changement (`feat/…`, `fix/…`, `chore/…`), fusionnée dans `dev` après les tests, puis pull request `dev` → `main` pour publier.

## Les briques (`.claude/`)
| Brique | Fichier | Rôle |
|---|---|---|
| Commande | `commands/mission.md`, `bilan-mensuel.md` | Lancer un workflow |
| Sous-agent | `agents/relecteur.md`, `audit-a11y.md` | Verdict avec contexte isolé |
| Skill | `skills/*/SKILL.md` | Savoir : coach, accessibilité, charte, déploiement |
| Hook | `hooks/*.sh` + `settings.json` | Garanties : lint après modification, tests avant de conclure, blocage de push/déploiement |
| Mémoire | `CLAUDE.md` | Règles toujours actives |

Règle : une règle qui ne doit jamais être oubliée devient un hook, pas une phrase dans une skill.

## Sources de vérité
- Savoir du coach : `Claude/skills/coach-course/references/` (source, date, niveau de preuve) → règles codées dans `utils/coach.ts` → tests.
- Spécification du produit : le Claude Doc « Coach IA course à pied — cahier des charges », lié ici.
- Provisoire à archiver ou supprimer : `mvp/` (démo statique remplacée), `coach-course.patch`, `dev-avec-coach.bundle`.

## À l'essai : Superpowers (2 semaines)
À tester dans Claude Code sur une vraie fonctionnalité, en couche d'ingénierie générale (brainstorming, plan, TDD, revue). Garder `coach-course-dev` pour le métier. Comparer : temps passé, retours en arrière, bugs évités. Lire le plugin avant de l'installer.

## À faire
- [ ] Valider les hooks dans Claude Code (non testés dans une vraie session).
- [ ] Remplir `references/` du coach (physiologie, santé/douleur, pratique FFA, psychologie).
- [ ] Décider du nettoyage de `agent-coach-sportif`.
