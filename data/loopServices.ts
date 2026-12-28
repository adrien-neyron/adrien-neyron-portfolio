/**
 * Étape 02 « L'atelier » de l'accueil : la vitrine des offres de service (20/11/2026 ; trois offres le 22/11, lot L5 ; seul contenu de l'étape depuis le 23/11/2026).
 * Ce sont des capacités, présentées comme telles : rien n'affirme que chaque offre a déjà été réalisée pour un client.
 * Textes par défaut (repris dans assets/loop/loop.html, test tests/unit/loopServices.test.ts) ; modifiables dans /admin › Profil
 * (champs `loopServicesTitle`, `loopServicesNote`, `loopServices`) : un champ vide reprend le texte par défaut.
 */
export interface LoopService {
  title: string;
  lead?: string;        // phrase courte de la carte (bénéfice client)
  text: string;         // description (dans la fiche, plus sur la carte depuis le 02/12/2026)
  tags: string[];       // technologies (dans la fiche)
  priority?: boolean;   // carte mise en avant (liseré cuivre)
  items?: string[];     // prestations (fiche)
  examples?: string;    // ligne libre « Exemples : … » ou « Références : … » (fiche)
  more?: string;        // libellé du bouton de la carte (02/12/2026 : « Découvrir mon approche » / « Découvrir » ; le titre est ajouté au nom lu)
  cta?: string;         // appel à l'action propre à l'offre, dans sa fiche (vide : « Décrire votre projet »)
  demo?: string;        // 09/12/2026 : second bouton de la fiche, vers une page du site (ex. « Voir un agent IA à l'œuvre »)
  demoHref?: string;    // 09/12/2026 : chemin interne du second bouton (commence par « / », ex. « /ai-tools »)
  kicker?: string;      // 02/12/2026 : surtitre de l'offre principale (« Offre principale »), après son numéro
  stack?: string;       // 02/12/2026 : ligne courte de technologies visible sur la carte (« Vue 3 · TypeScript · Nuxt »)
  points?: string[];    // 02/12/2026 : points visibles sur la carte de l'offre principale (4, formulés en bénéfices, depuis le 04/12/2026)
  refs?: string;        // 02/12/2026 : références visibles sur la carte de l'offre principale (« DGFiP · Hello Stay · RunFit Advisor »)
}

/* L'atelier en deux niveaux (02/12/2026, brief d'Adri « faire comprendre ce que tu proposes, à qui et avec quelle valeur ajoutée ») : la première offre est
   l'offre principale (grande carte : numéro et surtitre, titre, technologies, phrase, quatre points, références, « Découvrir mon approche ») ; les trois suivantes
   sont compactes (titre, technologies, une phrase, « Découvrir »). Description, prestations, exemples et technologies détaillées passent dans la fiche. */
export const SERVICES_TITLE_DEFAULT = "Des outils construits pour le terrain.";
export const SERVICES_NOTE_DEFAULT = "Je conçois des interfaces accessibles et des outils métier fiables. De l'architecture front-end à l'intégration, je livre des bases simples à faire évoluer.";   // 02/12/2026 (brief étape 02)

