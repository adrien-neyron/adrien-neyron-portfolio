/**
 * Étape 02 « L'atelier » de l'accueil, premier temps : les domaines d'intervention (20/11/2026, demande d'Adri).
 * Ce sont des capacités, présentées comme telles : rien n'affirme que chaque offre a déjà été réalisée pour un client.
 * Textes par défaut (repris dans assets/loop/loop.html, test tests/unit/loopServices.test.ts) ; modifiables dans /admin › Profil
 * (champs `loopServicesTitle`, `loopServicesNote`, `loopServices`) : un champ vide reprend le texte par défaut.
 */
export interface LoopService { title: string; text: string; tags: string[] }

export const SERVICES_TITLE_DEFAULT = "Ce que je peux construire pour vous";
export const SERVICES_NOTE_DEFAULT = "Quatre domaines d'intervention : des capacités que je mets au service de votre projet.";

export const SERVICES_DEFAULT: LoopService[] = [
  { title: "Applications web", text: "Conception d'interfaces métier, applications SaaS, tableaux de bord et outils de gestion.", tags: ["Vue.js", "TypeScript", "Java", "API REST"] },
  { title: "Accessibilité numérique", text: "Audit, amélioration et intégration de composants conformes aux exigences RGAA et WCAG.", tags: ["RGAA", "WCAG", "ARIA", "Vitest"] },
  { title: "Automatisation & IA", text: "Automatisation de processus métier, intégration d'API et conception de workflows intelligents.", tags: ["Python", "Make", "API", "IA"] },
  { title: "Design systems & front-end", text: "Composants réutilisables, architecture d'interface, responsive design et optimisation des performances.", tags: ["Vue.js", "TypeScript", "SCSS", "A11y"] },
];

/** Liste saisie dans l'admin, nettoyée : titre obligatoire, 4 domaines au plus, 6 technologies au plus par domaine. Vide = défaut. */
export function cleanServices(list: unknown): LoopService[] {
  if (!Array.isArray(list)) return [];
  return list
    .map((s) => ({
      title: String((s as LoopService)?.title ?? "").trim(),
      text: String((s as LoopService)?.text ?? "").trim(),
      tags: (Array.isArray((s as LoopService)?.tags) ? (s as LoopService).tags : []).map((t) => String(t).trim()).filter(Boolean).slice(0, 6),
    }))
    .filter((s) => s.title)
    .slice(0, 4);
}
