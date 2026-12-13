/**
 * Textes par défaut de l'accueil modifiables dans /admin › Profil, copie de ceux de assets/loop/loop.html.
 * Le formulaire les affiche quand le champ est vide : on modifie le texte en ligne au lieu de partir d'une case vide.
 * tests/unit/loopTexts.test.ts échoue si les deux divergent.
 */
export const LOOP_TEXT_DEFAULTS = {
  loopEyebrow: "Adrien Neyron · Front-end Vue 3 & TypeScript · RGAA / WCAG",
  loopTitle: "Garder le cap. Construire juste.",
  loopLede: "Je conçois des produits web accessibles et faciles à faire évoluer. De la première ligne de code jusqu’en production.",
  loopToolsEyebrow: "PRESTATIONS · FRONT-END ET ACCESSIBILITÉ",
  loopToolsTitle: "Des outils construits pour le terrain",
  loopMapEyebrow: "Missions et projets",
  loopMapTitle: "Le sentier, étape par étape",
  loopToolsLede: "Je conçois des interfaces accessibles et des applications métier fiables. De l'architecture front-end à l'intégration des services, je transforme les besoins du terrain en outils simples à utiliser et à faire évoluer.",
};

/** Anciens textes par défaut de la carte des étapes (avant le 05/12/2026), pré-remplis puis enregistrés tels quels dans /admin › Profil :
 *  ils ne comptent plus comme une saisie, le nouveau texte par défaut s'affiche à leur place. Un texte retapé par Adri, lui, l'emporte toujours. */
export const LEGACY_MAP_TEXTS = ["Les réalisations · Projets et études de cas", "Un parcours, des projets"];
/** Ancien surtitre par défaut de L'atelier (avant le 13/12/2026), sans doute enregistré tel quel dans /admin : il laisse place au nouveau défaut. */
export const LEGACY_TOOLS_EYEBROWS = ["L'ATELIER · PRESTATIONS", "L'atelier · Prestations"];
export const unlegacy =(v: string, legacy: string[]): string => (legacy.includes(v.trim()) ? "" : v);

/** Noms des étapes affichés dans l'en-tête (« 02 / 05 · L'atelier », #hdrStep) : un surtitre de scène ne les répète plus (13/12/2026).
 *  withoutStepName retire le nom d'étape en tête d'un surtitre saisi dans /admin (« L'ATELIER · PRESTATIONS » → « PRESTATIONS ») ;
 *  un surtitre qui n'est que le nom d'étape devient vide, donc le texte par défaut s'affiche. Casse, accents et apostrophes ignorés. */
export const STEP_NAMES = ["Le cap", "L'atelier", "Les réalisations", "Le parcours", "La prochaine cordée"];
const fold = (s: string) => s.normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[’ʼ]/g, "'").toLowerCase().trim();
export const withoutStepName = (v: string): string => {
  const t = v.trim();
  for (const n of STEP_NAMES) {
    const f = fold(t), k = fold(n);
    if (f === k) return "";
    const m = f.startsWith(k) ? t.slice(n.length).match(/^\s*[·•\-–—|:]\s*/) : null;
    if (m) return t.slice(n.length + m[0].length).trim();
  }
  return v;
};
