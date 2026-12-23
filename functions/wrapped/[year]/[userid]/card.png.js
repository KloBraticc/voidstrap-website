import { renderCard } from "../../../_lib/card.js";

function escapeHtml(value) {
  return String(value ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

async function fetchJson(url) {
  try {
    const res = await fetch(url, { headers: { Accept: "application/json" } });
    if (!res.ok) return null;
    return await res.json();
  } catch {
    return null;
  }
}

export async function onRequestGet({ params, request }) {
  const year = /^\d{4}$/.test(params.year || "") ? params.year : "2026";
  const userid = /^\d+$/.test(params.userid || "") ? params.userid : "1";
  const sp = new URL(request.url).searchParams;
  let qBadges = sp.get("b");
  let qGame = sp.get("g");
  let qGameId = sp.get("gi");
  let qRarest = sp.get("r");
  const dParam = sp.get("d");
  if (dParam) {
    try {
      const b64 = dParam.replace(/-/g, "+").replace(/_/g, "/");
      const parsed = JSON.parse(atob(b64));
      if (parsed) {
        if (parsed.b !== undefined) qBadges = String(parsed.b);
        if (parsed.g) qGame = String(parsed.g);
        if (parsed.gi !== undefined) qGameId = String(parsed.gi);
        if (parsed.r) qRarest = String(parsed.r);
      }
    } catch {}
  }

  const [user, thumb, friends, groups, badges, favs] = await Promise.all([
    fetchJson(`https://users.roblox.com/v1/users/${userid}`),
    fetchJson(
      `https://thumbnails.roblox.com/v1/users/avatar?userIds=${userid}&size=420x420&format=Png&isCircular=false`
    ),
    fetchJson(`https://friends.roblox.com/v1/users/${userid}/friends/count`),
    fetchJson(`https://groups.roblox.com/v2/users/${userid}/groups/roles`),
    fetchJson(
      `https://badges.roblox.com/v1/users/${userid}/badges?limit=100&sortOrder=Desc`
    ),
    fetchJson(
      `https://games.roblox.com/v2/users/${userid}/favorite/games?limit=10&sortOrder=Desc`
    ),
  ]);

  const username = user?.name || `User${userid}`;
  const displayName = user?.displayName || username;
  const createdDate = user?.created ? new Date(user.created) : null;
  const createdYear = createdDate ? createdDate.getUTCFullYear() : null;
  const daysOnRoblox = createdDate
    ? Math.max(1, Math.floor((Date.now() - createdDate.getTime()) / 86400000))
    : 0;
  const avatarUrl =
    thumb?.data?.[0]?.imageUrl || "https://voidstrapp.pages.dev/assets/img/brand/voidstrap.png";
  const friendsCount = typeof friends?.count === "number" ? friends.count : 0;
  const groupsCount = Array.isArray(groups?.data) ? groups.data.length : 0;
  const badgeList = Array.isArray(badges?.data) ? badges.data : [];
  const badgesYearCount = badgeList.filter((b) => {
    if (!b?.created) return false;
    return String(new Date(b.created).getUTCFullYear()) === year;
  }).length;
  const badgeDisplay = qBadges && /^\d+$/.test(qBadges)
    ? Number(qBadges)
    : (badgesYearCount > 0 ? badgesYearCount : badgeList.length);
  const topFav = Array.isArray(favs?.data) && favs.data[0] ? favs.data[0] : null;
  const topGame = qGame || topFav?.name || "Roblox";
  const topUniverseId = qGameId && /^\d+$/.test(qGameId) ? qGameId : (topFav?.id ? String(topFav.id) : "");
  let topGameIconUrl = "";
  let topGameBannerUrl = "";
  if (topUniverseId) {
    const [gameThumb, gameBanner] = await Promise.all([
      fetchJson(
        `https://thumbnails.roblox.com/v1/games/icons?universeIds=${topUniverseId}&returnPolicy=PlaceHolder&size=150x150&format=Png&isCircular=false`
      ),
      fetchJson(
        `https://thumbnails.roblox.com/v1/games/multiget/thumbnails?universeIds=${topUniverseId}&countPerUniverse=1&defaults=true&size=768x432&format=Png&isCircular=false`
      ),
    ]);
    topGameIconUrl = gameThumb?.data?.[0]?.imageUrl || "";
    topGameBannerUrl = gameBanner?.data?.[0]?.thumbnails?.[0]?.imageUrl || "";
  }

  const topGameIconHtml = topGameIconUrl
    ? `<img src="${topGameIconUrl}" width="78" height="78" style="border-radius:12px;margin-right:18px;object-fit:cover;border:1px solid rgba(216,168,255,0.55);" />`
    : "";

  const heroGameHtml = `
    <div style="display:flex;align-items:center;background:rgba(24,8,48,0.88);border:1.5px solid rgba(216,168,255,0.65);border-radius:14px;padding:18px 20px;margin-bottom:14px;">
      ${topGameIconHtml}
      <div style="display:flex;flex-direction:column;flex:1;overflow:hidden;">
        <span style="font-size:11px;font-weight:800;letter-spacing:2px;color:#c074ff;margin-bottom:4px;">TOP EXPERIENCE</span>
        <span style="font-size:23px;font-weight:900;color:#f7f0ff;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">${escapeHtml(topGame)}</span>
        <span style="font-size:14px;font-weight:600;color:#e3ccff;margin-top:4px;">${escapeHtml(displayName)} (@${escapeHtml(username)})</span>
      </div>
    </div>`;

  const gridHtml = `
    <div style="display:flex;flex-direction:column;gap:12px;">
      <div style="display:flex;gap:12px;">
        <div style="display:flex;flex-direction:column;flex:1;background:rgba(14,5,28,0.8);border:1px solid rgba(192,116,255,0.4);border-radius:12px;padding:14px 16px;">
          <span style="font-size:11px;font-weight:800;letter-spacing:2px;color:#c074ff;margin-bottom:4px;">${year} BADGES</span>
          <span style="font-size:26px;font-weight:900;color:#f7f0ff;">${badgeDisplay.toLocaleString()}</span>
        </div>
        <div style="display:flex;flex-direction:column;flex:1;background:rgba(14,5,28,0.8);border:1px solid rgba(192,116,255,0.4);border-radius:12px;padding:14px 16px;">
          <span style="font-size:11px;font-weight:800;letter-spacing:2px;color:#c074ff;margin-bottom:4px;">JOURNEY</span>
          <span style="font-size:26px;font-weight:900;color:#f7f0ff;">${createdYear ? `${daysOnRoblox.toLocaleString()}d` : "Active"}</span>
        </div>
      </div>
      <div style="display:flex;gap:12px;">
        <div style="display:flex;flex-direction:column;flex:1;background:rgba(14,5,28,0.8);border:1px solid rgba(192,116,255,0.4);border-radius:12px;padding:14px 16px;">
          <span style="font-size:11px;font-weight:800;letter-spacing:2px;color:#c074ff;margin-bottom:4px;">FRIENDS</span>
          <span style="font-size:26px;font-weight:900;color:#f7f0ff;">${friendsCount.toLocaleString()}</span>
        </div>
        <div style="display:flex;flex-direction:column;flex:1;background:rgba(14,5,28,0.8);border:1px solid rgba(192,116,255,0.4);border-radius:12px;padding:14px 16px;overflow:hidden;">
          <span style="font-size:11px;font-weight:800;letter-spacing:2px;color:#c074ff;margin-bottom:6px;">RAREST BADGE</span>
          <span style="font-size:16px;font-weight:800;color:#f7f0ff;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">${escapeHtml(qRarest || `${groupsCount.toLocaleString()} Groups`)}</span>
        </div>
      </div>
    </div>`;

  const stars = [
    { x: 46, y: 84, s: 18, o: 0.9 },
    { x: 310, y: 54, s: 14, o: 0.75 },
    { x: 280, y: 375, s: 16, o: 0.85 },
    { x: 64, y: 340, s: 12, o: 0.65 },
    { x: 420, y: 26, s: 14, o: 0.7 },
    { x: 845, y: 34, s: 18, o: 0.85 },
    { x: 860, y: 455, s: 14, o: 0.7 },
    { x: 390, y: 462, s: 12, o: 0.6 },
  ];

  const starsHtml = stars
    .map(
      (st) => `
      <svg width="${st.s}" height="${st.s}" viewBox="0 0 24 24" style="position:absolute;left:${st.x}px;top:${st.y}px;opacity:${st.o};">
        <path d="M 12,0 Q 12,12 24,12 Q 12,12 12,24 Q 12,12 0,12 Q 12,12 12,0 Z" fill="#f7f0ff" />
      </svg>`
    )
    .join("");

  const bannerBgHtml = topGameBannerUrl
    ? `<img src="${topGameBannerUrl}" width="900" height="500" style="position:absolute;left:0;top:0;object-fit:cover;" />`
    : "";

  const html = `
    <div style="display:flex;width:900px;height:500px;background-color:#120429;padding:30px;font-family:sans-serif;position:relative;color:#f7f0ff;">
      ${bannerBgHtml}
      <div style="display:flex;position:absolute;left:0;top:0;width:900px;height:500px;background:rgba(16,4,36,0.78);"></div>
      <div style="display:flex;position:absolute;left:0;top:0;width:900px;height:500px;background-image:linear-gradient(rgba(192,116,255,0.09) 1px,transparent 1px),linear-gradient(90deg,rgba(192,116,255,0.09) 1px,transparent 1px);background-size:36px 36px;"></div>
      <img src="https://voidstrapp.pages.dev/assets/img/brand/voidstrap.png" width="230" height="230" style="position:absolute;right:-48px;bottom:-48px;transform:rotate(-16deg);opacity:0.28;" />
      ${starsHtml}
      <div style="display:flex;flex-direction:column;justify-content:flex-end;width:350px;height:440px;position:relative;">
        <div style="display:flex;align-items:center;justify-content:center;position:relative;height:360px;margin-bottom:14px;">
          <span style="position:absolute;left:18px;top:-6px;font-size:94px;font-weight:900;color:rgba(227,204,255,0.16);letter-spacing:4px;">${year}</span>
          <img src="${avatarUrl}" width="315" height="315" style="object-fit:contain;" />
        </div>
        <div style="display:flex;align-items:center;background:#c074ff;border-radius:6px;padding:8px 16px;align-self:flex-start;">
          <span style="font-size:14px;font-weight:900;letter-spacing:2px;color:#140526;">WRAPPED ${year}</span>
        </div>
      </div>
      <div style="display:flex;flex-direction:column;justify-content:center;flex:1;padding-left:28px;">
        ${heroGameHtml}
        ${gridHtml}
      </div>
    </div>
  `;

  return new Response(await renderCard(html, 900, 500), {
    headers: {
      "Content-Type": "image/png",
      "Cache-Control": "public, max-age=300",
    },
  });
}
