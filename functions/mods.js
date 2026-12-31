import { cached } from "./_lib/cache.js";
import { loadLibrary, renderLibrary } from "./_lib/library.js";
import { content, describe, staticPage } from "./_lib/page.js";

export async function onRequestGet(context) {
  const [page, library] = await Promise.all([staticPage(context), cached(context, "library", loadLibrary, 60).catch(() => null)]);
  if (!library?.mods.length) return page;
  const id = new URL(context.request.url).searchParams.get("mod");
  const mod = library.mods.find((item) => item.id === id);
  const rewriter = mod ? describe(`${mod.name} | Voidstrap mods`, mod.description, `/mods?mod=${encodeURIComponent(mod.id)}`) : new HTMLRewriter();
  return rewriter.on("#library", content(renderLibrary(library, id))).transform(page);
}
