import { getFeatured } from "../_lib/featured.js";
import { fail, json } from "../_lib/http.js";

export async function onRequestGet(context) {
  try {
    const { video, ...game } = await getFeatured(context);
    return json(game, 200, "public, max-age=300");
  } catch {
    return fail(502, "The featured game is unavailable.");
  }
}
