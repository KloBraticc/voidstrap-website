import { cached } from "./cache.js";
import { getJson, robloxImage } from "./http.js";

const FRESH_SECONDS = 600;
const MAX_TEXT = 80;

const digits = (value) => (/^\d{1,20}$/.test(value ?? "") ? String(value) : "");
const words = (value) => (typeof value === "string" ? value.replace(/\s+/g, " ").trim().slice(0, MAX_TEXT).toWellFormed() : "");

function decode(token) {
  try {
    const bytes = Uint8Array.from(atob(token.replace(/-/g, "+").replace(/_/g, "/")), (char) => char.charCodeAt(0));
    const data = JSON.parse(new TextDecoder().decode(bytes));
    return data && typeof data === "object" ? data : {};
  } catch {
    return {};
  }
}

async function loadProfile(id) {
  const optional = (url) => getJson(url, { cacheTtl: FRESH_SECONDS }).catch(() => null);
  const [user, avatar, friends, groups, badges, favorites] = await Promise.all([
    optional(`https://users.roblox.com/v1/users/${id}`),
    optional(`https://thumbnails.roblox.com/v1/users/avatar?userIds=${id}&size=420x420&format=Png&isCircular=false`),
    optional(`https://friends.roblox.com/v1/users/${id}/friends/count`),
    optional(`https://groups.roblox.com/v2/users/${id}/groups/roles`),
    optional(`https://badges.roblox.com/v1/users/${id}/badges?limit=100&sortOrder=Desc`),
    optional(`https://games.roblox.com/v2/users/${id}/favorite/games?limit=10&sortOrder=Desc`)
  ]);
  const name = words(user?.name) || `User${id}`;
  return {
    name,
    displayName: words(user?.displayName) || name,
    created: Date.parse(user?.created) || 0,
    avatar: robloxImage(avatar?.data?.[0]?.imageUrl),
    friends: Number(friends?.count) || 0,
    groups: Array.isArray(groups?.data) ? groups.data.length : 0,
    badgeYears: (Array.isArray(badges?.data) ? badges.data : []).map((badge) => new Date(badge?.created).getUTCFullYear()),
    favorite: favorites?.data?.[0] ? { id: digits(favorites.data[0].id), name: words(favorites.data[0].name) } : null
  };
}

export async function readWrapped(context) {
  const url = new URL(context.request.url);
  const year = /^\d{4}$/.test(context.params.year) ? context.params.year : String(new Date().getUTCFullYear());
  const id = digits(context.params.userid) || "1";
  const query = Object.fromEntries(url.searchParams);
  const shared = { ...query, ...(query.d ? decode(query.d) : {}) };
  const profile = await cached(context, `wrapped/${id}`, () => loadProfile(id), FRESH_SECONDS);
  const inYear = profile.badgeYears.filter((badgeYear) => String(badgeYear) === year).length;
  return {
    ...profile,
    id,
    year,
    search: url.search,
    badges: Number(digits(shared.b)) || inYear || profile.badgeYears.length,
    game: words(shared.g) || profile.favorite?.name || "Roblox",
    gameId: digits(shared.gi) || profile.favorite?.id || "",
    rarest: words(shared.r)
  };
}
