import { dbConnect } from "~/server/lib/mongodb";
import AiTool from "~/server/models/aiTool";
import { readOrFallback } from "~/server/utils/publicRead";

export default defineEventHandler(async (event) => {
  const { data, failed } = await readOrFallback(async () => {
    await dbConnect();
    return AiTool.find().lean();
  }, []);
  if (failed) setResponseHeader(event, "Cache-Control", "no-store");
  return data;
});
