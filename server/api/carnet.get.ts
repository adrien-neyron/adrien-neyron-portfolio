import { dbConnect } from "~/server/lib/mongodb";
import CarnetArticle from "~/server/models/carnetArticle";
import { readOrFallback } from "~/server/utils/publicRead";

export default defineEventHandler(async (event) => {
  const { data, failed } = await readOrFallback(async () => {
    await dbConnect();
    return CarnetArticle.find().sort({ date: -1 }).lean();
  }, []);
  if (failed) setResponseHeader(event, "Cache-Control", "no-store");
  return data;
});
