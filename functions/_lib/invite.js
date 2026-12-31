import { cached } from "./cache.js";
import { vividColor } from "./color.js";
import { getJson, robloxImage } from "./http.js";

export const SITE = "https://voidstrapp.pages.dev";
const FRESH_SECONDS = 300;
const GUID = /[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}/i;

export const count = (value) => (Number.isFinite(value) ? new Intl.NumberFormat("en-US", { notation: value >= 10000 ? "compact" : "standard", maximumFractionDigits: 1 }).format(value) : "");

const label = (value) => (typeof value === "string" ? value.trim().slice(0, 40) : "");

function genresOf(game) {
  const genres = [...new Set([label(game.genre_l1), label(game.genre_l2)].filter(Boolean))];
  const older = label(game.genre);
  return genres.length || !older || older === "All" ? genres : [older];
}

async function loadGame(placeId) {
  const { universeId } = await getJson(`https://apis.roblox.com/universes/v1/places/${placeId}/universe`, { cacheTtl: 3600 });
  if (!universeId) return null;
  const image = (url) => getJson(url, { cacheTtl: 3600 }).catch(() => null);
  const [games, thumbs, icons] = await Promise.all([
    getJson(`https://games.roblox.com/v1/games?universeIds=${universeId}`, { cacheTtl: FRESH_SECONDS }),
    image(`https://thumbnails.roblox.com/v1/games/multiget/thumbnails?universeIds=${universeId}&countPerUniverse=1&size=768x432&format=Png&isCircular=false`),
    image(`https://thumbnails.roblox.com/v1/games/icons?universeIds=${universeId}&size=256x256&format=Png&isCircular=false`)
  ]);
  const game = games.data?.[0];
  if (!game) return null;
  const thumb = robloxImage(thumbs?.data?.[0]?.thumbnails?.[0]?.imageUrl);
  return {
    name: String(game.name || ""),
    creator: String(game.creator?.name || ""),
    verified: Boolean(game.creator?.hasVerifiedBadge),
    description: typeof game.description === "string" ? game.description.trim() : "",
    playing: Number(game.playing) || 0,
    visits: Number(game.visits) || 0,
    maxPlayers: Number(game.maxPlayers) || 0,
    rootPlaceId: game.rootPlaceId,
    genres: genresOf(game),
    thumb,
    icon: robloxImage(icons?.data?.[0]?.imageUrl),
    color: thumb && await vividColor(thumb.replace("/768/432/", "/256/144/"))
  };
}

export const findGame = (context, placeId) => cached(context, `game/${placeId}`, () => loadGame(placeId), FRESH_SECONDS).catch(() => null);

export function parse(url) {
  const query = url.searchParams;
  const placeId = /^\s*(\d{1,20})/.exec(query.get("placeId") || query.get("placeid") || "")?.[1];
  if (!placeId || /^0+$/.test(placeId)) return null;
  const server = GUID.exec(query.get("gameInstanceId") || query.get("jobId") || "")?.[0];
  const access = GUID.exec(query.get("accessCode") || "")?.[0];
  const launchData = (query.get("launchData") || "").slice(0, 200).toWellFormed();
  const target = server ? `&gameInstanceId=${server.toLowerCase()}` : access ? `&accessCode=${access.toLowerCase()}` : "";
  return {
    placeId,
    deeplink: `roblox://experiences/start?placeId=${placeId}${target}${launchData ? `&launchData=${encodeURIComponent(launchData)}` : ""}`,
    kind: server ? "server" : access ? "private" : "game"
  };
}
