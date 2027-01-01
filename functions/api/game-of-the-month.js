import { cached } from "../_lib/cache.js";
import { fail, getJson, json, robloxImage } from "../_lib/http.js";
import { bump, hmac, hostedNetwork, humanVerified, rateLimited, readBody, sameOrigin, voterOf } from "../_lib/voting.js";

const MIN_VISITS = 65000;
const LOCK_MS = 2 * 86400000;
const VOTES_PER_MINUTE = 600;
const POPULAR_SECONDS = 180;
const DETAIL_TTL = 10 * 60000;
const DETAIL_BATCH = 50;
const RANKING_TTL = 15000;
const ICON_TTL = 3600000;
const RANKING_SIZE = 60;
const MAX_MEMO = 1000;
const RECEIPT_COOKIE = "__Host-gotm";
const POPULAR_URL = "https://apis.roblox.com/explore-api/v1/get-sort-content?sortId=top-playing-now&country=all&device=all&sessionId=";
const DETAIL_URL = "https://games.roblox.com/v1/games?universeIds=";
const ICON_URL = "https://thumbnails.roblox.com/v1/games/icons?size=150x150&format=Png&isCircular=false&universeIds=";
const RANKING = "SELECT universe_id, place_id, name, votes FROM gotm_games WHERE month = ? AND votes > 0 ORDER BY votes DESC, reached_at, universe_id LIMIT ?";
const WINNER = `
  WITH RECURSIVE winners (month, universe_id) AS (
    SELECT strftime('%Y-%m', MIN(month) || '-01', '-1 month'), NULL FROM gotm_games
    UNION ALL
    SELECT strftime('%Y-%m', winners.month || '-01', '+1 month'), (
      SELECT universe_id FROM gotm_games
      WHERE month = strftime('%Y-%m', winners.month || '-01', '+1 month') AND votes > 0 AND universe_id IS NOT winners.universe_id
      ORDER BY votes DESC, reached_at, universe_id LIMIT 1
    )
    FROM winners WHERE winners.month < ?1
  )
  SELECT universe_id, place_id, name, votes FROM gotm_games
  WHERE month = ?1 AND universe_id = (SELECT universe_id FROM winners WHERE month = ?1)`;

const icons = new Map();
const details = new Map();
const rankings = new Map();

const isId = (value) => Number.isSafeInteger(value) && value > 0;
const monthKey = (time) => new Date(time).toISOString().slice(0, 7);

export function cycleAt(now) {
  const date = new Date(now);
  const startsAt = Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), 1);
  const resetsAt = Date.UTC(date.getUTCFullYear(), date.getUTCMonth() + 1, 1);
  const closesAt = resetsAt - LOCK_MS;
  return { month: monthKey(startsAt), previous: monthKey(startsAt - 1), closesAt, resetsAt, locked: now >= closesAt };
}

async function loadPopular() {
  const data = await getJson(POPULAR_URL + crypto.randomUUID());
  return (data.games || []).map((game) => game?.universeId).filter(isId).slice(0, DETAIL_BATCH);
}

async function getDetails(ids) {
  const now = Date.now();
  const missing = ids.filter((id) => !(details.get(id)?.until > now));
  if (details.size + missing.length > MAX_MEMO) {
    details.clear();
    missing.splice(0, missing.length, ...ids);
  }
  const batches = [];
  for (let i = 0; i < missing.length; i += DETAIL_BATCH) batches.push(missing.slice(i, i + DETAIL_BATCH));
  await Promise.all(batches.map(async (batch) => {
    const data = await getJson(DETAIL_URL + batch.join(","));
    for (const item of data.data || []) {
      if (!isId(item?.id) || !isId(item.rootPlaceId) || typeof item.name !== "string") continue;
      const game = { id: item.id, placeId: item.rootPlaceId, name: item.name.slice(0, 120), visits: Number(item.visits) || 0 };
      details.set(item.id, { until: now + DETAIL_TTL, game });
    }
  }));
  return new Map(ids.map((id) => [id, details.get(id)?.game]).filter(([, game]) => game));
}

