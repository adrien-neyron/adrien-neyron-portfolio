import { dbConnect } from "~/server/lib/mongodb";
import Profile from "~/server/models/profile";
import Project from "~/server/models/project";
import CarnetArticle from "~/server/models/carnetArticle";
import AiTool from "~/server/models/aiTool";
import Stage from "~/server/models/stage";
import { stages as staticStages } from "~/data/stages";
import { buildStageView, isListedProject, withStageDefaults, type Stage as StageT } from "~/utils/stages";
import { cleanServices } from "~/data/loopServices";
import { LEGACY_MAP_TEXTS, LEGACY_TOOLS_EYEBROWS, unlegacy, withoutStepName } from "~/data/loopTexts";

/**
 * Contenu éditable de l'accueil « L'ascension », agrégé depuis l'admin (/admin).
 *
 * Le balisage de la boucle (assets/loop/loop.html) reste la version de référence : il s'affiche
 * sans JavaScript et sert de repli. Ce point d'entrée ne renvoie que ce qui est RÉELLEMENT saisi
 * en base ; loop.js remplace alors les textes par défaut correspondants (voir docs/admin-boucle.md).
 * Rien n'est inventé ici : champ vide = on garde le texte par défaut.
 *
 * Réponse mise en cache 60 s côté CDN (stale-while-revalidate 5 min) : une modification dans
 * /admin apparaît sur l'accueil en moins d'une minute.
 */
const str = (v: unknown) => (typeof v === "string" ? v.trim() : "");
const network = (profiles: { network?: string; url?: string }[] | undefined, re: RegExp) =>
  str((profiles || []).find((p) => re.test(str(p.network)))?.url);

export default defineEventHandler(async (event) => {
  try {
    await dbConnect();
    const [profile, allProjects, articles, aiTools, stages] = await Promise.all([
      Profile.findOne().lean(),
      Project.find().sort({ order: 1, created_at: 1 }).lean(),
      CarnetArticle.find().sort({ date: -1 }).lean(),
      AiTool.find().lean(),
      Stage.find().sort({ order: 1 }).lean(),
    ]);

    // contenu public : seuls les projets PUBLIÉS (type + passages délicats + itinéraire + arrivée, isListedProject) ; un brouillon ne devient ni lien d'étape ni image (01/12/2026)
    const projects = allProjects.filter((p) => isListedProject({ ...p, slug: str(p.slug) }));
    setHeader(event, "Cache-Control", "public, s-maxage=60, stale-while-revalidate=300");
    return {
      // étapes de la trace (source unique, voir utils/stages.ts) : base, sinon data/stages.ts ; liens résolus sur les projets présents
      stages: buildStageView(
        (stages.length ? stages.map((s) => withStageDefaults(s as StageT, staticStages)) : staticStages) as StageT[],
        projects.map((p) => ({ slug: str(p.slug), title: str(p.title) })),
      ),
      profile: profile
        ? {
            lead: str(profile.loopLead),
            facts: str(profile.loopFacts),
            cvUrl: str(profile.cvUrl),
          }
        : null,
      hero: profile
        ? { eyebrow: str(profile.loopEyebrow), title: str(profile.loopTitle), lede: str(profile.loopLede) }
        : null,
      dial: profile
        ? {
            name: str(profile.loopDialName),
            role: str(profile.loopDialRole),
            xpLabel: str(profile.loopDialXpLabel),
            xpValue: str(profile.loopDialXpValue),
          }
        : null,
      toolsHead: profile
        ? { eyebrow: withoutStepName(unlegacy(str(profile.loopToolsEyebrow), LEGACY_TOOLS_EYEBROWS)), title: str(profile.loopToolsTitle), lede: str(profile.loopToolsLede) }
        : null,
      // étape 02 « L'atelier », domaines d'intervention (20/11/2026) : vide = textes par défaut de loop.html
      servicesHead: profile
        ? { title: str(profile.loopServicesTitle), note: str(profile.loopServicesNote) }
        : null,
      services: profile ? cleanServices(profile.loopServices) : [],
      mapHead: profile
        ? { eyebrow: withoutStepName(unlegacy(str(profile.loopMapEyebrow), LEGACY_MAP_TEXTS)), title: unlegacy(str(profile.loopMapTitle), LEGACY_MAP_TEXTS) }
        : null,
      contact: profile
        ? {
            email: str(profile.email),
            linkedin: network(profile.profiles, /linkedin/i),
            github: network(profile.profiles, /github/i),
            rdv: str(profile.bookingUrl),
          }
        : null,
      projects: projects.map((p) => ({
        slug: str(p.slug),
        title: str(p.title),
        tagline: str(p.tagline),
        role: str(p.role),
        description: str(p.description),
        challenge: str(p.challenge),
        solution: str(p.solution),
        result: str(p.result),
        impact: str(p.impact),
        technologies: (p.technologies || []).map(str).filter(Boolean),
        // chiffres clés et photo d'ambiance de la fiche : seulement s'ils sont saisis (chiffre sans valeur écarté)
        stats: (p.stats || [])
          .map((x) => ({ value: str(x?.value), label: str(x?.label) }))
          .filter((x) => x.value),
        cover: str(p.cover),
        // captures d'écran (clair / sombre) : aperçus du panneau d'étape de l'accueil
        image: { light: str(p.image?.light), dark: str(p.image?.dark) },
        coverCredit: str(p.coverCredit),
        coverCreditUrl: str(p.coverCreditUrl),
        place: str(p.place),
        startDate: str(p.startDate),
        status: str(p.status),
        category: str(p.category),
        link: str(p.link),
        code: str(p.code),
      })),
      articles: articles.map((a) => ({
        slug: str(a.slug),
        title: str(a.title),
        excerpt: str(a.excerpt),
        category: str(a.category),
        date: str(a.date),
      })),
      // nombre d'outils de la page /ai-tools (lien « Explorer l'inventaire complet » de « S'équiper ») : 0 = la page affiche sa liste de secours
      aiToolCount: aiTools.length,
      aiTools: aiTools.map((t) => ({
        slug: str(t.slug),
        name: str(t.name),
        tagline: str(t.tagline),
        provider: str(t.provider),
      })),
    };
  } catch {
    // base indisponible (plan gratuit en pause…) : l'accueil garde ses textes par défaut
    setHeader(event, "Cache-Control", "no-store");
    return {};
  }
});
