const ENTITIES = { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" };

export class Markup {
  constructor(text) { this.text = text; }
  toString() { return this.text; }
}

function print(value) {
  if (value instanceof Markup) return value.text;
  if (Array.isArray(value)) return value.map(print).join("");
  if (value === null || value === undefined || value === false) return "";
  return String(value).replace(/[&<>"']/g, (char) => ENTITIES[char]);
}

export const html = (parts, ...values) => new Markup(parts.reduce((text, part, index) => text + print(values[index - 1]) + part));

export const icon = (name) => html`<svg class="icon" aria-hidden="true"><use href="#icon-${name}"></use></svg>`;

const voteButton = (value, label, name) => html`<button type="button" value="${value}" aria-label="${label}" aria-pressed="false" disabled>${icon(name)}<span></span></button>`;

export const renderVotes = (id) => html`<div class="votes" data-vote="${id}">${voteButton(1, "Like", "like")}${voteButton(-1, "Dislike", "dislike")}</div>`;
