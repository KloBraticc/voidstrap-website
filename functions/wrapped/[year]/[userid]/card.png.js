import { renderCard } from "../../../_lib/card.js";
import { html } from "../../../_lib/html.js";
import { getJson, robloxImage } from "../../../_lib/http.js";
import { readWrapped } from "../../../_lib/wrapped.js";

const LOGO = "https://voidstrapp.pages.dev/assets/img/brand/voidstrap.png";
const HEADERS = { "Content-Type": "image/png", "Cache-Control": "public, max-age=3600", "Cross-Origin-Resource-Policy": "cross-origin" };
const STARS = [
  { x: 46, y: 84, s: 18, o: 0.9 },
  { x: 310, y: 54, s: 14, o: 0.75 },
  { x: 280, y: 375, s: 16, o: 0.85 },
  { x: 64, y: 340, s: 12, o: 0.65 },
  { x: 420, y: 26, s: 14, o: 0.7 },
  { x: 845, y: 34, s: 18, o: 0.85 },
  { x: 860, y: 455, s: 14, o: 0.7 },
  { x: 390, y: 462, s: 12, o: 0.6 },
];

const number = (value) => value.toLocaleString("en-US");

async function loadImages(id) {
  if (!id) return {};
  const image = (url) => getJson(url, { cacheTtl: 3600 }).catch(() => null);
  const [icon, banner] = await Promise.all([
    image(`https://thumbnails.roblox.com/v1/games/icons?universeIds=${id}&returnPolicy=PlaceHolder&size=150x150&format=Png&isCircular=false`),
    image(`https://thumbnails.roblox.com/v1/games/multiget/thumbnails?universeIds=${id}&countPerUniverse=1&defaults=true&size=768x432&format=Png&isCircular=false`)
  ]);
  return { icon: robloxImage(icon?.data?.[0]?.imageUrl), banner: robloxImage(banner?.data?.[0]?.thumbnails?.[0]?.imageUrl) };
}

