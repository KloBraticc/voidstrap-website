import { getFeatured } from "../_lib/featured.js";

const MAX_BYTES = 40 * 1024 * 1024;
const HEADERS = {
  "Content-Type": "video/webm",
  "Accept-Ranges": "bytes",
  "Cache-Control": "public, max-age=86400, immutable"
};

const fail = (status, headers = {}) => new Response(null, { status, headers: { "Cache-Control": "no-store", ...headers } });

function parseRange(header, size) {
  const match = /^bytes=(\d*)-(\d*)$/.exec(header.trim());
  if (!match || (!match[1] && !match[2])) return null;
  const start = match[1] ? Number(match[1]) : Math.max(0, size - Number(match[2]));
  const end = match[1] && match[2] ? Math.min(Number(match[2]), size - 1) : size - 1;
  return start <= end && start < size ? { start, end } : null;
}

function serve(bytes, range) {
  const size = bytes.byteLength;
  if (!range) return new Response(bytes, { headers: { ...HEADERS, "Content-Length": String(size) } });
  const part = parseRange(range, size);
  if (!part) return fail(416, { "Content-Range": `bytes */${size}` });
  const slice = bytes.subarray(part.start, part.end + 1);
  return new Response(slice, {
    status: 206,
    headers: { ...HEADERS, "Content-Length": String(slice.byteLength), "Content-Range": `bytes ${part.start}-${part.end}/${size}` }
  });
}

async function download(url) {
  const response = await fetch(url, { redirect: "manual", signal: AbortSignal.timeout(20000) });
  if (response.status !== 200 || Number(response.headers.get("Content-Length")) > MAX_BYTES) throw new Error("The trailer cannot be used");
  const bytes = new Uint8Array(await response.arrayBuffer());
  if (!bytes.byteLength || bytes.byteLength > MAX_BYTES) throw new Error("The trailer has an unusable size");
  return bytes;
}

export async function onRequestGet(context) {
  const id = new URL(context.request.url).searchParams.get("id") || "";
  if (!/^\d{1,20}$/.test(id)) return fail(400);
  const range = context.request.headers.get("Range");
  const store = await caches.open("voidstrap");
  const key = `https://voidstrapp.pages.dev/cache/video/${id}.webm`;
  const saved = await store.match(new Request(key, { headers: range ? { Range: range } : {} }));
  if (saved) return saved;
  try {
    const featured = await getFeatured(context);
    if (featured.videoId !== id) return fail(404);
    const bytes = await download(featured.video);
    context.waitUntil(store.put(key, serve(bytes)));
    return serve(bytes, range);
  } catch {
    return fail(502);
  }
}
