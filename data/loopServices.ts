/**
 * Étape 02 « L'atelier » de l'accueil, premier temps : les offres de service (20/11/2026, réécrites le 22/11/2026 : trois offres, prise de contact seule, aucun tarif affiché).
 * Ce sont des capacités, présentées comme telles : rien n'affirme que chaque offre a déjà été réalisée pour un client.
 * Textes par défaut (repris dans assets/loop/loop.html, test tests/unit/loopServices.test.ts) ; modifiables dans /admin › Profil
 * (champs `loopServicesTitle`, `loopServicesNote`, `loopServices`) : un champ vide reprend le texte par défaut.
 */
export interface LoopService { title: string; text: string; tags: string[] }

export const SERVICES_TITLE_DEFAULT = "Ce que je peux faire pour votre équipe";
export const SERVICES_NOTE_DEFAULT = "Trois offres pour les équipes qui développent en Vue 3 / Nuxt. Pas de grille tarifaire : on en parle d'abord.";

export const SERVICES_DEFAULT: LoopService[] = [
  { title: "Remédiation de composants Vue 3 / Nuxt", text: "Je corrige les anomalies d'accessibilité dans le code : navigation, modales, formulaires, carrousels. Chaque correction est livrée avec des tests de non-régression.", tags: ["Vue 3", "Nuxt", "TypeScript", "RGAA", "WCAG"] },
  { title: "Garde-fou continu et formation d'équipe", text: "Des tests d'accessibilité (axe, Playwright) branchés sur votre intégration continue, et la formation de vos développeurs pour qu'ils tiennent le niveau seuls.", tags: ["axe-core", "Playwright", "Vitest", "CI"] },
  { title: "Pré-audit technique de composants ou de parcours", text: "Un échantillon de pages ou un parcours critique, testé au clavier et au lecteur d'écran, avec une liste de corrections classées par priorité. Ce n'est pas un audit RGAA officiel : je ne suis pas auditeur certifié.", tags: ["Clavier", "Lecteur d'écran", "ARIA", "RGAA"] },
];

/** Liste saisie dans l'admin, nettoyée : titre obligatoire, 3 offres au plus, 6 technologies au plus par domaine. Vide = défaut. */
export function cleanServices(list: unknown): LoopService[] {
  if (!Array.isArray(list)) return [];
  return list
    .map((s) => ({
      title: String((s as LoopService)?.title ?? "").trim(),
      text: String((s as LoopService)?.text ?? "").trim(),
      tags: (Array.isArray((s as LoopService)?.tags) ? (s as LoopService).tags : []).map((t) => String(t).trim()).filter(Boolean).slice(0, 6),
    }))
    .filter((s) => s.title)
    .slice(0, 3);
}
