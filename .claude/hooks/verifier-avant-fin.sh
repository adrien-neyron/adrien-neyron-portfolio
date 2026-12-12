#!/usr/bin/env bash
# À la fin d'une réponse : si le code a changé, les tests doivent passer. Une seule relance, pas de boucle.
entree=$(cat)
echo "$entree" | grep -Eq '"stop_hook_active"[[:space:]]*:[[:space:]]*true' && exit 0
cd "${CLAUDE_PROJECT_DIR:-.}" || exit 0
git diff --quiet && git diff --cached --quiet && exit 0
sortie=$(npm test --silent 2>&1) || { printf 'Tests en échec : corrigez avant de conclure.\n%s\n' "$sortie" | tail -30 >&2; exit 2; }
exit 0
