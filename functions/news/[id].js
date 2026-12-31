import { cached } from "../_lib/cache.js";
import { loadNews, renderPost } from "../_lib/news.js";
import { attribute, content, describe, staticPage } from "../_lib/page.js";

export async function onRequestGet(context) {
  const [page, posts] = await Promise.all([staticPage(context), cached(context, "news", loadNews, 60).catch(() => null)]);
  if (!posts?.length) return page;
  const post = posts.find((item) => item.id === context.params.id);
  if (!post) return staticPage(context, "/missing");
  const shell = page.ok ? page : await staticPage(context, `/news/${posts.at(-1).id}`);
  let parts;
  const rewriter = describe(`${post.title} | Voidstrap news`, post.body, `/news/${post.id}`)
    .on("[data-pictures]", { element: (element) => { parts = renderPost(post, posts, JSON.parse(decodeURIComponent(element.getAttribute("data-pictures")))); } })
    .on("[data-part]", { element: (element) => { content(parts[element.getAttribute("data-part")]).element(element); } });
  if (post.image) rewriter.on('meta[property="og:image"]', attribute("content", post.image));
  return rewriter.transform(shell);
}
