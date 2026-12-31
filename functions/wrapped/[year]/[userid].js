import { html } from "../../_lib/html.js";
import { SITE } from "../../_lib/invite.js";
import { readWrapped } from "../../_lib/wrapped.js";

const HEADERS = {
  "Content-Type": "text/html; charset=utf-8",
  "Cache-Control": "public, max-age=300",
  "Content-Security-Policy": "default-src 'none'; style-src 'unsafe-inline'; base-uri 'none'; form-action 'none'; frame-ancestors 'none'",
  Vary: "Sec-Fetch-Dest"
};

export async function onRequestGet(context) {
  if (context.request.headers.get("Sec-Fetch-Dest") === "document") return new Response(null, { status: 302, headers: { Location: "/", Vary: "Sec-Fetch-Dest" } });
  const wrapped = await readWrapped(context);
  const title = `${wrapped.displayName} (@${wrapped.name}) | Voidstrap Wrapped ${wrapped.year}`;
  const description = [
    wrapped.created && `Joined ${new Date(wrapped.created).getUTCFullYear()}`,
    `${wrapped.badges.toLocaleString("en-US")} Badges`,
    `${wrapped.friends} Friends`,
    `${wrapped.groups} Groups`
  ].filter(Boolean).join(" • ");
  const page = `${SITE}/wrapped/${wrapped.year}/${wrapped.id}`;
  return new Response(String(html`<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <title>${title}</title>
  <meta name="theme-color" content="#a855f7" />
  <meta property="og:type" content="website" />
  <meta property="og:site_name" content="Voidstrap Wrapped ${wrapped.year}" />
  <meta property="og:url" content="${page + wrapped.search}" />
  <meta property="og:title" content="${title}" />
  <meta property="og:description" content="${description}" />
  <meta property="og:image" content="${page}/card.png${wrapped.search}" />
  <meta name="twitter:card" content="summary_large_image" />
  <meta name="twitter:title" content="${title}" />
  <meta name="twitter:description" content="${description}" />
  <meta name="twitter:image" content="${page}/card.png${wrapped.search}" />
</head>
<body style="background:#040108;color:#f7f0ff;font-family:sans-serif;display:flex;align-items:center;justify-content:center;height:100vh;margin:0;">
  <a href="${SITE}/" style="color:#c074ff;">Continue to Voidstrap</a>
</body>
</html>`), { headers: HEADERS });
}
