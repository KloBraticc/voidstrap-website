import { Markup } from "./html.js";

export const SITE = "https://voidstrapp.pages.dev";

export const attribute = (name, value) => ({ element: (element) => { element.setAttribute(name, value); } });

export const content = (value) => ({ element: (element) => { element.setInnerContent(String(value), { html: value instanceof Markup }); } });

export async function staticPage(context, path = new URL(context.request.url).pathname) {
  const page = await context.env.ASSETS.fetch(new URL(path, context.request.url));
  const headers = new Headers(page.headers);
  headers.delete("ETag");
  headers.set("Cache-Control", "public, max-age=60");
  return new Response(page.body, { status: page.status, headers });
}

export const describe = (title, description, path) => new HTMLRewriter()
  .on("title", content(title))
  .on('meta[property="og:title"]', attribute("content", title))
  .on('meta[name="description"], meta[property="og:description"]', attribute("content", description))
  .on('meta[property="og:url"]', attribute("content", SITE + path))
  .on('link[rel="canonical"]', attribute("href", SITE + path));
