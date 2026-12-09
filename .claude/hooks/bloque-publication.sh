#!/usr/bin/env bash
# Garantie : aucune publication sans l'accord d'Adri (docs/workflow.md).
# Limite connue : bloque aussi une commande qui ne fait que citer ces mots.
entree=$(cat)
if echo "$entree" | grep -Eq 'git push|gh pr (create|merge)|vercel (deploy|--prod)|npm publish'; then
  echo "Bloqué : pousser, publier ou déployer demande l'accord explicite d'Adri. Préparez la demande au lieu de l'exécuter." >&2
  exit 2
fi
exit 0
