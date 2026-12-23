import satori, { init } from "satori/standalone";
import layout from "satori/layout.wasm";
import { Resvg, initWasm } from "@resvg/resvg-wasm";
import resvg from "@resvg/resvg-wasm/index_bg.wasm";

const FONT_CSS = "https://fonts.googleapis.com/css2?family=Bitter:wght@600&subset=latin";
const FONT_AGENT = "Mozilla/5.0 (Macintosh; U; Intel Mac OS X 10_6_8; de-at) AppleWebKit/533.21.1 (KHTML, like Gecko) Version/5.0.5 Safari/533.21.1";
const FONT_URL = /src: url\((https:\/\/fonts\.gstatic\.com\/[^)]+)\) format\('(?:opentype|truetype)'\)/;
const ENTITIES = { "&amp;": "&", "&lt;": "<", "&gt;": ">", "&quot;": "\"", "&#39;": "'" };
const LEGACY = { display: "flex", boxSizing: "border-box", position: "relative", borderStyle: "solid", flexShrink: 0, minSize: 0, alignContent: "flex-start" };

let ready = null;
let font = null;

function start() {
  ready ??= Promise.all([init(layout), initWasm(resvg)]).catch((error) => {
    ready = null;
    throw error;
  });
  return ready;
}

async function loadFont() {
  const css = await fetch(FONT_CSS, { headers: { "User-Agent": FONT_AGENT }, signal: AbortSignal.timeout(6000), cf: { cacheTtl: 3600 } }).then((response) => response.text());
  const url = FONT_URL.exec(css)?.[1];
  if (!url) throw new Error("Font unavailable");
  const response = await fetch(url, { signal: AbortSignal.timeout(6000), cf: { cacheTtl: 86400 } });
  if (!response.ok) throw new Error("Font unavailable");
  return response.arrayBuffer();
}

function getFont() {
  font ??= loadFont().catch((error) => {
    font = null;
    throw error;
  });
  return font;
}

const decode = (text) => text.replace(/&(?:amp|lt|gt|quot|#39);/g, (entity) => ENTITIES[entity]);

const camel = (name) => name.replace(/-([a-z])/g, (_, letter) => letter.toUpperCase());

function parseStyle(text) {
  const style = {};
  for (const rule of text.split(/;(?![^(]*\))/)) {
    const colon = rule.indexOf(":");
    if (colon > 0) style[camel(rule.slice(0, colon).trim())] = rule.slice(colon + 1).trim();
  }
  return style;
}

async function parse(html) {
  const root = { type: "div", props: { style: { display: "flex", flexDirection: "column" }, children: [] } };
  const stack = [root];
  let text = "";
  const parser = new HTMLRewriter().on("*", {
    element(element) {
      const props = { children: [] };
      for (const [name, value] of element.attributes) props[name] = name === "style" ? parseStyle(value) : decode(value);
      const node = { type: element.tagName, props };
      stack.at(-1).props.children.push(node);
      try {
        element.onEndTag(() => { stack.pop(); });
      } catch {
        return;
      }
      stack.push(node);
    },
    text(chunk) {
      text += chunk.text;
      if (!chunk.lastInTextNode) return;
      if (text.trim()) stack.at(-1).props.children.push(decode(text));
      text = "";
    }
  });
  await parser.transform(new Response(html)).text();
  return root;
}

export async function renderCard(html, width, height) {
  const [data, node] = await Promise.all([getFont(), parse(html), start()]);
  const svg = await satori(node, { width, height, fonts: [{ name: "Bitter", data, weight: 500, style: "normal" }], legacyCompatibility: LEGACY });
  return new Resvg(svg, { fitTo: { mode: "width", value: width } }).render().asPng();
}
