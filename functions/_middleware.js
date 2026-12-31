import { networkOf } from "./_lib/network.js";
import { fail } from "./_lib/http.js";

const MINUTE_MS = 60000;
const BAN_MS = 15 * MINUTE_MS;
const BAN_AFTER = 5;
const CLIENT_LIMIT = 150;
const MAX_CLIENTS = 200000;
const API_LIMITS = {
  "GET /api/mod-votes": 40,
  "POST /api/mod-votes": 20,
  "GET /api/game-of-the-month": 40,
  "POST /api/game-of-the-month": 10,
  "GET /api/featured": 30,
  "GET /api/video": 120,
  "GET /api/join": 60
};
const APP_ROUTES = new Set(["GET /api/mod-votes", "GET /api/game-of-the-month"]);
const PAGE_LIMIT = 90;
const INDEXED = /^\/(mods|news(\/[a-z0-9-]+)?)$/;
const APP_AGENT = /^Voidstrap\/[0-9.]{1,20}$/;
const BOT_AGENT = /bot|crawl|spider|slurp|curl|wget|python|httpie|httpx|aiohttp|requests|urllib|libwww|java\/|okhttp|go-http|node-fetch|axios|undici|got|postman|insomnia|scrapy|headless|phantom|selenium|puppeteer|playwright|electron|semrush|ahrefs|mj12|dotbot|petal|bytespider|gptbot|ccbot|claudebot|perplexity|zgrab|masscan|nmap|nikto|sqlmap|nuclei|burp|zap/i;
const HEADERS = {
  "Content-Security-Policy": "default-src 'none'; base-uri 'none'; form-action 'none'; frame-ancestors 'none'",
  "Cross-Origin-Resource-Policy": "same-origin",
  "Referrer-Policy": "no-referrer",
  "Strict-Transport-Security": "max-age=63072000; includeSubDomains; preload",
  "X-Content-Type-Options": "nosniff",
  "X-Frame-Options": "DENY"
};

const banned = new Map();
let counts = new Map();
let minute = 0;

function deny(status, retry) {
  const response = fail(status, status === 429 ? "Too many requests. Please slow down." : "Request blocked.");
  if (retry) response.headers.set("Retry-After", String(retry));
  return response;
}

function hit(key) {
  const count = (counts.get(key) || 0) + 1;
  if (count > 1 || counts.size < MAX_CLIENTS) counts.set(key, count);
  return count;
}

function waitFor(client, route, limit, now) {
  const current = Math.floor(now / MINUTE_MS);
  if (current !== minute) {
    minute = current;
    counts = new Map();
    for (const [key, until] of banned) if (until <= now) banned.delete(key);
  }
  const until = banned.get(client);
  if (until > now) return Math.ceil((until - now) / 1000);
  const over = Math.max(hit(client) - CLIENT_LIMIT, hit(`${route} ${client}`) - limit);
  if (over <= 0) return 0;
  if (over >= BAN_AFTER && route.includes("/api/") && banned.size < MAX_CLIENTS) banned.set(client, now + BAN_MS);
  return Math.ceil(((minute + 1) * MINUTE_MS - now) / 1000);
}

function fromBrowser(request) {
  const agent = request.headers.get("User-Agent") || "";
  return agent.length >= 20 && agent.length <= 512 && agent.startsWith("Mozilla/5.0 ") && !BOT_AGENT.test(agent) && request.headers.has("Accept-Language");
}

function refusal(request, path) {
  const url = new URL(request.url);
  const method = request.method === "HEAD" ? "GET" : request.method;
  const api = path.startsWith("/api/");
  const route = api ? `${method} ${path}` : `${method} /${path.split("/")[1]}`;
  const limit = api ? API_LIMITS[route] : method === "GET" ? PAGE_LIMIT : 0;
  if (!limit) return deny(method === "GET" || method === "POST" ? 404 : 405);
  if (url.search.length > (api ? 256 : 2048) || path.length > (api ? 64 : 128) || (request.headers.get("Cookie") || "").length > 4096) return deny(400);
  if (api && !fromBrowser(request) && !(APP_ROUTES.has(route) && APP_AGENT.test(request.headers.get("User-Agent") || ""))) return deny(403);
  if (method === "POST" && (request.headers.get("Sec-Fetch-Mode") !== "cors" || request.headers.get("Sec-Fetch-Site") !== "same-origin")) return deny(403);
  const client = networkOf(request);
  if (!client) return deny(403);
  const retry = waitFor(client, route, limit, Date.now());
  return retry ? deny(429, retry) : null;
}

export async function onRequest(context) {
  const path = new URL(context.request.url).pathname.replace(/\/+$/, "");
  const response = refusal(context.request, path) || await context.next();
  const headers = new Headers(response.headers);
  for (const [name, value] of Object.entries(HEADERS)) if (!headers.has(name)) headers.set(name, value);
  if (!INDEXED.test(path) || !response.ok) headers.set("X-Robots-Tag", "noindex");
  return new Response(response.body, { status: response.status, statusText: response.statusText, headers });
}
