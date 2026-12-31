import { fail, json } from "../_lib/http.js";
import { findGame, parse } from "../_lib/invite.js";

export async function onRequestGet(context) {
  const invite = parse(new URL(context.request.url));
  if (!invite) return fail(400, "invalid");
  return json({ ...invite, game: await findGame(context, invite.placeId) }, 200, "public, max-age=120");
}