async function loadIcons(ids) {
  const now = Date.now();
  const missing = ids.filter((id) => !(icons.get(id)?.until > now)).slice(0, 100);
  if (!missing.length) return;
  if (icons.size > MAX_MEMO) icons.clear();
  try {
    const data = await getJson(ICON_URL + missing.join(","));
    for (const item of data.data || []) {
      const url = item?.state === "Completed" ? robloxImage(item.imageUrl) : null;
      if (url) icons.set(item.targetId, { url, until: now + ICON_TTL });
    }
  } catch {}
}

const toGame = (row) => ({ id: row.universe_id, placeId: row.place_id, name: row.name, votes: row.votes });

async function remembered(key, statement) {
  const memo = rankings.get(key);
  if (memo && Date.now() - memo.at < RANKING_TTL) return [...memo.rows];
  const { results } = await statement.all();
  const rows = (results || []).map(toGame);
  if (rankings.size > 4) rankings.clear();
  rankings.set(key, { at: Date.now(), rows });
  return [...rows];
}

const getRanking = (env, month) => remembered(month, env.MOD_VOTES.prepare(RANKING).bind(month, RANKING_SIZE));
const getWinner = async (env, month) => (await remembered(`winner:${month}`, env.MOD_VOTES.prepare(WINNER).bind(month)))[0] || null;

async function getRanked(env, month, id) {
  const { results } = await env.MOD_VOTES.prepare("SELECT universe_id, place_id, name, votes FROM gotm_games WHERE month = ? AND universe_id = ?").bind(month, id).all();
  return (results || []).map(toGame);
}

const receiptFor = async (env, month, id) => `${month}.${id}.${await hmac(env.VOTE_RATE_SECRET, "gotm-receipt", `${month}.${id}`)}`;

async function votedByReceipt(request, env, month) {
  const cookie = (request.headers.get("Cookie") || "").split(/;\s*/).find((part) => part.startsWith(RECEIPT_COOKIE + "="));
  const value = cookie?.slice(RECEIPT_COOKIE.length + 1) || "";
  const id = Number(/^\d{4}-\d{2}\.(\d{1,16})\.[0-9a-f]{64}$/.exec(value)?.[1]);
  return isId(id) && value === await receiptFor(env, month, id) ? id : null;
}

async function votedByNetwork(env, month, voter) {
  if (!voter) return null;
  const row = await env.MOD_VOTES.prepare("SELECT universe_id FROM gotm_votes WHERE month = ? AND voter_id = ?").bind(month, voter).first();
  return row ? row.universe_id : null;
}

async function votedGame(request, env, month, voter, resting) {
  const receipt = await votedByReceipt(request, env, month);
  return receipt && receipt !== resting ? receipt : votedByNetwork(env, month, voter);
}

const withIcon = (game) => ({ ...game, icon: icons.get(game.id)?.url || null });

export async function onRequestGet(context) {
  const { request, env } = context;
  if (!env.MOD_VOTES || !env.VOTE_RATE_SECRET) return fail(503, "Voting is unavailable.");
  try {
    const now = Date.now();
    const cycle = cycleAt(now);
    const [winner, voter] = await Promise.all([
      getWinner(env, cycle.locked ? cycle.month : cycle.previous),
      voterOf(request, env, `gotm:${cycle.month}`)
    ]);
    const mine = await votedGame(request, env, cycle.month, voter, cycle.locked ? null : winner?.id);
    const wanted = Number(new URL(request.url).searchParams.get("game"));
    const picked = isId(wanted) && !cycle.locked ? (await getDetails([wanted]).catch(() => new Map())).get(wanted) || null : null;
    let games = [];
    if (!cycle.locked) {
      const [suggested, standings] = await Promise.all([cached(context, "gotm-popular", loadPopular, POPULAR_SECONDS).catch(() => []), getRanking(env, cycle.month)]);
      const ranking = standings.filter((game) => game.id !== winner?.id);
      if (mine && !ranking.some((game) => game.id === mine)) ranking.push(...await getRanked(env, cycle.month, mine));
      const ranked = new Set(ranking.map((game) => game.id));
      const extra = suggested.filter((id) => !ranked.has(id) && id !== winner?.id);
      const known = await getDetails([...ranked, ...extra]).catch(() => new Map());
      games = [
        ...ranking.map((game) => ({ visits: 0, ...game, ...known.get(game.id) })),
        ...extra.map((id) => known.get(id)).filter((game) => game?.visits > MIN_VISITS).map((game) => ({ ...game, votes: 0 }))
      ];
    }
    await loadIcons([...[winner, picked].filter(Boolean).map((game) => game.id), ...games.map((game) => game.id)]);
    return json({
      now,
      month: cycle.month,
      locked: cycle.locked,
      closesAt: cycle.closesAt,
      resetsAt: cycle.resetsAt,
      minVisits: MIN_VISITS,
      siteKey: env.TURNSTILE_SITE_KEY || null,
      mine,
      picked: picked && withIcon(picked),
      winner: winner && { month: cycle.locked ? cycle.month : cycle.previous, ...withIcon(winner) },
      games: games.map(withIcon)
    });
  } catch {
    return fail(503, "Voting is unavailable.");
  }
}

