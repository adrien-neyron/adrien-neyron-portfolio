/**
 * Navigation du site : UNE seule source pour l'accueil (menu « Étapes » de la boucle),
 * le menu des pages (`components/navigation/TrailNav.vue`) et le pied de page.
 * Ordre et vocabulaire de la boucle (décision du 19/10, docs/audit-coherence.md) :
 * métaphore d'aventure + libellé explicite, jamais la métaphore seule (RGAA).
 */
export interface NavLink { label: string; path: string }
export interface NavStep {
  metaphor: string;          // « Monter »
  label: string;             // « Projets »
  links: NavLink[];          // pages de détail de l'étape (une ou plusieurs)
  scene: string;             // scène de l'accueil : ancre `/#<scene>` ('' = haut de l'accueil)
}

/** Lien d'une étape : toujours la scène de l'accueil (le parcours est l'accueil ; les pages en sont le détail). */
export const sceneHref = (step: Pick<NavStep, "scene">) => (step.scene ? `/#${step.scene}` : "/");

/* Découpage du 19/11/2026 (demande d'Adri) : 01 Le cap · 02 L'atelier · 03 Les réalisations · 04 Le parcours · 05 La prochaine cordée,
   plus une entrée secondaire 06 Le carnet (NAV_SECONDARY). Les ancres des scènes (equiper, ascension, randonneur, bivouac) sont des identifiants
   internes : elles ne changent pas, pour ne casser aucun lien déjà partagé. */
export const NAV_STEPS: NavStep[] = [
  { metaphor: "Le cap",              label: "Identité et introduction",      links: [{ label: "Accueil", path: "/" }], scene: "" },
  { metaphor: "L'atelier",           label: "Expertise, services et outils", links: [{ label: "Outils développés", path: "/ai-tools" }], scene: "equiper" },
  { metaphor: "Les réalisations",    label: "Projets et études de cas",      links: [{ label: "Projets", path: "/projects" }], scene: "ascension" },
  { metaphor: "Le parcours",         label: "Expérience et profil",          links: [{ label: "Profil", path: "/about" }], scene: "randonneur" },
  { metaphor: "La prochaine cordée", label: "Contact et collaboration",      links: [{ label: "Contact", path: "/contact" }], scene: "bivouac" },
];

/** Entrée secondaire, hors du parcours en cinq étapes : le carnet (blog, notes de terrain, veille). Affichée après les étapes, en retrait. */
export const NAV_SECONDARY: NavStep = { metaphor: "Le carnet", label: "Blog, notes de terrain et veille", links: [{ label: "Carnet", path: "/carnet" }], scene: "" };

/** Liens à plat (pied de page, tests) : les étapes, puis le carnet. */
export const NAV_LINKS: NavLink[] = [...NAV_STEPS.flatMap((s) => s.links), ...NAV_SECONDARY.links];
