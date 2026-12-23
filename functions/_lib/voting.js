const MAX_BODY = 4096;
const RATE_LIMIT_PER_MINUTE = 20;
const RATE_LIMIT_PER_DAY = 300;
const TURNSTILE_VERIFY = "https://challenges.cloudflare.com/turnstile/v0/siteverify";
const HOSTING_ASNS = new Set([9009, 16509, 14618, 15169, 396982, 8075, 14061, 16276, 24940, 63949, 20473, 45102, 37963, 132203, 31898, 13335, 209242, 60068, 212238, 136787, 9002, 51167, 197540, 62240, 174, 3223, 49981, 206092, 40021, 46562, 53667, 36352, 55286, 19531, 393406, 202425, 213230, 210644, 141039, 147049, 44477, 207137, 39351, 62041, 25369, 42831, 211252, 49453, 57858, 48282, 35916, 29802, 8100, 23470, 54600, 30633, 32613, 26347, 46606, 11878, 7979, 199524, 39572, 43357, 34549, 200651, 207990, 16247, 50613, 33387, 23033, 51852, 60781, 28753, 16265, 12876, 24961, 47583, 8560, 3842, 54290, 22612, 25820, 29838, 398101, 399629]);
const HOSTING_ORG = /amazon|aws|google cloud|microsoft|azure|digitalocean|linode|akamai|vultr|choopa|ovh|hetzner|contabo|leaseweb|m247|datacamp|cdn77|packethub|tzulo|hostroyale|zenlayer|psychz|quadranet|colocrossing|hostinger|hostwinds|ionos|scaleway|alibaba|tencent|oracle|cloudflare|fastly|g-core|gcore|kamatera|servers\.com|serverion|worldstream|nforce|i3d|tefincom|nordvpn|expressvpn|surfshark|proton|mullvad|private internet access|cyberghost|ipvanish|windscribe|hide\.me|vpn|proxy|hosting|datacenter|data center|dedicated server|cloud/i;
const encoder = new TextEncoder();
const keyCache = new Map();

export const json = (data, status = 200, cache = "no-store") => Response.json(data, {
  status,
  headers: {
    "Cache-Control": cache,
    "X-Content-Type-Options": "nosniff",
    "Cross-Origin-Resource-Policy": "same-origin",
    ...(cache === "no-store" ? { "Vary": "*" } : {})
  }
});

export const fail = (status, error) => json({ error }, status);

function networkOf(ip) {
  if (!ip) return null;
  if (!ip.includes(":")) return /^\d{1,3}(\.\d{1,3}){3}$/.test(ip) ? ip : null;
  const [head, tail = ""] = ip.toLowerCase().split("::");
  const left = head ? head.split(":") : [];
  const right = tail ? tail.split(":") : [];
  if (left.length + right.length > 8 || [...left, ...right].some((part) => !/^[0-9a-f]{1,4}$/.test(part))) return null;
  const full = [...left, ...Array(8 - left.length - right.length).fill("0"), ...right];
  return full.slice(0, 3).map((part) => part.padStart(4, "0")).join(":") + ":" + full[3].padStart(4, "0").slice(0, 2) + "00::/56";
}

const ASN_LISTS = [
  "https://raw.githubusercontent.com/X4BNet/lists_vpn/main/input/datacenter/ASN.txt",
  "https://raw.githubusercontent.com/X4BNet/lists_vpn/main/input/vpn/ASN.txt"
];
const ASN_LIST_TTL = 6 * 3600000;
let listedAsns = null;
let listedAt = 0;

async function loadListedAsns(context) {
  if (listedAsns && Date.now() - listedAt < ASN_LIST_TTL) return listedAsns;
  try {
    const cache = typeof caches !== "undefined" ? caches.default : null;
    const key = new Request(new URL("/cache/asn-blocklist", context.request.url));
    let text = cache && await cache.match(key).then((r) => r?.text());
    if (!text) {
      const parts = await Promise.all(ASN_LISTS.map((url) => fetch(url, { signal: AbortSignal.timeout(4000), cf: { cacheTtl: 86400 } }).then((r) => (r.ok ? r.text() : ""))));
      text = parts.join(String.fromCharCode(10)).slice(0, 1000000);
      if (text.length > 100 && cache) context.waitUntil(cache.put(key, new Response(text, { headers: { "Cache-Control": "public, max-age=86400" } })));
    }
    const found = new Set(Array.from(text.matchAll(/^AS(\d{1,10})/gm), (m) => Number(m[1])));
    if (found.size > 50) {
      listedAsns = found;
      listedAt = Date.now();
    }
  } catch {}
  return listedAsns || new Set();
}

