import { dbConnect } from "~/server/lib/mongodb";
import Project from "~/server/models/project";
import { findCoverFor } from "~/server/utils/projectCover";
import { readOrFallback } from "~/server/utils/publicRead";
import { isListedProject } from "~/utils/stages";

/**
 * Projets publics. Un projet sans photo d'ambiance en reçoit une ici, une seule
 * fois : elle est cherchée sur Unsplash puis STOCKÉE en base, les visites
 * suivantes la lisent directement. Une recherche ratée n'est pas relancée
 * avant 24 h (coverCheckedAt). Une photo mise dans /admin n'est jamais touchée.
 */
export default defineEventHandler(async (event) => {
  const read = await readOrFallback(async () => {
    await dbConnect();
    return Project.find().lean();
  }, []);
  if (read.failed) {
    setResponseHeader(event, "Cache-Control", "no-store");
    return read.data;
  }
  // route publique (site et démo /admin des visiteurs) : seuls les projets PUBLIÉS (isListedProject) ; l'admin connecté lit tout via /api/admin/projects (01/12/2026)
  const projects = read.data.filter((p) => isListedProject({ ...p, slug: typeof p.slug === "string" ? p.slug : "" }));

  const missing = projects.filter((p) => !p.cover);
  if (missing.length) {
    await Promise.allSettled(
      missing.map(async (p) => {
        const found = await findCoverFor(p);
        if (!found) return;
        await Project.updateOne({ _id: p._id }, { $set: found });
        Object.assign(p, found);
      })
    );
  }

  return projects;
});
