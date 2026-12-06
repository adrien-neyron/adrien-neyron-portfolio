/**
 * Textes par défaut de l'accueil modifiables dans /admin › Profil, copie de ceux de assets/loop/loop.html.
 * Le formulaire les affiche quand le champ est vide : on modifie le texte en ligne au lieu de partir d'une case vide.
 * tests/unit/loopTexts.test.ts échoue si les deux divergent.
 */
export const LOOP_TEXT_DEFAULTS = {
  loopEyebrow: "Adrien Neyron · Front-end Vue 3 & TypeScript · RGAA / WCAG",
  loopTitle: "Garder le cap. Construire juste.",
  loopLede: "Je conçois des produits web accessibles et faciles à faire évoluer. De la première ligne de code jusqu’en production.",
  loopToolsEyebrow: "L'ATELIER · PRESTATIONS",
  loopToolsTitle: "Des outils construits pour le terrain",
  loopMapEyebrow: "Les réalisations",
  loopMapTitle: "Le sentier, étape par étape",
  loopToolsLede: "Je conçois des interfaces accessibles et des applications métier fiables. De l'architecture front-end à l'intégration des services, je transforme les besoins du terrain en outils simples à utiliser et à faire évoluer.",
};

/** Anciens textes par défaut de la carte des étapes (avant le 05/12/2026), pré-remplis puis enregistrés tels quels dans /admin › Profil :
 *  ils ne comptent plus comme une saisie, le nouveau texte par défaut s'affiche à leur place. Un texte retapé par Adri, lui, l'emporte toujours. */
export const LEGACY_MAP_TEXTS = ["Les réalisations · Projets et études de cas", "Un parcours, des projets"];
export const unlegacy = (v: string, legacy: string[]): string => (legacy.includes(v.trim()) ? "" : v);
