import { cached } from "./cache.js";
import { getJson, robloxImage } from "./http.js";

const FRESH_SECONDS = 900;
const SCAN = 40;
const BATCH = 8;
const ID = /^\d{1,20}$/;

async function trailerId(game) {
  const media = await getJson(`https://games.roblox.com/v2/games/${game.universeId}/media`).catch(() => null);
  const clip = (media?.data || []).find((item) => item.assetType === "GamePreviewVideo" && item.approved && ID.test(String(item.videoId)));
  return clip ? String(clip.videoId) : null;
}

async function trailerUrl(id) {
  const asset = await getJson(`https://assetdelivery.roblox.com/v2/assetId/${id}`);
  const url = URL.parse(asset.locations?.[0]?.location);
  return url?.protocol === "https:" && url.hostname === "fts.rbxcdn.com" ? url.href : null;
}

async function describe(game, videoId, video) {
  const thumbs = await getJson(`https://thumbnails.roblox.com/v1/games/multiget/thumbnails?universeIds=${game.universeId}&size=768x432&format=Webp&countPerUniverse=1`).catch(() => null);
  const up = Number(game.totalUpVotes) || 0;
  const votes = up + (Number(game.totalDownVotes) || 0);
  return {
    name: String(game.name || "").slice(0, 120),
    players: Number(game.playerCount) || 0,
    likes: votes ? Math.round((up / votes) * 100) : null,
    url: `https://www.roblox.com/games/${game.rootPlaceId}`,
    launch: `roblox://experiences/start?placeId=${game.rootPlaceId}`,
    thumbnail: robloxImage(thumbs?.data?.[0]?.thumbnails?.[0]?.imageUrl),
    videoId,
    video
  };
}

async function findFeatured() {
  const sorts = await getJson(`https://apis.roblox.com/explore-api/v1/get-sorts?sessionId=${crypto.randomUUID()}`);
  const top = (sorts.sorts || []).find((sort) => String(sort.sortId).includes("top-playing"));
  const games = (top?.games || [])
    .filter((game) => !/brookhaven/i.test(game.name) && ID.test(String(game.universeId)) && ID.test(String(game.rootPlaceId)))
    .sort((a, b) => (Number(b.playerCount) || 0) - (Number(a.playerCount) || 0))
    .slice(0, SCAN);
  for (let i = 0; i < games.length; i += BATCH) {
    const batch = games.slice(i, i + BATCH);
    const ids = await Promise.all(batch.map(trailerId));
    for (let j = 0; j < batch.length; j++) {
      const video = ids[j] && await trailerUrl(ids[j]).catch(() => null);
      if (video) return describe(batch[j], ids[j], video);
    }
  }
  throw new Error("No popular game has a trailer");
}

export const getFeatured = (context) => cached(context, "featured", findFeatured, FRESH_SECONDS);
