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
  priority?: boolean;   // carte mise en avant (liseré cuivre) ; plus de badge « Offre prioritaire » depuis le 01/12/2026
  items?: string[];     // prestations (fiche)
  examples?: string;    // ligne libre « Exemples : … » ou « Références : … » (fiche)
  more?: string;        // libellé du lien de la carte (01/12/2026, WCAG 2.4.4 : un libellé distinct par carte ; vide : « Voir les prestations »)
  cta?: string;         // appel à l'action propre à l'offre, dans sa fiche (vide : « Décrire votre projet »)
}

export const SERVICES_TITLE_DEFAULT = "Ce que je peux construire pour vous.";   // choix d'Adri (23/11/2026) : cohérent avec le positionnement de développeur indépendant et Cordée
export const SERVICES_NOTE_DEFAULT = "Mon cœur de métier : des interfaces front-end accessibles. Sur cette base, des applications métier et des automatisations pour votre activité.";

export const SERVICES_DEFAULT: LoopService[] = [   // positionnement unique (27/11/2026) : front-end + accessibilité d'abord (offres prioritaires), offres métier ensuite
  { title: "Interfaces front-end Vue 3 & TypeScript", more: "Voir les prestations front-end", priority: true, lead: "Des composants typés et réutilisables, que votre équipe peut reprendre.", text: "Je développe vos interfaces web en Vue 3 et TypeScript : composants réutilisables, typés, testés et accessibles dès la conception.",
    items: ["Applications et interfaces Vue 3 / Nuxt.", "Composants réutilisables et design system.", "Intégration de vos API et services externes.", "Modernisation d'interfaces existantes.", "Tests et fiabilisation front-end."],
    examples: "Exemples : mission front-end DGFiP, Hello Stay, Runfit Advisor.", tags: ["Vue.js", "Nuxt", "TypeScript", "Tailwind", "Vitest"] },
  { title: "Qualité & accessibilité numérique", more: "Voir la remédiation", cta: "Demander une remédiation", priority: true, lead: "Audit, correction, tests : des interfaces utilisables par tous.", text: "J'améliore vos interfaces existantes pour renforcer leur accessibilité, leur fiabilité et leur expérience utilisateur.",
    items: ["Diagnostic et amélioration de l'accessibilité.", "Optimisation des interfaces.", "Composants réutilisables.", "Tests et fiabilisation front-end.", "Amélioration des performances."],
    examples: "Références : expérience OCTAVE, développement Vue.js et qualité front-end.", tags: ["RGAA", "WCAG", "ARIA", "Vue.js", "TypeScript", "Vitest"] },
  { title: "Applications métier", more: "Voir les applications", lead: "Un outil interne simple, construit autour de votre façon de travailler.", text: "Je conçois des applications web sur mesure pour simplifier votre gestion, centraliser vos données et structurer vos processus.",
    items: ["CRM et gestion de clientèle.", "Tableaux de bord et suivi d'activité.", "Espaces clients et collaborateurs.", "Applications métier et SaaS."],
    examples: "Exemples : C+Paie, StockPulse, CoachFlow.", tags: ["Vue.js", "React", "TypeScript", "Java", "Python", "PostgreSQL"] },
  { title: "Automatisation & IA", more: "Voir l'automatisation", lead: "Automatiser une tâche répétitive, avec ou sans IA.", text: "J'automatise vos processus et connecte vos outils pour réduire les manipulations manuelles et gagner du temps.",
    items: ["Automatisation administrative.", "Traitement et classement documentaire.", "Connexion entre applications et API.", "Workflows intelligents et assistants IA.", "Génération automatique de rapports."],
    examples: "Exemples : automatisations Make, intégrations API, assistants IA.", tags: ["Make", "Python", "API", "LLM", "Claude", "OpenAI"] },
];

/** Phrase-titre par défaut d'une offre portant l'un des titres par défaut (offres enregistrées dans l'admin avant l'ajout du champ). */
const defOf = (title: string) => SERVICES_DEFAULT.find((d) => d.title.toLowerCase() === title.toLowerCase());
const defaultLead = (title: string) => defOf(title)?.lead ?? "";
const defaultMore = (title: string) => defOf(title)?.more ?? "";   // libellé du lien et appel à l'action par défaut (offres enregistrées avant l'ajout de ces champs, 01/12/2026)
const defaultCta = (title: string) => defOf(title)?.cta ?? "";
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
        more: String(s.more ?? "").trim(),
        cta: String(s.cta ?? "").trim(),
      };
    })
    .filter((s) => s.title)
    .map((s) => ({ ...s, lead: s.lead || defaultLead(s.title), more: s.more || defaultMore(s.title), cta: s.cta || defaultCta(s.title) }))
    .slice(0, 4);
}
