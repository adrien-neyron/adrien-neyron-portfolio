import { dbConnect } from "~/server/lib/mongodb";
import Profile from "~/server/models/profile";
import { readOrFallback } from "~/server/utils/publicRead";

export default defineEventHandler(async (event) => {
  const { data, failed } = await readOrFallback(async () => {
    await dbConnect();
    return Profile.findOne().lean();
  }, null);
  if (failed) setResponseHeader(event, "Cache-Control", "no-store");
  return data ?? null;
});
