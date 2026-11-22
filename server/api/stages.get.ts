import { dbConnect } from "~/server/lib/mongodb";
import Stage from "~/server/models/stage";
import { readOrFallback } from "~/server/utils/publicRead";

/** Étapes de la trace, dans l'ordre (public, lecture seule). Vide ou base indisponible : les pages utilisent data/stages.ts. */
export default defineEventHandler(async (event) => {
  const { data, failed } = await readOrFallback(async () => {
    await dbConnect();
    return Stage.find().sort({ order: 1 }).lean();
  }, []);
  if (failed) setResponseHeader(event, "Cache-Control", "no-store");
  return data;
});
