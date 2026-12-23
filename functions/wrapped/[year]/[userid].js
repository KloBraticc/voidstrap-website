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
    const res = await fetch(url, {
      headers: { Accept: "application/json" },
    });
    if (!res.ok) return null;
    return await res.json();
  } catch {
    return null;
  }
}

export async function onRequestGet({ params, request }) {
  const year = /^\d{4}$/.test(params.year || "") ? params.year : "2026";
  const userid = /^\d+$/.test(params.userid || "") ? params.userid : "1";
  const reqUrl = new URL(request.url);
  const sp = reqUrl.searchParams;

  const [user, thumb, friends, groups, badges] = await Promise.all([
    fetchJson(`https://users.roblox.com/v1/users/${userid}`),
    fetchJson(
      `https://thumbnails.roblox.com/v1/users/avatar?userIds=${userid}&size=420x420&format=Png&isCircular=false`
    ),
    fetchJson(`https://friends.roblox.com/v1/users/${userid}/friends/count`),
    fetchJson(`https://groups.roblox.com/v2/users/${userid}/groups/roles`),
    fetchJson(
      `https://badges.roblox.com/v1/users/${userid}/badges?limit=100&sortOrder=Desc`
    ),
  ]);

  const username = user?.name || `User${userid}`;
  const displayName = user?.displayName || username;
  const createdYear = user?.created ? new Date(user.created).getUTCFullYear() : null;
  const avatarUrl =
    thumb?.data?.[0]?.imageUrl || "https://voidstrapp.pages.dev/assets/img/brand/voidstrap.png";
  const friendsCount = typeof friends?.count === "number" ? friends.count : 0;
  const groupsCount = Array.isArray(groups?.data) ? groups.data.length : 0;
  const badgeList = Array.isArray(badges?.data) ? badges.data : [];
  const badgesYearCount = badgeList.filter((b) => {
    if (!b?.created) return false;
    return String(new Date(b.created).getUTCFullYear()) === year;
  }).length;

  let qBadges = sp.get("b");
  const dParam = sp.get("d");
  if (dParam) {
    try {
      const b64 = dParam.replace(/-/g, "+").replace(/_/g, "/");
      const parsed = JSON.parse(atob(b64));
      if (parsed && parsed.b !== undefined) qBadges = String(parsed.b);
    } catch {}
  }
  const badgeDisplay = qBadges && /^\d+$/.test(qBadges)
    ? Number(qBadges)
    : (badgesYearCount > 0 ? badgesYearCount : badgeList.length);

  const title = `${displayName} (@${username}) — Voidstrap Wrapped ${year}`;
  const parts = [];
  if (createdYear) parts.push(`Joined ${createdYear}`);
  parts.push(`${badgeDisplay.toLocaleString()} Badges`);
  parts.push(`${friendsCount} Friends`);
  parts.push(`${groupsCount} Groups`);
  const description = parts.join(" • ");
  const canonicalUrl = `https://voidstrapp.pages.dev/wrapped/${year}/${userid}${reqUrl.search}`;
  const cardImageUrl = `https://voidstrapp.pages.dev/wrapped/${year}/${userid}/card.png${reqUrl.search}`;

  const html = `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <title>${escapeHtml(title)}</title>
  <meta name="theme-color" content="#a855f7" />
  <meta property="og:type" content="website" />
  <meta property="og:site_name" content="Voidstrap Wrapped ${escapeHtml(year)}" />
  <meta property="og:url" content="${escapeHtml(canonicalUrl)}" />
  <meta property="og:title" content="${escapeHtml(title)}" />
  <meta property="og:description" content="${escapeHtml(description)}" />
  <meta property="og:image" content="${escapeHtml(cardImageUrl)}" />
  <meta name="twitter:card" content="summary_large_image" />
  <meta name="twitter:title" content="${escapeHtml(title)}" />
  <meta name="twitter:description" content="${escapeHtml(description)}" />
  <meta name="twitter:image" content="${escapeHtml(cardImageUrl)}" />
  <script>window.location.replace("https://voidstrapp.pages.dev/");</script>
</head>
<body style="background:#040108;color:#f7f0ff;font-family:sans-serif;display:flex;align-items:center;justify-content:center;height:100vh;margin:0;">
  <a href="https://voidstrapp.pages.dev/" style="color:#c074ff;">Redirecting to Voidstrap...</a>
</body>
</html>`;

  return new Response(html, {
    headers: {
      "Content-Type": "text/html; charset=utf-8",
      "Cache-Control": "public, max-age=300",
    },
  });
}
