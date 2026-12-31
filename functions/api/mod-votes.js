import { cached } from "../_lib/cache.js";
import { fail, json } from "../_lib/http.js";
import { loadLibrary } from "../_lib/library.js";
import { loadNews } from "../_lib/news.js";
import { bump, hostedNetwork, humanVerified, rateLimited, readBody, sameOrigin, voterOf } from "../_lib/voting.js";

const MOD_LIMIT_PER_MINUTE = 60;
const MOD_LIMIT_PER_DAY = 1000;
const SITE_LIMIT_PER_MINUTE = 300;
const SITE_PAUSE_MS = 5 * 60000;
const VOTE_ID = /^(?:[0-9]{1,20}\/[a-z0-9][a-z0-9._-]{0,99}|news\/[a-z0-9][a-z0-9-]{0,99})$/i;

async function voteTargetExists(context, id) {
  if (id.startsWith("news/")) return (await cached(context, "news", loadNews, 60)).some((post) => `news/${post.id}` === id);
  return (await cached(context, "library", loadLibrary, 60)).mods.some((mod) => mod.id === id);
}

async function globallyLimited(env, modId) {
  const now = Date.now();
  const paused = await env.MOD_VOTES.prepare("SELECT window FROM mod_vote_global WHERE scope = 'pause'").first();
  if (paused && paused.window > now) return true;
  const minute = Math.floor(now / 60000);
  const day = Math.floor(now / 86400000);
  const [modMinute, modDay, site] = await env.MOD_VOTES.batch([
    bump(env, `mod-minute:${modId}`, minute),
    bump(env, `mod-day:${modId}`, day),
    bump(env, "site-minute", minute)
  ]);
  if ((site.results?.[0]?.count || 0) > SITE_LIMIT_PER_MINUTE) {
    await env.MOD_VOTES.prepare(
      "INSERT INTO mod_vote_global (scope, window, count) VALUES ('pause', ?, 0) ON CONFLICT (scope) DO UPDATE SET window = excluded.window"
    ).bind(now + SITE_PAUSE_MS).run();
    return true;
  }
  return (modMinute.results?.[0]?.count || 0) > MOD_LIMIT_PER_MINUTE || (modDay.results?.[0]?.count || 0) > MOD_LIMIT_PER_DAY;
}

export async function onRequestGet(context) {
  const { request, env } = context;
  if (!env.MOD_VOTES || !env.VOTE_RATE_SECRET) return fail(503, "Voting is unavailable.");
  try {
    const voter = await voterOf(request, env);
    const statements = [env.MOD_VOTES.prepare("SELECT mod_id, likes, dislikes FROM mod_vote_totals WHERE likes > 0 OR dislikes > 0")];
    if (voter) statements.push(env.MOD_VOTES.prepare("SELECT mod_id, vote FROM mod_votes WHERE voter_id = ?").bind(voter));
    const [totals, mine] = await env.MOD_VOTES.batch(statements);
    return json({
      siteKey: env.TURNSTILE_SITE_KEY || null,
      totals: totals.results || [],
      votes: Object.fromEntries((mine?.results || []).map((row) => [row.mod_id, row.vote]))
    }, 200, "private, max-age=20");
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
    if (await hostedNetwork(request, env, context)) return fail(403, "Voting is not available over a VPN, proxy or hosting network.");
    const voter = await voterOf(request, env);
    if (!voter) return fail(403, "Voting is unavailable from this network.");
    if (await rateLimited(env, voter, context)) return fail(429, "Too many votes. Please try again later.");
    const body = await readBody(request);
    if (!body || typeof body.modId !== "string" || !VOTE_ID.test(body.modId) || !Number.isInteger(body.vote) || ![-1, 0, 1].includes(body.vote)) {
      return fail(400, "Invalid request.");
    }
    if (!(await voteTargetExists(context, body.modId))) return fail(404, "Not found.");
    if (!(await humanVerified(request, env, body.token))) return fail(403, "Verification failed. Please try again.");
    if (await globallyLimited(env, body.modId)) return fail(429, "Voting is busy right now. Please try again in a few minutes.");
    const write = body.vote === 0
      ? env.MOD_VOTES.prepare("DELETE FROM mod_votes WHERE mod_id = ? AND voter_id = ?").bind(body.modId, voter)
      : env.MOD_VOTES.prepare(
        "INSERT INTO mod_votes (mod_id, voter_id, vote) VALUES (?, ?, ?) ON CONFLICT (mod_id, voter_id) DO UPDATE SET vote = excluded.vote WHERE vote != excluded.vote"
      ).bind(body.modId, voter, body.vote);
    const [, totals] = await env.MOD_VOTES.batch([
      write,
      env.MOD_VOTES.prepare("SELECT likes, dislikes FROM mod_vote_totals WHERE mod_id = ?").bind(body.modId)
    ]);
    const row = totals.results?.[0];
    return json({ likes: Math.max(0, row?.likes || 0), dislikes: Math.max(0, row?.dislikes || 0), vote: body.vote });
  } catch {
    return fail(503, "Voting is unavailable.");
  }
}

export function onRequest() {
  return new Response(null, { status: 405, headers: { Allow: "GET, POST", "Cache-Control": "no-store" } });
}