export const SERVICES_DEFAULT: LoopService[] = [
  { title: "Interfaces front-end", kicker: "Offre principale", stack: "Vue 3 · TypeScript · Nuxt", more: "Découvrir mon approche", priority: true,
    lead: "Des interfaces robustes, accessibles et pensées pour durer.",
    points: ["Interfaces accessibles dès la conception.", "Composants réutilisables, simples à faire évoluer.", "Code typé et testé, livraison sereine.", "Intégration fluide à vos API existantes."], refs: "DGFiP · Hello Stay · RunFit Advisor",
    text: "Je développe vos interfaces web en Vue 3 et TypeScript : composants réutilisables, typés, testés et accessibles dès la conception.",
    items: ["Applications et interfaces Vue 3 / Nuxt.", "Composants réutilisables et design system.", "Intégration de vos API et services externes.", "Modernisation d'interfaces existantes.", "Tests et fiabilisation front-end."],
    examples: "Exemples : mission front-end DGFiP, Hello Stay, RunFit Advisor.", tags: ["Vue.js", "Nuxt", "TypeScript", "Tailwind", "Vitest"] },
  { title: "Accessibilité", stack: "RGAA · WCAG · ARIA", more: "Ouvrir les détails de l'offre", cta: "Demander une remédiation", lead: "Conformité, audits et expérience inclusive.",
    text: "J'améliore vos interfaces existantes pour renforcer leur accessibilité, leur fiabilité et leur expérience utilisateur.",
    items: ["Audit RGAA / WCAG, automatique et manuel.", "Correction des composants transverses.", "Tests au clavier et au lecteur d'écran.", "Contrôle d'accessibilité à chaque commit."],
    examples: "Références : YepGarage, outil métier DGFiP.", tags: ["RGAA", "WCAG", "ARIA", "Vue.js", "TypeScript", "Vitest"] },
  { title: "Applications métier", stack: "Vue · React · Python", more: "Ouvrir les détails de l'offre", lead: "Outils sur mesure alignés sur vos usages.",
    text: "Je conçois des applications web sur mesure pour simplifier votre gestion, centraliser vos données et structurer vos processus.",
    items: ["CRM et gestion de clientèle.", "Tableaux de bord et suivi d'activité.", "Espaces clients et collaborateurs.", "Applications métier et SaaS."],
    examples: "Exemples : C+Paie, StockPulse, CoachFlow.", tags: ["Vue.js", "React", "TypeScript", "Java", "Python", "PostgreSQL"] },
  { title: "Automatisation & IA", stack: "Make · API · LLM", more: "Ouvrir les détails de l'offre", lead: "Fluidifier les processus et réduire les tâches manuelles.",
    text: "J'automatise vos processus et connecte vos outils pour réduire les manipulations manuelles et gagner du temps.",
    items: ["Automatisation administrative.", "Traitement et classement documentaire.", "Connexion entre applications et API.", "Workflows intelligents et assistants IA.", "Génération automatique de rapports."],
    examples: "Exemples : automatisations Make, intégrations API, assistants IA.", tags: ["Make", "Python", "API", "LLM", "Claude", "OpenAI"],
    demo: "Voir un agent IA à l'œuvre", demoHref: "/ai-tools" },
];

/* titres enregistrés avant le 02/12/2026 : rattachés à l'offre par défaut correspondante (ses nouveaux champs servent de valeur par défaut) */
const TITLE_ALIAS: Record<string, string> = {
  "interfaces front-end vue 3 & typescript": "Interfaces front-end", "interfaces & sites web": "Interfaces front-end",
  "qualité & accessibilité numérique": "Accessibilité", "accessibilité & qualité": "Accessibilité",
};

/** Phrase-titre par défaut d'une offre portant l'un des titres par défaut (offres enregistrées dans l'admin avant l'ajout du champ). */
const defOf = (title: string) => { const t = TITLE_ALIAS[title.toLowerCase()]?.toLowerCase() ?? title.toLowerCase(); return SERVICES_DEFAULT.find((d) => d.title.toLowerCase() === t) };
const defaultLead = (title: string) => defOf(title)?.lead ?? "";
const defaultMore = (title: string) => defOf(title)?.more ?? "";   // libellé du lien et appel à l'action par défaut (offres enregistrées avant l'ajout de ces champs, 01/12/2026)
const defaultCta = (title: string) => defOf(title)?.cta ?? "";
/** Chemin interne seulement (« /ai-tools ») : jamais de lien externe ni de « // » ni de schéma saisi dans l'admin. */
const internalPath = (v: unknown) => { const t = String(v ?? "").trim(); return /^\/(?!\/)[\w\-./]*$/.test(t) ? t : "" };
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
        demo: String(s.demo ?? "").trim(),
        demoHref: internalPath(s.demoHref),
        kicker: String(s.kicker ?? "").trim(),
        stack: String(s.stack ?? "").trim(),
        points: strs(s.points, 4),
        refs: String(s.refs ?? "").trim(),
      };
    })
    .filter((s) => s.title)
    .map((s) => { const d = defOf(s.title); return { ...s, lead: s.lead || defaultLead(s.title), more: s.more || defaultMore(s.title), cta: s.cta || defaultCta(s.title),
      demo: s.demo || s.demoHref ? s.demo : (d?.demo ?? ""), demoHref: s.demo || s.demoHref ? s.demoHref : (d?.demoHref ?? ""),
      kicker: s.kicker || d?.kicker || "", stack: s.stack || d?.stack || "", points: s.points.length ? s.points : (d?.points ?? []), refs: s.refs || d?.refs || "" } })
    .slice(0, 4);
}
