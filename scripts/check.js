import assert from "node:assert/strict";
import { existsSync, globSync, readFileSync } from "node:fs";
import { DatabaseSync } from "node:sqlite";
import { onRequest as guard } from "../functions/_middleware.js";
import * as gameOfTheMonth from "../functions/api/game-of-the-month.js";
import * as modVotes from "../functions/api/mod-votes.js";
import { readNotes, renderReleases } from "../functions/_lib/changelog.js";
import { parse } from "../functions/_lib/invite.js";
import { renderNews, renderPost } from "../functions/_lib/news.js";
import { hmac } from "../functions/_lib/voting.js";

const SITE = "https://voidstrapp.pages.dev";
const BROWSER = { "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/143.0.0.0 Safari/537.36", "Accept-Language": "en" };
const APP = { "User-Agent": "Voidstrap/2.0.0.0" };
const SUBMIT = { ...BROWSER, Origin: SITE, "Content-Type": "application/json", "Sec-Fetch-Mode": "cors", "Sec-Fetch-Site": "same-origin" };
const MOD = "1/example";
const GAME = { id: 7, rootPlaceId: 70, name: "Example", visits: 100000 };
const RIVAL = { id: 8, rootPlaceId: 80, name: "Rival", visits: 90000 };

const read = (path) => readFileSync(path, "utf8");

