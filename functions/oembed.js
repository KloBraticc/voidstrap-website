import { count, SITE } from "./_lib/invite.js";

export function onRequestGet({ request }) {
  const query = new URL(request.url).searchParams;
  const placeId = /^\d{1,20}$/.exec(query.get("placeId") || "")?.[0];
  const creator = (query.get("creator") || "").replace(/\s+/g, " ").trim().slice(0, 60).toWellFormed();
  const author = [
    creator && `by ${creator}`,
    query.has("playing") && `${count(Number(query.get("playing")))} playing`,
    query.has("visits") && `${count(Number(query.get("visits")))} visits`
  ].filter(Boolean).join("  •  ");
  return Response.json({
    version: "1.0",
    type: "link",
    provider_name: "Voidstrap game invite",
    provider_url: SITE,
    ...(author ? { author_name: author, author_url: placeId ? `https://www.roblox.com/games/${placeId}` : SITE } : {})
  }, { headers: { "Content-Type": "application/json+oembed; charset=utf-8", "Cache-Control": "public, max-age=300" } });
}
