import { ImageResponse } from "workers-og";

async function fetchJson(url) {
  try {
    const res = await fetch(url, { headers: { Accept: "application/json" } });
    if (!res.ok) return null;
    return await res.json();
  } catch {
    return null;
  }
}

export async function onRequestGet({ params }) {
  const year = /^\d{4}$/.test(params.year || "") ? params.year : "2026";
  const userid = /^\d+$/.test(params.userid || "") ? params.userid : "1";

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
    thumb?.data?.[0]?.imageUrl || "https://voidstrapp.pages.dev/icon.png";
  const friendsCount = typeof friends?.count === "number" ? friends.count : 0;
  const groupsCount = Array.isArray(groups?.data) ? groups.data.length : 0;
  const badgeList = Array.isArray(badges?.data) ? badges.data : [];
  const badgesYearCount = badgeList.filter((b) => {
    if (!b?.created) return false;
    return String(new Date(b.created).getUTCFullYear()) === year;
  }).length;
  const badgeDisplay = badgesYearCount > 0 ? badgesYearCount : badgeList.length;
  const topGame =
    Array.isArray(favs?.data) && favs.data[0]?.name
      ? favs.data[0].name
      : "Roblox";

  const rows = [
    { label: "PLAYER", value: `${displayName} (@${username})` },
    {
      label: "JOURNEY",
      value: createdYear
        ? `Joined ${createdYear} (${daysOnRoblox.toLocaleString()}d)`
        : "Roblox Player",
    },
    { label: "BADGES", value: `${badgeDisplay.toLocaleString()} in ${year}` },
    { label: "FRIENDS", value: `${friendsCount.toLocaleString()} Friends` },
    { label: "GROUPS", value: `${groupsCount.toLocaleString()} Groups` },
    { label: "TOP PICK", value: topGame },
  ];

  const rowsHtml = rows
    .map(
      (r) => `
      <div style="display:flex;align-items:center;justify-content:space-between;background:rgba(16,6,32,0.72);border:1px solid rgba(192,116,255,0.42);border-radius:6px;padding:10px 16px;margin-bottom:10px;">
        <span style="font-size:13px;font-weight:700;letter-spacing:2px;color:#c074ff;">${r.label}</span>
        <span style="font-size:18px;font-weight:700;color:#f7f0ff;max-width:290px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">${r.value}</span>
      </div>`
    )
    .join("");

  const html = `
    <div style="display:flex;width:900px;height:500px;background:linear-gradient(135deg,#190638 0%,#3b0d75 48%,#6b21a8 100%);padding:28px;font-family:sans-serif;position:relative;color:#f7f0ff;">
      <div style="display:flex;flex-direction:column;justify-content:space-between;width:360px;height:444px;position:relative;">
        <div style="display:flex;align-items:center;background:#140526;border:1px solid #c074ff;border-radius:6px;padding:8px 14px;align-self:flex-start;">
          <span style="font-size:14px;font-weight:800;letter-spacing:2px;color:#e3ccff;">VOIDSTRAP</span>
        </div>
        <div style="display:flex;align-items:center;justify-content:center;position:relative;height:330px;">
          <span style="position:absolute;right:10px;top:10px;font-size:84px;font-weight:900;color:rgba(227,204,255,0.22);letter-spacing:4px;">${year}</span>
          <img src="${avatarUrl}" width="320" height="320" style="object-fit:contain;" />
        </div>
        <div style="display:flex;align-items:center;background:#c074ff;border-radius:4px;padding:8px 16px;align-self:flex-start;">
          <span style="font-size:15px;font-weight:900;letter-spacing:2px;color:#140526;">WRAPPED ${year}</span>
        </div>
      </div>
      <div style="display:flex;flex-direction:column;justify-content:center;flex:1;padding-left:28px;">
        ${rowsHtml}
      </div>
    </div>
  `;

  return new ImageResponse(html, {
    width: 900,
    height: 500,
    headers: {
      "Cache-Control": "public, max-age=300",
    },
  });
}