export async function onRequestPost(context) {
  const { request, env } = context;
  if (!env.MOD_VOTES || !env.VOTE_RATE_SECRET || !env.TURNSTILE_SECRET) return fail(503, "Voting is unavailable.");
  if (!sameOrigin(request) || !request.headers.get("Content-Type")?.toLowerCase().startsWith("application/json")) {
    return fail(403, "Invalid request.");
  }
  try {
    const cycle = cycleAt(Date.now());
    if (cycle.locked) return fail(423, "Voting is closed until next month.");
    if (await hostedNetwork(request, env, context)) return fail(403, "Voting is not available over a VPN, proxy or hosting network.");
    const [client, voter] = await Promise.all([voterOf(request, env), voterOf(request, env, `gotm:${cycle.month}`)]);
    if (!client || !voter) return fail(403, "Voting is unavailable from this network.");
    if (await rateLimited(env, client, context)) return fail(429, "Too many votes. Please try again later.");
    const body = await readBody(request);
    if (!body || !isId(body.universeId)) return fail(400, "Invalid request.");
    const resting = (await getWinner(env, cycle.previous))?.id;
    if (await votedGame(request, env, cycle.month, voter, resting)) return fail(409, "You already voted this month.");
    if (resting === body.universeId) return fail(422, "This game won last month. It can win again next month.");
    if (!(await humanVerified(request, env, body.token, "gotm"))) return fail(403, "Verification failed. Please try again.");
    const minute = await bump(env, "gotm-minute", Math.floor(Date.now() / 60000)).first();
    if ((minute?.count || 0) > VOTES_PER_MINUTE) return fail(429, "Voting is busy right now. Please try again in a few minutes.");
    const game = (await getDetails([body.universeId])).get(body.universeId);
    if (!game || game.visits <= MIN_VISITS) return fail(404, "This game does not have enough visits.");
    const [saved, , total] = await env.MOD_VOTES.batch([
      env.MOD_VOTES.prepare(
        "INSERT INTO gotm_votes (month, voter_id, universe_id) SELECT ?, ?, ? WHERE unixepoch() < ? ON CONFLICT (month, voter_id) DO NOTHING RETURNING universe_id"
      ).bind(cycle.month, voter, game.id, cycle.closesAt / 1000),
      env.MOD_VOTES.prepare("UPDATE gotm_games SET name = ?, place_id = ? WHERE month = ? AND universe_id = ?").bind(game.name, game.placeId, cycle.month, game.id),
      env.MOD_VOTES.prepare("SELECT votes FROM gotm_games WHERE month = ? AND universe_id = ?").bind(cycle.month, game.id)
    ]);
    if (!saved.results?.length) return cycleAt(Date.now()).locked ? fail(423, "Voting is closed until next month.") : fail(409, "You already voted this month.");
    rankings.delete(cycle.month);
    if (Math.random() < 0.02) {
      context.waitUntil(env.MOD_VOTES.prepare("DELETE FROM gotm_votes WHERE month < ?").bind(cycle.month).run().catch(() => {}));
    }
    const response = json({ universeId: game.id, votes: total.results?.[0]?.votes || 1 });
    response.headers.append(
      "Set-Cookie",
      `${RECEIPT_COOKIE}=${await receiptFor(env, cycle.month, game.id)}; Path=/; Secure; HttpOnly; SameSite=Strict; Max-Age=${Math.ceil((cycle.resetsAt - Date.now()) / 1000)}`
    );
    return response;
  } catch {
    return fail(503, "Voting is unavailable.");
  }
}

export function onRequest() {
  return new Response(null, { status: 405, headers: { Allow: "GET, POST", "Cache-Control": "no-store" } });
}
