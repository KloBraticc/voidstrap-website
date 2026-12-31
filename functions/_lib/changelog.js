import { html, icon } from "./html.js";
import { getJson } from "./http.js";

const RELEASES = "https://api.github.com/repos/KloBraticc/Voidstrap/releases";
const KINDS = [
  ["skip", /^(links|credits|thanks|dependencies|what's next|coming in|don't expect)/i],
  ["feature", /^(added|new|highlights|voidstrap accounts)/i],
  ["improvement", /^(improve|performance)/i],
  ["fix", /^(fix|hotfix|security)/i],
  ["removed", /^removed/i],
  ["note", /^/]
];
const TOPICS = [
  ["linux", /linux|sober|nix/i],
  ["apple", /macos/i],
  ["android", /android/i],
  ["windows", /Windows/],
  ["discord", /discord/i],
  ["music", /audio|sound|music|spotify/i],
  ["mod", /\bmods?\b/i],
  ["players", /account|friend|avatar/i],
  ["globe", /translat|language|matchmaker|server/i],
  ["bolt", /performance|speed|memory|fps|frame/i],
  ["verified", /security|privacy/i]
];
const KIND_ICONS = { feature: "star", improvement: "up", fix: "wrench", removed: "trash", note: "info" };
const HTML_BLOCKS = /<(p|details)\b[\s\S]*?<\/\1>/g;
const HTML_TAGS = /<\/?(a|b|br|center|div|h\d|i|img|kbd|picture|source|span|strong|sub|sup|video)\b[^>]*>/gi;
const IMAGES = /\[!\[[^\]]*\]\([^)]*\)\]\([^)]*\)|!\[[^\]]*\]\([^)]*\)/g;
const INLINE = /\*\*(.+?)\*\*|`([^`]+)`|\[([^\]]*)\]\(([^)\s]*)\)/g;

export const changelogIcons = [...new Set(["rocket", ...TOPICS.map(([name]) => name), ...Object.values(KIND_ICONS)])];

const kindOf = (title) => KINDS.find(([, pattern]) => pattern.test(title))[0];

export function readNotes(markdown) {
  const intro = [];
  const groups = new Map();
  let kind = "";
  let changes = intro;
  let titled = false;
  let change = null;
  let last = null;

  function start(level, title) {
    change = last = null;
    if (level === 1) return;
    const own = kindOf(title);
    titled = level > 2 && Boolean(kind);
    if (!titled) kind = own;
    changes = [];
    if (kind === "skip" || own === "skip") return;
    if (!groups.has(title)) groups.set(title, []);
    changes = groups.get(title);
  }

  function add(text, point, nested) {
    if (change && (nested || (titled && !change.point) || (point && change.text.endsWith(":")))) {
      last = { text };
      const list = change.more.at(-1);
      if (point && Array.isArray(list)) list.push(last);
      else change.more.push(point ? [last] : last);
    } else {
      change = last = { kind, text, point, more: [] };
      changes.push(change);
    }
  }

  const lines = markdown.replace(/\r/g, "").replace(HTML_BLOCKS, "").replace(HTML_TAGS, "").replace(IMAGES, "").split("\n").map((line) => line.replace(/^> ?/, "").trimEnd());
  lines.forEach((line, index) => {
    const text = line.trim();
    const heading = text.match(/^(#+) +(.+)$/);
    const point = line.match(/^(\s*)(?:[-*]|\d+\.) +(.+)$/);
    const separator = /^\|[\s|:-]+\|$/;
    if (!text || /^(-{3,}|\[!\w+\]|```.*)$/.test(text)) last = null;
    else if (heading) start(heading[1].length, heading[2]);
    else if (point) add(point[2], true, point[1].length > 1);
    else if (text.startsWith("|")) {
      if (!separator.test(text) && !separator.test(lines[index + 1])) add(text.split("|").map((cell) => cell.trim()).filter(Boolean).join(": "), true);
    } else if (last) last.text += `\n${text}`;
    else add(text, false);
  });
  return { intro, groups: [...groups].filter(([, list]) => list.length) };
}

export async function loadReleases(count, token) {
  const releases = await getJson(`${RELEASES}?per_page=${count}`, { token });
  return releases.filter((release) => !release.draft && !release.prerelease).map((release) => ({
    id: release.tag_name,
    version: release.tag_name.replace(/^v/, ""),
    url: release.html_url,
    date: release.published_at.slice(0, 10),
    hotfix: /hotfix/i.test(release.name),
    body: release.body || ""
  }));
}

function inline(text) {
  const parts = [];
  let end = 0;
  for (const match of text.matchAll(INLINE)) {
    const [whole, bold, code, label, url] = match;
    parts.push(text.slice(end, match.index));
    if (bold) parts.push(html`<b>${inline(bold)}</b>`);
    else if (code) parts.push(html`<code>${code}</code>`);
    else parts.push(url.startsWith("https://") ? html`<a href="${url}" rel="noopener noreferrer">${inline(label)}</a>` : inline(label));
    end = match.index + whole.length;
  }
  parts.push(text.slice(end));
  return parts;
}

const dates = new Intl.DateTimeFormat("en", { dateStyle: "medium", timeZone: "UTC" });

const renderText = ({ text }) => html`<p>${inline(text)}</p>`;

const renderMore = (block) => (Array.isArray(block) ? html`<ul>${block.map(({ text }) => html`<li>${inline(text)}</li>`)}</ul>` : renderText(block));

const renderChange = (change) => html`<li data-kind="${change.kind}">${inline(change.text)}${change.more.map(renderMore)}</li>`;

function renderGroup([title, changes]) {
  const [topic] = TOPICS.find(([, pattern]) => pattern.test(title)) || [KIND_ICONS[changes[0].kind]];
  return html`<details open><summary>${icon(topic)}<h3>${inline(title)}</h3></summary><ul>${changes.map(renderChange)}</ul></details>`;
}

export function renderRelease(release, hidden) {
  const { intro, groups } = readNotes(release.body);
  return html`
<article class="release${release.hotfix && " hotfix"}" id="${release.id}" data-length="${release.body.length}"${hidden && html` hidden`}>
  <header>
    ${icon(release.hotfix ? "wrench" : "rocket")}
    <h2><a href="${release.url}" rel="noopener noreferrer">${release.hotfix ? "Hotfix" : "Version"} ${release.version}</a></h2>
    <p>Published<time datetime="${release.date}">${dates.format(new Date(release.date))}</time></p>
  </header>
  <div class="notes" tabindex="0">${intro.map(renderText)}${groups.map(renderGroup)}</div>
</article>`;
}

export const renderReleases = (releases, size) => (releases.length
  ? html`${releases.map((release, index) => renderRelease(release, index >= size))}`
  : html`<p class="note">The changelog could not be loaded right now. <a href="https://github.com/KloBraticc/Voidstrap/releases" rel="noopener noreferrer">Read it on GitHub</a>.</p>`);
