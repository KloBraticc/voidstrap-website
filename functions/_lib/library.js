import { html, icon, renderVotes } from "./html.js";
import { getJson } from "./http.js";

const REPOSITORY = "KloBraticc/voidstrap-mods-library";
const RAW = `https://raw.githubusercontent.com/${REPOSITORY}`;
const MOD_ID = /^[0-9]{1,20}\/[a-z0-9][a-z0-9._-]{0,99}$/i;

const strings = (value) => (Array.isArray(value) ? value.filter((item) => typeof item === "string") : []);

export async function loadLibrary() {
  const index = await getJson(`${RAW}/index/index.json`);
  if (!Array.isArray(index?.mods)) throw new Error("The library has no mods");
  const blocked = new Set((index.blocked || []).map((item) => (typeof item === "string" ? item : item?.id)));
  return {
    commit: /^[0-9a-f]{40}$/.test(index.commit) ? index.commit : "main",
    mods: index.mods.filter((mod) => MOD_ID.test(mod?.id) && !blocked.has(mod.id)).map((mod) => ({
      id: mod.id,
      name: String(mod.name || mod.id.split("/")[1]),
      login: String(mod.login || ""),
      version: String(mod.version || ""),
      description: String(mod.description || "No description."),
      updated: String(mod.updated || ""),
      icon: typeof mod.icon === "string" ? mod.icon : "",
      tags: strings(mod.tags),
      network: strings(mod.network),
      permissions: strings(mod.permissions),
      verified: Boolean(mod.verified),
      trusted: Boolean(mod.trusted),
      featured: Boolean(mod.featured)
    }))
  };
}

const POWERFUL = new Set(["native", "files", "web", "clipboard"]);
const FILTERS = [
  ["trust", "Trust", [["", "All mods"], ["verified", "Verified"], ["trusted", "Trusted author"], ["unverified", "Not verified"]]],
  ["connection", "Connection", [["", "All mods"], ["offline", "Works offline"], ["online", "Contacts websites"]]]
];
const SORTS = [["featured", "Featured"], ["updated", "Recently updated"], ["name", "Name"]];
const TRUST = {
  verified: ["green", "verified", "Verified", "Reviewed and verified by the maintainer."],
  trusted: ["blue", "trusted", "Trusted author", "Made by an author the maintainer trusts."],
  unverified: ["yellow", "warning", "Not verified", "Only automated checks looked at this mod. Install it only if you trust the author."]
};

const trustOf = (mod) => (mod.verified ? "verified" : mod.trusted ? "trusted" : "unverified");
const byFeatured = (a, b) => b.featured - a.featured || b.verified - a.verified || b.trusted - a.trusted || a.name.localeCompare(b.name);
const pageOf = (mod) => `/mods?mod=${encodeURIComponent(mod.id)}`;
const sourceOf = (mod, commit) => `https://github.com/${REPOSITORY}/tree/${commit}/mods/${encodeURIComponent(mod.name)}`;
const badge = (color, name, label) => html`<span class="badge ${color}">${icon(name)}${label}</span>`;
const tags = (mod) => mod.tags.length > 0 && html`<div class="tags">${mod.tags.map((tag) => html`<span class="tag">${tag}</span>`)}</div>`;
const usesAccount = (mod) => mod.permissions.includes("roblox-account");

const picture = (mod, commit) => html`<div class="picture">${mod.icon
  ? html`<img src="${RAW}/${commit}/mods/${encodeURIComponent(mod.name)}/${encodeURI(mod.icon)}" alt="" width="80" height="80" loading="lazy" decoding="async" draggable="false">`
  : icon("mod")}</div>`;

const badges = (mod) => html`
${mod.permissions.some((permission) => POWERFUL.has(permission)) && badge("red", "powerful", "Powerful mod")}
${badge(...TRUST[trustOf(mod)].slice(0, 3))}
${mod.featured && badge("gold", "star", "Featured")}`;

