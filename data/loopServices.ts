/**
 * Étape 02 « L'atelier » de l'accueil : la vitrine des offres de service (20/11/2026 ; trois offres le 22/11, lot L5 ; seul contenu de l'étape depuis le 23/11/2026).
 * Ce sont des capacités, présentées comme telles : rien n'affirme que chaque offre a déjà été réalisée pour un client.
 * Textes par défaut (repris dans assets/loop/loop.html, test tests/unit/loopServices.test.ts) ; modifiables dans /admin › Profil
 * (champs `loopServicesTitle`, `loopServicesNote`, `loopServices`) : un champ vide reprend le texte par défaut.
 */
export interface LoopService {
  title: string;
  lead?: string;        // phrase-titre (bénéfice client)
  text: string;         // description courte, sur la carte
  tags: string[];       // technologies (dans la fiche « Voir les prestations »)
  priority?: boolean;   // badge « Offre prioritaire »
  items?: string[];     // prestations (fiche)
  examples?: string;    // ligne libre « Exemples : … » ou « Références : … » (fiche)
}

export const SERVICES_TITLE_DEFAULT = "Ce que je peux construire pour vous.";   // choix d'Adri (23/11/2026) : cohérent avec le positionnement de développeur indépendant et Cordée
export const SERVICES_NOTE_DEFAULT = "Quatre offres, deux priorités : des outils pensés pour votre activité et du temps gagné sur les tâches répétitives. Pas de grille tarifaire : on en parle d'abord.";

export const SERVICES_DEFAULT: LoopService[] = [   // offres définitives d'Adri (23/11/2026)
  { title: "Applications métier", priority: true, lead: "Vos outils, pensés pour votre activité.", text: "Je conçois des applications web sur mesure pour simplifier votre gestion, centraliser vos données et structurer vos processus.",
    items: ["CRM et gestion de clientèle.", "Tableaux de bord et suivi d'activité.", "Espaces clients et collaborateurs.", "Applications métier et SaaS."],
    examples: "Exemples : C+Paie, StockPulse, CoachFlow.", tags: ["Vue.js", "React", "TypeScript", "Java", "Python", "PostgreSQL"] },
  { title: "Automatisation & IA", priority: true, lead: "Libérez-vous des tâches répétitives.", text: "J'automatise vos processus et connecte vos outils pour réduire les manipulations manuelles et gagner du temps.",
    items: ["Automatisation administrative.", "Traitement et classement documentaire.", "Connexion entre applications et API.", "Workflows intelligents et assistants IA.", "Génération automatique de rapports."],
    examples: "Exemples : automatisations Make, intégrations API, assistants IA.", tags: ["Make", "Python", "API", "LLM", "Claude", "OpenAI"] },
  { title: "Sites web & expériences digitales", lead: "Donnez une dimension numérique à votre activité.", text: "Je développe des sites web et des interfaces adaptées à votre image, vos utilisateurs et vos objectifs commerciaux.",
    items: ["Sites vitrines professionnels.", "Sites avec espace client.", "Interfaces et plateformes web.", "Formulaires et fonctionnalités métier.", "Intégration de services externes."],
    examples: "Exemples : Hello Stay, Runfit Advisor.", tags: ["Vue.js", "Nuxt", "React", "Next.js", "Tailwind"] },
  { title: "Qualité & accessibilité numérique", lead: "Des interfaces plus accessibles et durables.", text: "J'améliore vos interfaces existantes pour renforcer leur accessibilité, leur fiabilité et leur expérience utilisateur.",
    items: ["Diagnostic et amélioration de l'accessibilité.", "Optimisation des interfaces.", "Composants réutilisables.", "Tests et fiabilisation front-end.", "Amélioration des performances."],
    examples: "Références : expérience OCTAVE, développement Vue.js et qualité front-end.", tags: ["RGAA", "WCAG", "ARIA", "Vue.js", "TypeScript", "Vitest"] },
];

/** Phrase-titre par défaut d'une offre portant l'un des titres par défaut (offres enregistrées dans l'admin avant l'ajout du champ). */
const defaultLead = (title: string) => SERVICES_DEFAULT.find((d) => d.title.toLowerCase() === title.toLowerCase())?.lead ?? "";
const strs = (v: unknown, max: number) => (Array.isArray(v) ? v : []).map((t) => String(t).trim()).filter(Boolean).slice(0, max);

/** Liste saisie dans l'admin, nettoyée : titre obligatoire, 4 offres au plus, 6 prestations et 6 technologies au plus. Vide = défaut. */
export function cleanServices(list: unknown): LoopService[] {
  if (!Array.isArray(list)) return [];
  return list
    .map((x) => {
      const s = (x ?? {}) as LoopService;
      return {
        title: String(s.title ?? "").trim(),
        lead: String(s.lead ?? "").trim(),
        text: String(s.text ?? "").trim(),
        tags: strs(s.tags, 6),
        priority: s.priority === true,
        items: strs(s.items, 6),
        examples: String(s.examples ?? "").trim(),
      };
    })
    .filter((s) => s.title)
    .map((s) => ({ ...s, lead: s.lead || defaultLead(s.title) }))
    .slice(0, 4);
}
