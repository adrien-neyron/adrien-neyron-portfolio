/**
 * Étape 02 « L'atelier » de l'accueil : la vitrine des offres de service (20/11/2026 ; trois offres le 22/11, lot L5 ; seul contenu de l'étape depuis le 23/11/2026).
 * Ce sont des capacités, présentées comme telles : rien n'affirme que chaque offre a déjà été réalisée pour un client.
 * Textes par défaut (repris dans assets/loop/loop.html, test tests/unit/loopServices.test.ts) ; modifiables dans /admin › Profil
 * (champs `loopServicesTitle`, `loopServicesNote`, `loopServices`) : un champ vide reprend le texte par défaut.
 */
export interface LoopService { title: string; lead?: string; text: string; tags: string[] }   // lead : phrase-titre de la carte (23/11/2026)

export const SERVICES_TITLE_DEFAULT = "Ce que je peux faire pour votre équipe";
export const SERVICES_NOTE_DEFAULT = "Trois offres pour les équipes qui développent en Vue 3 / Nuxt. Pas de grille tarifaire : on en parle d'abord.";

export const SERVICES_DEFAULT: LoopService[] = [   // vitrine commerciale (23/11/2026) : les trois offres du lot L5, chacune avec une phrase-titre orientée bénéfice ; aucun tarif, pas d'« audit RGAA officiel »
  { title: "Remédiation de composants Vue 3 / Nuxt", lead: "Des composants accessibles, sans tout réécrire.", text: "Je corrige les anomalies d'accessibilité dans le code : navigation, modales, formulaires, carrousels. Chaque correction est livrée avec des tests de non-régression.", tags: ["Vue 3", "Nuxt", "TypeScript", "RGAA", "WCAG"] },
  { title: "Garde-fou continu et formation d'équipe", lead: "Une accessibilité qui tient dans la durée.", text: "Des tests d'accessibilité (axe, Playwright) branchés sur votre intégration continue, et la formation de vos développeurs pour qu'ils tiennent le niveau seuls.", tags: ["axe-core", "Playwright", "Vitest", "CI"] },
  { title: "Pré-audit technique de composants ou de parcours", lead: "Savoir où vous en êtes, et par où commencer.", text: "Un échantillon de pages ou un parcours critique, testé au clavier et au lecteur d'écran, avec une liste de corrections classées par priorité. Ce n'est pas un audit RGAA officiel : je ne suis pas auditeur certifié.", tags: ["Clavier", "Lecteur d'écran", "ARIA", "RGAA"] },
];

/** Phrase-titre par défaut d'un domaine portant l'un des titres par défaut (domaines enregistrés dans l'admin avant l'ajout du champ). */
const defaultLead = (title: string) => SERVICES_DEFAULT.find((d) => d.title.toLowerCase() === title.toLowerCase())?.lead ?? "";

/** Liste saisie dans l'admin, nettoyée : titre obligatoire, 3 offres au plus, 6 technologies au plus par domaine. Vide = défaut. */
export function cleanServices(list: unknown): LoopService[] {
  if (!Array.isArray(list)) return [];
  return list
    .map((s) => ({
      title: String((s as LoopService)?.title ?? "").trim(),
      lead: String((s as LoopService)?.lead ?? "").trim(),
      text: String((s as LoopService)?.text ?? "").trim(),
      tags: (Array.isArray((s as LoopService)?.tags) ? (s as LoopService).tags : []).map((t) => String(t).trim()).filter(Boolean).slice(0, 6),
    }))
    .filter((s) => s.title)
    .map((s) => ({ ...s, lead: s.lead || defaultLead(s.title) }))
    .slice(0, 3);
}