const row = (mod, commit) => html`
<li class="row" data-search="${[mod.name, mod.description, mod.login, ...mod.tags].join(" ").toLowerCase()}" data-trust="${trustOf(mod)}" data-connection="${mod.network.length ? "online" : "offline"}" data-name="${mod.name}" data-updated="${Date.parse(mod.updated) || 0}">
  ${picture(mod, commit)}
  <div class="info">
    <div class="name"><a href="${pageOf(mod)}">${mod.name}</a>${badges(mod)}</div>
    <p>${mod.description}</p>
    ${tags(mod)}
    <div class="meta">
      <b>@${mod.login}</b>
      <span>${mod.network.length ? `Contacts: ${mod.network.join(", ")}` : "Works offline"}</span>
      ${usesAccount(mod) && html`<span>Uses your Roblox account (read only, never sees your login)</span>`}
    </div>
  </div>
  <div class="side">
    <span class="version">${icon("tag")}${mod.version}</span>
    ${renderVotes(mod.id)}
    <div class="buttons">
      <a class="btn small" href="${pageOf(mod)}">View</a>
      <a class="btn small accent" href="voidstrap://mods/install/${mod.id}" title="Opens Voidstrap and installs this mod">${icon("save")}Install</a>
    </div>
  </div>
</li>`;

const renderList = ({ mods, commit }) => html`
<h1 class="hidden">Mods library</h1>
<form class="library" id="filters">
  <div class="filters" data-open>
    ${FILTERS.map(([name, title, options]) => html`<fieldset><legend>${title}</legend>${options.map(([value, label]) => html`<label><input type="radio" name="${name}" value="${value}"${!value && html` checked`}>${label}</label>`)}</fieldset>`)}
  </div>
  <div class="results">
    <div class="tools" data-open="1">
      <input type="search" name="query" placeholder="Search mods" aria-label="Search mods" autocomplete="off">
      <select name="sort" aria-label="Sort mods">${SORTS.map(([value, label]) => html`<option value="${value}">${label}</option>`)}</select>
    </div>
    <ul class="list" data-open-each="2">${[...mods].sort(byFeatured).map((mod) => row(mod, commit))}</ul>
    <p class="note" id="empty" hidden>No mods match your search and filters.</p>
  </div>
</form>`;

const renderMod = (mod, commit) => html`
<article class="mod" id="mod" data-name="${mod.name}" data-id="${mod.id}" data-version="${mod.version}" data-commit="${commit}">
  <a class="back" href="/mods" data-open>${icon("back")}Back to the library</a>
  <header data-open>
    ${picture(mod, commit)}
    <div class="info">
      <h1>${mod.name}</h1>
      <p>${mod.description}</p>
      <div class="name"><span>by @${mod.login}</span>${badges(mod)}</div>
      ${renderVotes(mod.id)}
    </div>
    <a class="btn accent" href="voidstrap://mods/install/${mod.id}" title="Opens Voidstrap and installs this mod">Install</a>
  </header>
  <div class="columns" data-open-each="1">
    <div>
      <div class="tabs" role="tablist" aria-label="Mod information">
        <button type="button" role="tab" id="changelog-tab" aria-controls="changelog" aria-selected="true">Changelog</button>
        <button type="button" role="tab" id="versions-tab" aria-controls="versions" aria-selected="false" tabindex="-1">Versions</button>
      </div>
      <section class="panel" id="changelog" role="tabpanel" aria-labelledby="changelog-tab"><p class="note">Loading changelog...</p></section>
      <section class="panel" id="versions" role="tabpanel" aria-labelledby="versions-tab" hidden><p class="note">Loading versions...</p></section>
    </div>
    <aside>
      <section>
        <h2>Mod information</h2>
        <dl>
          <dt>Creator</dt><dd><b>@${mod.login}</b></dd>
          <dt>Version</dt><dd>${mod.version}</dd>
          <dt>Trust</dt><dd>${TRUST[trustOf(mod)][3]}</dd>
          <dt>Websites it contacts</dt><dd>${mod.network.length ? mod.network.join(", ") : "Works offline"}${usesAccount(mod) && html`<br>Uses your Roblox account (read only, never sees your login)`}</dd>
        </dl>
      </section>
      <section><h2>Links</h2><a href="${sourceOf(mod, commit)}" rel="noopener noreferrer">View source</a></section>
      ${mod.tags.length > 0 && html`<section><h2>Tags</h2>${tags(mod)}</section>`}
    </aside>
  </div>
</article>`;

export function renderLibrary(library, id) {
  if (!library.mods.length) return html`<p class="note">The library could not be loaded right now. <a href="https://github.com/${REPOSITORY}" rel="noopener noreferrer">Browse it on GitHub</a>.</p>`;
  const mod = id && library.mods.find((item) => item.id === id);
  return mod ? renderMod(mod, library.commit) : renderList(library);
}
