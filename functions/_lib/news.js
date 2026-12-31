import { html, icon, renderVotes } from "./html.js";
import { getJson } from "./http.js";
import { SITE } from "./page.js";

const FEED = "https://raw.githubusercontent.com/KloBraticc/VoidstrapNews-/main/feed.json";
const HOSTED = "https://raw.githubusercontent.com/";
const AUTHOR = "KloBratic";
const POST_ID = /^[a-z0-9][a-z0-9-]{0,99}$/;
const MAX_POSTS = 500;
const SCENES = 10;
const DAY_MS = 86400000;
const UNITS = [["year", 365], ["month", 30], ["day", 1]];

const text = (value) => (typeof value === "string" ? value.trim() : "");
const secure = (value) => URL.parse(value)?.protocol === "https:";

export async function loadNews() {
  const feed = await getJson(FEED);
  if (!Array.isArray(feed?.posts)) throw new Error("The news feed has no posts");
  const seen = new Set();
  return feed.posts
    .filter((post) => POST_ID.test(post?.id) && text(post.title) && !seen.has(post.id) && seen.add(post.id))
    .slice(0, MAX_POSTS)
    .map((post) => ({
      id: post.id,
      title: text(post.title),
      body: text(post.body),
      date: /^\d{4}-\d{2}-\d{2}$/.test(post.date) && Date.parse(post.date) ? post.date : "",
      image: secure(post.image) ? post.image : "",
      links: (Array.isArray(post.links) ? post.links : []).filter((link) => text(link?.label) && secure(link.url)).map((link) => ({ label: text(link.label), url: link.url }))
    }));
}

const dates = new Intl.DateTimeFormat("en", { dateStyle: "long", timeZone: "UTC" });
const relative = new Intl.RelativeTimeFormat("en", { numeric: "auto" });

const kindOf = ({ title }) => (/^version \d|\bis out$/i.test(title) ? "release" : "announcement");

function age(date) {
  const days = Math.max(0, Math.floor((Date.now() - Date.parse(date)) / DAY_MS));
  const [unit, length] = UNITS.find(([, size]) => days >= size) || UNITS.at(-1);
  return relative.format(-Math.floor(days / length), unit);
}

function scene(post, posts, pictures, eager) {
  const ready = pictures[post.image];
  if (!ready && !post.image.startsWith(HOSTED)) return html`<div class="scene scene-${(posts.length - posts.indexOf(post)) % SCENES}"></div>`;
  const size = ready && html` width="${ready.width}" height="${ready.height}"`;
  return html`<div class="scene"><img src="${ready?.src || post.image}" alt=""${size} ${eager ? html`fetchpriority="high"` : html`loading="lazy"`} decoding="async" draggable="false"></div>`;
}

const renderCard = (post, posts, pictures, { eager, hidden } = {}) => html`
<a class="post" id="${post.id}" href="/news/${post.id}" data-kind="${kindOf(post)}"${hidden && html` hidden`}>
  ${scene(post, posts, pictures, eager)}
  <span class="kind">${kindOf(post)}</span>
  <h2>${post.title}</h2>
  ${post.date && html`<time datetime="${post.date}">${age(post.date)}</time>`}
  <span class="author">${AUTHOR}</span>
  ${icon("arrow")}
</a>`;

export const renderNews = (posts, pictures, size) => (posts.length
  ? html`${posts.map((post, index) => renderCard(post, posts, pictures, { eager: index === 0, hidden: index >= size }))}`
  : html`<p class="note">The news could not be loaded right now. <a href="https://github.com/KloBraticc/VoidstrapNews-" rel="noopener noreferrer">Read it on GitHub</a>.</p>`);

export function renderPost(post, posts, pictures) {
  const address = encodeURIComponent(`${SITE}/news/${post.id}`);
  return {
    cover: html`
${scene(post, posts, pictures, true)}
<div data-open-each>
  <p class="kind">${kindOf(post)}</p>
  <h1>${post.title}</h1>
  <p>Written by ${AUTHOR}</p>
</div>`,
    text: html`
${post.body && html`<p>${post.body}</p>`}
<footer>
  ${renderVotes(`news/${post.id}`)}
  ${post.links.map((link) => html`<a href="${link.url}" rel="noopener noreferrer">${icon("external")}${link.label}</a>`)}
</footer>`,
    facts: html`
${post.date && html`<p>${icon("clock")}<time datetime="${post.date}">${dates.format(new Date(post.date))}</time></p>`}
<p class="share">
  <a href="https://x.com/intent/post?text=${encodeURIComponent(post.title)}&url=${address}" rel="noopener noreferrer" aria-label="Share on X">${icon("x")}</a>
  <a href="https://www.facebook.com/sharer/sharer.php?u=${address}" rel="noopener noreferrer" aria-label="Share on Facebook">${icon("facebook")}</a>
  <button type="button" id="copy" aria-label="Copy the link">${icon("link")}</button>
</p>`,
    more: html`${posts.filter((item) => item !== post).slice(0, 3).map((item) => renderCard(item, posts, pictures))}`
  };
}
