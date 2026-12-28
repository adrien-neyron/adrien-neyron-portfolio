#!/usr/bin/env bash
# Après chaque modification d'un fichier .ts/.vue/.js : lint du fichier. Une erreur est renvoyée à l'agent.
entree=$(cat)
fichier=$(echo "$entree" | grep -o '"file_path"[[:space:]]*:[[:space:]]*"[^"]*"' | head -1 | sed 's/.*:[[:space:]]*"\(.*\)"/\1/')
case "$fichier" in *.ts|*.vue|*.js) ;; *) exit 0 ;; esac
cd "${CLAUDE_PROJECT_DIR:-.}" || exit 0
sortie=$(npx eslint --quiet "$fichier" 2>&1) || { printf '%s\n' "$sortie" | tail -30 >&2; exit 2; }
exit 0
