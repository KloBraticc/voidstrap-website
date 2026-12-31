import { html, icon } from "./_lib/html.js";
import { count, findGame, parse, SITE } from "./_lib/invite.js";
import { attribute, content, staticPage } from "./_lib/page.js";

const LABELS = {
  server: ["Live server", "Join my server"],
  private: ["Private server", "Join my private server"],
  game: ["", "Play with me"]
};

const small = (picture) => picture.replace("/Image/Png/", "/Image/Webp/");

function describe(game, action, name) {
  const summary = (game?.description || "").replace(/\s+/g, " ").trim();
  if (summary) return summary.length > 340 ? `${summary.slice(0, 339).trimEnd()}…` : summary;
  return [`${action} in ${name} on Roblox.`, game && `${count(game.playing)} playing right now.`, "Opens straight in Voidstrap."].filter(Boolean).join(" ");
}

const card = (invite, game, name) => html`
<p class="eyebrow">You were invited to</p>
<div class="featured">
  ${game?.thumb && html`<img class="poster" src="${small(game.thumb)}" alt="" width="768" height="432" fetchpriority="high" draggable="false">`}
  <div class="shade"></div>
  <div class="info">
    <div class="pills">
      ${LABELS[invite.kind][0] && html`<span class="pill">${invite.kind === "server" && html`<i class="dot"></i>`}${LABELS[invite.kind][0]}</span>`}
      ${(game?.genres || []).map((genre) => html`<span class="pill">${genre}</span>`)}
    </div>
    <div class="title">
      ${game?.icon && html`<img src="${small(game.icon)}" alt="" width="58" height="58" draggable="false">`}
      <div><h1>${name}</h1>${game?.creator && html`<span class="by">by ${game.creator}</span>`}</div>
    </div>
    ${game && html`<div class="stats"><span>${icon("players")}${count(game.playing)} playing</span><span><i class="dot"></i>${count(game.visits)} visits</span></div>`}
    <div class="actions">
      <a class="play" id="play" href="${invite.deeplink}">${icon("play")}${LABELS[invite.kind][1]}</a>
      <a class="open" href="https://www.roblox.com/games/${invite.placeId}" rel="noopener noreferrer" aria-label="View game page">${icon("external")}</a>
    </div>
  </div>
</div>
<div class="foot">
  <p id="hint" role="status">Don't have Voidstrap yet?</p>
  <a class="btn chip" href="https://github.com/KloBraticc/Voidstrap/releases/latest" rel="noopener noreferrer">${icon("download")}Download Voidstrap</a>
</div>`;

export async function onRequestGet(context) {
  const url = new URL(context.request.url);
  const invite = parse(url);
  const [page, game] = await Promise.all([staticPage(context), invite && findGame(context, invite.placeId)]);
  page.headers.set("Cache-Control", "no-store");
  if (!invite) return new Response(page.body, { status: 400, headers: page.headers });
  const name = game?.name || `Place ${invite.placeId}`;
  const [kind, action] = LABELS[invite.kind];
  const title = `${action} in ${name}`;
  const description = describe(game, action, name);
  const image = game?.thumb || game?.icon;
  const address = `${SITE}/join${url.search}`;
  const oembed = new URLSearchParams({ placeId: invite.placeId, ...(game ? { creator: game.creator, playing: game.playing, visits: game.visits } : {}) });
  return new HTMLRewriter()
    .on("title", content(`${title} | Voidstrap`))
    .on('meta[name="description"], meta[property="og:description"]', attribute("content", description))
    .on('meta[property="og:title"]', attribute("content", title))
    .on('meta[property="og:url"]', attribute("content", address))
    .on('link[rel="canonical"]', attribute("href", address))
    .on('meta[name="twitter:card"]', { element: (element) => { if (image) element.replace(String(html`<meta property="og:image" content="${image}"><meta property="og:image:alt" content="${name}"><meta name="twitter:card" content="summary_large_image">`), { html: true }); } })
    .on('meta[property="og:site_name"]', attribute("content", ["Voidstrap", kind, (game?.genres || []).join(" · ")].filter(Boolean).join("  •  ")))
    .on('meta[name="theme-color"]', attribute("content", game?.color || "#a77bff"))
    .on("head", { element: (element) => { element.append(String(html`<link rel="alternate" type="application/json+oembed" href="${SITE}/oembed?${oembed}">`), { html: true }); } })
    .on("#invite", content(card(invite, game, name)))
    .transform(page);
}
