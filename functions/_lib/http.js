export const json = (data, status = 200, cache = "no-store") => Response.json(data, {
  status,
  headers: { "Cache-Control": cache, ...(cache === "no-store" ? { Vary: "*" } : {}) }
});

export const fail = (status, error) => json({ error }, status);

export async function getJson(url, { cacheTtl, token } = {}) {
  const response = await fetch(url, {
    headers: { Accept: "application/json", ...(token ? { Authorization: `Bearer ${token}` } : {}) },
    signal: AbortSignal.timeout(6000),
    ...(cacheTtl ? { cf: { cacheTtl, cacheEverything: true } } : {})
  });
  if (!response.ok) throw new Error(`${new URL(url).hostname} returned ${response.status}`);
  return response.json();
}

export function robloxImage(value) {
  const url = URL.parse(value);
  return url?.protocol === "https:" && url.hostname.endsWith(".rbxcdn.com") ? url.href : null;
}
