import { html, renderVotes } from "./html.js";
import { getJson } from "./http.js";

const FEED = "https://raw.githubusercontent.com/KloBraticc/VoidstrapNews-/main/feed.json";
const POST_ID = /^[a-z0-9][a-z0-9-]{0,99}$/;
const MAX_POSTS = 500;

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
const HOSTED = "https://raw.githubusercontent.com/";

function picture({ image }, pictures, first) {
  const ready = pictures[image];
  if (!ready && !image.startsWith(HOSTED)) return null;
  const size = ready && html` width="${ready.width}" height="${ready.height}"`;
  return html`<img src="${ready?.src || image}" alt=""${size} ${first ? html`fetchpriority="high"` : html`loading="lazy"`} decoding="async" draggable="false">`;
}

export const renderNews = (posts, pictures = {}) => (posts.length ? html`${posts.map((post, index) => html`
<article class="post" id="${post.id}">
  ${picture(post, pictures, index === 0)}
  <div class="text">
    ${post.date && html`<time datetime="${post.date}">${dates.format(new Date(post.date))}</time>`}
    <h2><a href="#${post.id}">${post.title}</a></h2>
    ${post.body && html`<p>${post.body}</p>`}
    <div class="actions">
      ${post.links.map((link) => html`<a class="btn chip" href="${link.url}" rel="noopener noreferrer">${link.label}</a>`)}
      ${renderVotes(`news/${post.id}`)}
    </div>
  </div>
</article>`)}` : html`<p class="note">The news could not be loaded right now. <a href="https://github.com/KloBraticc/VoidstrapNews-" rel="noopener noreferrer">Read it on GitHub</a>.</p>`);
