---
name: accessibilite-rgaa
description: Règles d'accessibilité du portfolio (WCAG 2.1 AA, RGAA). À utiliser pour toute page, tout composant ou tout formulaire.
---
# Accessibilité (signature d'Adri)

Objectifs : WCAG 2.1 AA et RGAA. Texte ≥ 4,5:1, composants et focus ≥ 3:1, cibles ≥ 44 px, texte ≥ 12 px (11 px seulement pour des micro-libellés en capitales espacées), focus visible, tout au clavier, `prefers-reduced-motion` respecté, contenu 100 % HTML (la 3D reste décorative, `aria-hidden`). Un raccourci clavier a toujours un bouton équivalent.

Critères travaillés sur les formulaires : 11.1 (étiquette), 11.2, 11.5 (regroupement), 11.6 (légende), 7.5 (messages de statut), 10.7 (focus). Graphique décoratif : l'information est aussi dans le texte (1.2, 3.1).

## Pièges
- Le style global des liens de `/mentions-legales` donne 4,26:1 : ne pas ajouter de lien sans le corriger à la source.
- Un champ masqué visuellement doit rester atteignable et son focus visible (voir les boutons radio de `pages/outils/coach-course.vue`).
- Ne jamais écrire « conforme » ou « certifié » : dire quels critères ont été travaillés.
- Test : `npm run test:e2e` (axe) ; la dette de contraste est dans `tests/e2e/a11y-baseline.json` et ne doit pas augmenter.
