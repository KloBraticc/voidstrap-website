import { cached } from "./_lib/cache.js";
import { loadNews, renderNews } from "./_lib/news.js";
import { content, staticPage } from "./_lib/page.js";

export async function onRequestGet(context) {
  const [page, posts] = await Promise.all([staticPage(context), cached(context, "news", loadNews, 60).catch(() => null)]);
  if (!posts?.length) return page;
  return new HTMLRewriter().on("#posts", {
    element(element) {
      const pictures = JSON.parse(decodeURIComponent(element.getAttribute("data-pictures")));
      element.removeAttribute("data-pictures");
      content(renderNews(posts, pictures)).element(element);
    }
  }).transform(page);
}