function draw(wrapped, game) {
  const days = wrapped.created && Math.max(1, Math.floor((Date.now() - wrapped.created) / 86400000));
  const hero = html`
    <div style="display:flex;align-items:center;background:rgba(24,8,48,0.88);border:1.5px solid rgba(216,168,255,0.65);border-radius:14px;padding:18px 20px;margin-bottom:14px;">
      ${game.icon && html`<img src="${game.icon}" width="78" height="78" style="border-radius:12px;margin-right:18px;object-fit:cover;border:1px solid rgba(216,168,255,0.55);" />`}
      <div style="display:flex;flex-direction:column;flex:1;overflow:hidden;">
        <span style="font-size:11px;font-weight:800;letter-spacing:2px;color:#c074ff;margin-bottom:4px;">TOP EXPERIENCE</span>
        <span style="font-size:23px;font-weight:900;color:#f7f0ff;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">${wrapped.game}</span>
        <span style="font-size:14px;font-weight:600;color:#e3ccff;margin-top:4px;">${wrapped.displayName} (@${wrapped.name})</span>
      </div>
    </div>`;

  const grid = html`
    <div style="display:flex;flex-direction:column;gap:12px;">
      <div style="display:flex;gap:12px;">
        <div style="display:flex;flex-direction:column;flex:1;background:rgba(14,5,28,0.8);border:1px solid rgba(192,116,255,0.4);border-radius:12px;padding:14px 16px;">
          <span style="font-size:11px;font-weight:800;letter-spacing:2px;color:#c074ff;margin-bottom:4px;">${wrapped.year} BADGES</span>
          <span style="font-size:26px;font-weight:900;color:#f7f0ff;">${number(wrapped.badges)}</span>
        </div>
        <div style="display:flex;flex-direction:column;flex:1;background:rgba(14,5,28,0.8);border:1px solid rgba(192,116,255,0.4);border-radius:12px;padding:14px 16px;">
          <span style="font-size:11px;font-weight:800;letter-spacing:2px;color:#c074ff;margin-bottom:4px;">JOURNEY</span>
          <span style="font-size:26px;font-weight:900;color:#f7f0ff;">${days ? `${number(days)}d` : "Active"}</span>
        </div>
      </div>
      <div style="display:flex;gap:12px;">
        <div style="display:flex;flex-direction:column;flex:1;background:rgba(14,5,28,0.8);border:1px solid rgba(192,116,255,0.4);border-radius:12px;padding:14px 16px;">
          <span style="font-size:11px;font-weight:800;letter-spacing:2px;color:#c074ff;margin-bottom:4px;">FRIENDS</span>
          <span style="font-size:26px;font-weight:900;color:#f7f0ff;">${number(wrapped.friends)}</span>
        </div>
        <div style="display:flex;flex-direction:column;flex:1;background:rgba(14,5,28,0.8);border:1px solid rgba(192,116,255,0.4);border-radius:12px;padding:14px 16px;overflow:hidden;">
          <span style="font-size:11px;font-weight:800;letter-spacing:2px;color:#c074ff;margin-bottom:6px;">RAREST BADGE</span>
          <span style="font-size:16px;font-weight:800;color:#f7f0ff;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">${wrapped.rarest || `${number(wrapped.groups)} Groups`}</span>
        </div>
      </div>
    </div>`;

  return html`
    <div style="display:flex;width:900px;height:500px;background-color:#120429;padding:30px;font-family:sans-serif;position:relative;color:#f7f0ff;">
      ${game.banner && html`<img src="${game.banner}" width="900" height="500" style="position:absolute;left:0;top:0;object-fit:cover;" />`}
      <div style="display:flex;position:absolute;left:0;top:0;width:900px;height:500px;background:rgba(16,4,36,0.78);"></div>
      <div style="display:flex;position:absolute;left:0;top:0;width:900px;height:500px;background-image:linear-gradient(rgba(192,116,255,0.09) 1px,transparent 1px),linear-gradient(90deg,rgba(192,116,255,0.09) 1px,transparent 1px);background-size:36px 36px;"></div>
      <img src="${LOGO}" width="230" height="230" style="position:absolute;right:-48px;bottom:-48px;transform:rotate(-16deg);opacity:0.28;" />
      ${STARS.map((star) => html`
      <svg width="${star.s}" height="${star.s}" viewBox="0 0 24 24" style="position:absolute;left:${star.x}px;top:${star.y}px;opacity:${star.o};">
        <path d="M 12,0 Q 12,12 24,12 Q 12,12 12,24 Q 12,12 0,12 Q 12,12 12,0 Z" fill="#f7f0ff" />
      </svg>`)}
      <div style="display:flex;flex-direction:column;justify-content:flex-end;width:350px;height:440px;position:relative;">
        <div style="display:flex;align-items:center;justify-content:center;position:relative;height:360px;margin-bottom:14px;">
          <span style="position:absolute;left:18px;top:-6px;font-size:94px;font-weight:900;color:rgba(227,204,255,0.16);letter-spacing:4px;">${wrapped.year}</span>
          <img src="${wrapped.avatar || LOGO}" width="315" height="315" style="object-fit:contain;" />
        </div>
        <div style="display:flex;align-items:center;background:#c074ff;border-radius:6px;padding:8px 16px;align-self:flex-start;">
          <span style="font-size:14px;font-weight:900;letter-spacing:2px;color:#140526;">WRAPPED ${wrapped.year}</span>
        </div>
      </div>
      <div style="display:flex;flex-direction:column;justify-content:center;flex:1;padding-left:28px;">
        ${hero}
        ${grid}
      </div>
    </div>
  `;
}

export async function onRequestGet(context) {
  const wrapped = await readWrapped(context);
  const store = await caches.open("voidstrap");
  const key = `https://voidstrapp.pages.dev/cache/card/${encodeURIComponent(JSON.stringify([wrapped.year, wrapped.id, wrapped.badges, wrapped.game, wrapped.gameId, wrapped.rarest]))}`;
  const saved = await store.match(key);
  if (saved) return saved;
  const card = new Response(await renderCard(String(draw(wrapped, await loadImages(wrapped.gameId))), 900, 500), { headers: HEADERS });
  context.waitUntil(store.put(key, card.clone()));
  return card;
}
