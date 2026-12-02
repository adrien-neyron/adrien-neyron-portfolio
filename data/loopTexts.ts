/**
 * Textes par défaut de l'accueil modifiables dans /admin › Profil, copie de ceux de assets/loop/loop.html.
 * Le formulaire les affiche quand le champ est vide : on modifie le texte en ligne au lieu de partir d'une case vide.
 * tests/unit/loopTexts.test.ts échoue si les deux divergent.
 */
export const LOOP_TEXT_DEFAULTS = {
  loopEyebrow: "Adrien Neyron · Front-end Vue 3 & TypeScript · RGAA / WCAG",
  loopTitle: "Garder le cap. Construire juste.",
  loopLede: "Spécialisé en Vue 3, TypeScript et conformité RGAA/WCAG, j’accompagne vos produits de la première ligne de code jusqu’en production — avec des bases saines et durables.",
  loopToolsEyebrow: "L'ATELIER · PRESTATIONS",
  loopToolsTitle: "Des outils construits pour le terrain",
  loopMapEyebrow: "Les réalisations · Projets et études de cas",
  loopMapTitle: "Un parcours, des projets",
  loopToolsLede: "Je conçois des interfaces accessibles et des applications métier fiables. De l'architecture front-end à l'intégration des services, je transforme les besoins du terrain en outils simples à utiliser et à faire évoluer.",
};