function extraAsns(env) {
  return new Set(String(env.EXTRA_BLOCKED_ASNS || "").split(/[\s,]+/).map(Number).filter((n) => Number.isInteger(n) && n > 0));
}

export async function hostedNetwork(request, env, context) {
  const cf = request.cf;
  if (!cf) return false;
  const asn = Number(cf.asn);
  if (HOSTING_ASNS.has(asn) || extraAsns(env).has(asn)) return true;
  if (typeof cf.asOrganization === "string" && HOSTING_ORG.test(cf.asOrganization)) return true;
  return (await loadListedAsns(context)).has(asn);
}

export async function hmac(secret, purpose, value) {
  let key = keyCache.get(secret);
  if (!key) {
    key = await crypto.subtle.importKey("raw", encoder.encode(secret), { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
    keyCache.set(secret, key);
  }
  const digest = await crypto.subtle.sign("HMAC", key, encoder.encode(`${purpose}\u0000${value}`));
  return Array.from(new Uint8Array(digest), (byte) => byte.toString(16).padStart(2, "0")).join("");
}

export async function voterOf(request, env, purpose = "voter") {
  const network = networkOf(request.headers.get("CF-Connecting-IP"));
  return network ? hmac(env.VOTE_RATE_SECRET, purpose, network) : null;
}

export async function readBody(request) {
  if (Number(request.headers.get("Content-Length") || 0) > MAX_BODY || !request.body) return null;
  const reader = request.body.getReader();
  const chunks = [];
  let size = 0;
  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;
    size += value.length;
    if (size > MAX_BODY) {
      await reader.cancel();
      return null;
    }
    chunks.push(value);
  }
  const bytes = new Uint8Array(size);
  let offset = 0;
  for (const chunk of chunks) {
    bytes.set(chunk, offset);
    offset += chunk.length;
  }
  try {
    const body = JSON.parse(new TextDecoder("utf-8", { fatal: true }).decode(bytes));
    return body && typeof body === "object" && !Array.isArray(body) ? body : null;
  } catch {
    return null;
  }
}

export function sameOrigin(request) {
  const origin = request.headers.get("Origin");
  const site = request.headers.get("Sec-Fetch-Site");
  return origin === new URL(request.url).origin && (!site || site === "same-origin");
}

export async function rateLimited(env, voter, context) {
  const now = Date.now();
  const minute = Math.floor(now / 60000);
  const day = Math.floor(now / 86400000);
  const row = await env.MOD_VOTES.prepare(
    "INSERT INTO mod_vote_limits (client_hash, minute, attempts, day, day_attempts) VALUES (?, ?, 1, ?, 1) " +
    "ON CONFLICT (client_hash) DO UPDATE SET " +
    "attempts = CASE WHEN minute = excluded.minute THEN attempts + 1 ELSE 1 END, " +
    "minute = excluded.minute, " +
    "day_attempts = CASE WHEN day = excluded.day THEN day_attempts + 1 ELSE 1 END, " +
    "day = excluded.day " +
    "RETURNING attempts, day_attempts"
  ).bind(voter, minute, day).first();
  if (Math.random() < 0.02) {
    context.waitUntil(env.MOD_VOTES.prepare("DELETE FROM mod_vote_limits WHERE day < ?").bind(day - 1).run().catch(() => {}));
  }
  return !row || row.attempts > RATE_LIMIT_PER_MINUTE || row.day_attempts > RATE_LIMIT_PER_DAY;
}

export async function humanVerified(request, env, token, action = "vote") {
  if (typeof token !== "string" || token.length < 20 || token.length > 2048) return false;
  const form = new FormData();
  form.append("secret", env.TURNSTILE_SECRET);
  form.append("response", token);
  form.append("remoteip", request.headers.get("CF-Connecting-IP") || "");
  form.append("idempotency_key", crypto.randomUUID());
  const response = await fetch(TURNSTILE_VERIFY, { method: "POST", body: form, signal: AbortSignal.timeout(5000) });
  if (!response.ok) return false;
  const result = await response.json();
  return result.success === true && result.action === action && result.hostname === new URL(request.url).hostname;
}

export const bump = (env, scope, window) => env.MOD_VOTES.prepare(
  "INSERT INTO mod_vote_global (scope, window, count) VALUES (?, ?, 1) " +
  "ON CONFLICT (scope) DO UPDATE SET count = CASE WHEN window = excluded.window THEN count + 1 ELSE 1 END, window = excluded.window " +
  "RETURNING count"
).bind(scope, window);
