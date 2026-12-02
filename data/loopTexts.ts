/**
 * Textes par défaut de l'accueil modifiables dans /admin › Profil, copie de ceux de assets/loop/loop.html.
 * Le formulaire les affiche quand le champ est vide : on modifie le texte en ligne au lieu de partir d'une case vide.
 * tests/unit/loopTexts.test.ts échoue si les deux divergent.
 */
export const LOOP_TEXT_DEFAULTS = {
  loopEyebrow: "Adrien Neyron · Développement web",
  loopTitle: "Trouver le cap. Concevoir le chemin.",
  loopLede: "Je conçois des interfaces web accessibles et des applications métier fiables, de la conception à la mise en production.",
  loopToolsEyebrow: "L'ATELIER · PRESTATIONS",
  loopToolsTitle: "Des outils construits pour le terrain",
  loopMapEyebrow: "Les réalisations · Projets et études de cas",
  loopMapTitle: "Un parcours, des projets",
  loopToolsLede: "Architecte de données et de l'interface, je donne vie à des applications web Vue et TypeScript accessibles, propulsées par des classes Java robustes et administrables en temps réel.",
};