function checkPages() {
  const pages = globSync("dist/**/*.html").map((path) => path.replaceAll("\\", "/"));
  for (const name of ["index", "mods", "news", "changelog", "vote", "vote/done", "join", "404"]) assert(pages.includes(`dist/${name}.html`), `${name} was not built`);
  assert(pages.some((page) => page.startsWith("dist/news/")), "No news post was built, the feed could not be loaded");
  assert(read("dist/changelog.html").includes('class="release'), "The changelog is empty, the releases could not be loaded");
  const routes = JSON.parse(read("dist/_routes.json")).include;
  const redirects = read("dist/_redirects").trim().split(/\r?\n/).map((line) => line.split(/\s+/));
  const resolves = (path) => path === "/" || redirects.some(([from]) => from === path) || ["", ".html"].some((end) => existsSync(`dist${path}${end}`));
  for (const page of pages) {
    const html = read(page);
    assert.match(html, /http-equiv="content-security-policy"[^>]*default-src 'none'/, `${page} has no content security policy`);
    assert.doesNotMatch(html, /<[^>]+\son\w+=/i, `${page} has an inline event handler`);
    assert.doesNotMatch(html, /og:image/, `${page} has a picture in its link preview`);
    for (const [, path] of html.matchAll(/(?:href|src)="(\/[^"#?]*)/g)) assert(resolves(path), `${page} links to ${path}, which does not exist`);
  }
  for (const [from, to] of redirects) assert(resolves(to), `${from} redirects to ${to}, which does not exist`);
  for (const route of routes) assert(existsSync(`functions${route.replace("/*", "")}.js`) || existsSync(`functions${route.replace("/*", "")}`), `${route} has no function`);
  for (const line of read("dist/_headers").split(/\r?\n/)) assert(line.length <= 2000, "A header is longer than Cloudflare allows");
}

class Statement {
  constructor(database, sql, values = []) { Object.assign(this, { database, sql, values }); }
  bind(...values) { return new Statement(this.database, this.sql, values); }
  async all() { return { results: this.database.prepare(this.sql).all(...this.values) }; }
  async run() { return this.all(); }
  async first() { return (await this.all()).results[0] ?? null; }
}

function createApi() {
  const database = new DatabaseSync(":memory:");
  for (const file of globSync("migrations/*.sql").sort()) database.exec(read(file));
  const binding = {
    prepare: (sql) => new Statement(database, sql),
    batch: async (statements) => {
      const results = [];
      for (const statement of statements) results.push(await statement.all());
      return results;
    }
  };
  const env = { MOD_VOTES: binding, VOTE_RATE_SECRET: "check", TURNSTILE_SITE_KEY: "site-key", TURNSTILE_SECRET: "secret" };
  const routes = { "/api/mod-votes": modVotes, "/api/game-of-the-month": gameOfTheMonth };
  const call = async (path, { method = "GET", headers = APP, ip = "203.0.113.1", body } = {}) => {
    const request = new Request(SITE + path, { method, headers: { ...headers, "CF-Connecting-IP": ip }, body: body && JSON.stringify(body) });
    const context = { request, env, waitUntil: () => {} };
    const handler = routes[new URL(request.url).pathname];
    const response = await guard({ ...context, next: () => handler[method === "POST" ? "onRequestPost" : "onRequestGet"](context) });
    return { status: response.status, headers: response.headers, data: await response.json() };
  };
  return { call, database };
}

function fakeServices(verdict) {
  const answers = [
    ["voidstrap-mods-library", { commit: "main", mods: [{ id: MOD, name: "example" }, { id: "1/blocked", name: "blocked" }], blocked: [{ id: "1/blocked" }] }],
    ["VoidstrapNews-", { posts: [{ id: "2026-01-01-example", date: "2026-01-01", title: "Example" }] }],
    ["get-sort-content", { games: [{ universeId: GAME.id }] }],
    ["games.roblox.com/v1/games?", { data: [GAME, RIVAL] }],
    ["games/icons", { data: [{ targetId: GAME.id, state: "Completed", imageUrl: "https://tr.rbxcdn.com/icon" }] }],
    ["siteverify", verdict]
  ];
  globalThis.fetch = async (url) => Response.json(answers.find(([part]) => String(url).includes(part))?.[1] ?? {});
  globalThis.caches = { open: async () => ({ match: async () => undefined, put: async () => {} }) };
}

async function checkApi() {
  const verdict = { success: true, action: "vote", hostname: new URL(SITE).hostname };
  const token = "a".repeat(40);
  fakeServices(verdict);
  const { call, database } = createApi();

  const votes = await call("/api/mod-votes");
  assert.equal(votes.status, 200);
  assert.match(votes.headers.get("Content-Type"), /^application\/json/);
  assert.deepEqual(votes.data, { siteKey: "site-key", totals: [], votes: {} });
  assert.equal((await call("/api/mod-votes", { headers: { "User-Agent": "curl/8.0" } })).status, 403);
  assert.equal((await call("/api/featured", { headers: APP })).status, 403);

  const submit = (path, body, ip, headers = SUBMIT) => call(path, { method: "POST", headers, body: { token, ...body }, ip });
  assert.deepEqual((await submit("/api/mod-votes", { modId: MOD, vote: 1 }, "203.0.113.2")).data, { likes: 1, dislikes: 0, vote: 1 });
  assert.deepEqual((await submit("/api/mod-votes", { modId: MOD, vote: -1 }, "203.0.113.2")).data, { likes: 0, dislikes: 1, vote: -1 });
  assert.deepEqual((await submit("/api/mod-votes", { modId: "news/2026-01-01-example", vote: 1 }, "203.0.113.3")).data, { likes: 1, dislikes: 0, vote: 1 });
  assert.deepEqual((await call("/api/mod-votes", { ip: "203.0.113.2" })).data.votes, { [MOD]: -1 });
  assert.equal((await submit("/api/mod-votes", { modId: "1/blocked", vote: 1 }, "203.0.113.4")).status, 404);
  assert.equal((await submit("/api/mod-votes", { modId: MOD, vote: 5 }, "203.0.113.4")).status, 400);
  assert.equal((await submit("/api/mod-votes", { modId: MOD, vote: 1 }, "203.0.113.4", { ...SUBMIT, Origin: "https://example.com" })).status, 403);
  assert.equal((await submit("/api/mod-votes", { modId: MOD, vote: 1 }, "203.0.113.4", { ...SUBMIT, "Sec-Fetch-Site": "cross-site" })).status, 403);
  verdict.success = false;
  assert.equal((await submit("/api/mod-votes", { modId: MOD, vote: 1 }, "203.0.113.4")).status, 403);
  Object.assign(verdict, { success: true, action: "gotm" });

  const realNow = Date.now;
  Date.now = () => Date.UTC(2099, 5, 10);
  const month = await call("/api/game-of-the-month");
  assert.deepEqual(Object.keys(month.data), ["now", "month", "locked", "closesAt", "resetsAt", "minVisits", "siteKey", "mine", "picked", "winner", "games"]);
  assert.deepEqual(month.data.games, [{ id: 7, placeId: 70, name: "Example", visits: 100000, votes: 0, icon: "https://tr.rbxcdn.com/icon" }]);
  const vote = await submit("/api/game-of-the-month", { universeId: GAME.id }, "203.0.113.5");
  assert.deepEqual(vote.data, { universeId: GAME.id, votes: 1 });
  assert.match(vote.headers.get("Set-Cookie"), /^__Host-gotm=2099-06\.7\.[0-9a-f]{64}; Path=\/; Secure; HttpOnly; SameSite=Strict/);
  assert.equal((await submit("/api/game-of-the-month", { universeId: GAME.id }, "203.0.113.5")).status, 409);
  assert.equal((await call("/api/game-of-the-month", { ip: "203.0.113.5" })).data.mine, GAME.id);
  Date.now = () => Date.UTC(2099, 5, 29, 12);
  const locked = await call("/api/game-of-the-month");
  assert.equal(locked.data.locked, true);
  assert.equal(locked.data.winner.name, "Example");
  assert.equal((await submit("/api/game-of-the-month", { universeId: GAME.id }, "203.0.113.6")).status, 423);

  const voteFor = (game, ip) => submit("/api/game-of-the-month", { universeId: game.id }, ip);
  Date.now = () => Date.UTC(2099, 6, 10);
  const cooldown = await call("/api/game-of-the-month");
  assert.deepEqual(Object.keys(cooldown.data), Object.keys(month.data));
  assert.equal(cooldown.data.winner.id, GAME.id);
  assert.deepEqual(cooldown.data.games, [], "Last month's winner is still listed");
  assert.equal((await voteFor(GAME, "203.0.113.10")).status, 422);
  const receipt = async (id) => ({ Cookie: `__Host-gotm=2099-07.${id}.${await hmac("check", "gotm-receipt", `2099-07.${id}`)}` });
  assert.equal((await call("/api/game-of-the-month", { headers: { ...APP, ...await receipt(GAME.id) } })).data.mine, null, "A vote for the resting winner still counts as used");
  assert.equal((await call("/api/game-of-the-month", { headers: { ...APP, ...await receipt(RIVAL.id) } })).data.mine, RIVAL.id);
  assert.equal((await submit("/api/game-of-the-month", { universeId: RIVAL.id }, "203.0.113.12", { ...SUBMIT, ...await receipt(RIVAL.id) })).status, 409);
  assert.deepEqual((await submit("/api/game-of-the-month", { universeId: RIVAL.id }, "203.0.113.10", { ...SUBMIT, ...await receipt(GAME.id) })).data, { universeId: RIVAL.id, votes: 1 });
  const early = database.prepare("INSERT INTO gotm_votes (month, voter_id, universe_id) VALUES ('2099-07', ?, ?)");
  for (const voter of ["a", "b", "c"]) early.run(voter, GAME.id);
  Date.now = () => Date.UTC(2099, 6, 11);
  assert.deepEqual((await call("/api/game-of-the-month")).data.games.map((game) => [game.id, game.votes]), [[RIVAL.id, 1]]);
  Date.now = () => Date.UTC(2099, 6, 30, 12);
  assert.equal((await call("/api/game-of-the-month")).data.winner.id, RIVAL.id, "A game won twice in a row");
  Date.now = () => Date.UTC(2099, 7, 10);
  const returned = await call("/api/game-of-the-month");
  assert.equal(returned.data.winner.id, RIVAL.id);
  assert.deepEqual(returned.data.games.map((game) => game.id), [GAME.id]);
  assert.equal((await voteFor(RIVAL, "203.0.113.11")).status, 422);
  assert.equal((await voteFor(GAME, "203.0.113.11")).status, 200);
  Date.now = () => Date.UTC(2099, 7, 30, 12);
  assert.equal((await call("/api/game-of-the-month")).data.winner.id, GAME.id, "A past winner could not win again");
  Date.now = () => Date.UTC(2099, 9, 10);
  const quiet = await call("/api/game-of-the-month");
  assert.equal(quiet.data.winner, null);
  assert.deepEqual(quiet.data.games.map((game) => game.id), [GAME.id]);
  Date.now = realNow;

  const visit = (path) => guard({ request: new Request(SITE + path, { headers: { ...BROWSER, "CF-Connecting-IP": "203.0.113.7" } }), next: () => new Response("") });
  const post = await visit(`/news/${"a".repeat(100)}`);
  assert.equal(post.status, 200);
  assert.equal(post.headers.has("X-Robots-Tag"), false);
  assert.equal((await visit("/wrapped/2026/1")).headers.get("X-Robots-Tag"), "noindex");

  const burst = await Promise.all(Array.from({ length: 60 }, () => call("/api/mod-votes", { ip: "203.0.113.9" })));
  assert.equal(burst.filter((response) => response.status === 200).length, 40);
  assert(Number(burst.at(-1).headers.get("Retry-After")) > 0);
}

function checkText() {
  const invite = (query) => parse(new URL(`${SITE}/join?${query}`));
  assert.equal(invite("placeId=123").deeplink, "roblox://experiences/start?placeId=123");
  assert.equal(invite("placeId=0"), null);
  assert.equal(invite("placeId=1&accessCode=00000000-0000-0000-0000-00000000000A").kind, "private");
  assert(!invite("placeId=1&launchData=%26gameInstanceId%3D1").deeplink.includes("&gameInstanceId"));
  const post = { id: "a", title: "<script>", body: "\"'&", date: "", image: "", links: [] };
  assert(!String(renderNews([post], {}, 1)).includes("<script>"));
  assert(!Object.values(renderPost(post, [post], {})).join("").includes("<script>"));
  const body = "Hello\n\n## Added\n\n### Sound\n\nA new tab:\n\n- One\n- Two\n\n## Fixed\n\n### Sound\n\n- **Loud** <script>\n\n## Links\n\n- Hidden";
  const notes = readNotes(body);
  assert.equal(notes.intro[0].text, "Hello");
  assert.deepEqual(notes.groups.map(([title, changes]) => [title, ...changes.map(({ kind }) => kind)]), [["Sound", "feature", "fix"]]);
  const changelog = String(renderReleases([{ id: "v1", version: "1", url: SITE, date: "2026-01-01", body }], 1));
  assert(changelog.includes("<b>Loud</b> &lt;script&gt;") && !changelog.includes("Hidden"));
}

checkPages();
checkText();
await checkApi();
console.log("All checks passed");
