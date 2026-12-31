const STORE = "voidstrap";
const KEEP_SECONDS = 86400;
const RETRY_SECONDS = 30;
const PATIENCE_MS = 200;
const PATIENT_AFTER_SECONDS = 600;
const MAX_ITEMS = 500;
const memory = new Map();

const keyOf = (name) => `https://voidstrapp.pages.dev/cache/${encodeURIComponent(name)}`;

function remember(name, item) {
  memory.delete(name);
  if (memory.size >= MAX_ITEMS) memory.delete(memory.keys().next().value);
  memory.set(name, item);
}

async function restore(name) {
  const saved = await (await caches.open(STORE)).match(keyOf(name));
  return saved?.json();
}

async function store(name, item) {
  const body = Response.json(item, { headers: { "Cache-Control": `public, max-age=${KEEP_SECONDS}` } });
  await (await caches.open(STORE)).put(keyOf(name), body);
}

export async function cached(context, name, load, seconds) {
  const now = Date.now() / 1000;
  let item = memory.get(name);
  if (!(item?.next > now)) {
    const saved = await restore(name).catch(() => undefined);
    if (saved && !(item?.next >= saved.next)) remember(name, item = saved);
  }
  const old = item?.value;
  if (item?.next > now) {
    if (old === undefined) throw new Error(`${name} is unavailable`);
    return old;
  }
  if (old !== undefined) remember(name, { value: old, next: now + RETRY_SECONDS });
  const refresh = load().then((value) => {
    const fresh = { value, next: now + seconds };
    remember(name, fresh);
    context.waitUntil(store(name, fresh).catch(() => {}));
    return value;
  }, (error) => {
    remember(name, { value: old, next: now + RETRY_SECONDS });
    throw error;
  });
  if (old === undefined) return refresh;
  const settled = refresh.catch(() => old);
  context.waitUntil(settled);
  if (now - item.next < PATIENT_AFTER_SECONDS) return old;
  return Promise.race([settled, new Promise((resolve) => setTimeout(resolve, PATIENCE_MS, old))]);
}
