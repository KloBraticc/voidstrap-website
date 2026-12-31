import { Markup } from "./html.js";

export const attribute = (name, value) => ({ element: (element) => { element.setAttribute(name, value); } });

export const content = (value) => ({ element: (element) => { element.setInnerContent(String(value), { html: value instanceof Markup }); } });

export async function staticPage(context) {
  const { origin, pathname } = new URL(context.request.url);
  const page = await context.env.ASSETS.fetch(origin + pathname);
  const headers = new Headers(page.headers);
  headers.delete("ETag");
  headers.set("Cache-Control", "public, max-age=60");
  return new Response(page.body, { status: page.status, headers });
}
