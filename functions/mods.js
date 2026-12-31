import { cached } from "./_lib/cache.js";
import { loadLibrary, renderLibrary } from "./_lib/library.js";
import { attribute, content, staticPage } from "./_lib/page.js";

export async function onRequestGet(context) {
  const [page, library] = await Promise.all([staticPage(context), cached(context, "library", loadLibrary, 60).catch(() => null)]);
  if (!library?.mods.length) return page;
  const id = new URL(context.request.url).searchParams.get("mod");
  const mod = library.mods.find((item) => item.id === id);
  const rewriter = new HTMLRewriter().on("#library", content(renderLibrary(library, id)));
  if (!mod) return rewriter.transform(page);
  const title = `${mod.name} | Voidstrap mods`;
  const address = `https://voidstrapp.pages.dev/mods?mod=${encodeURIComponent(mod.id)}`;
  return rewriter
    .on("title", content(title))
    .on('meta[property="og:title"]', attribute("content", title))
    .on('meta[name="description"], meta[property="og:description"]', attribute("content", mod.description))
    .on('meta[property="og:url"]', attribute("content", address))
    .on('link[rel="canonical"]', attribute("href", address))
    .transform(page);
}
