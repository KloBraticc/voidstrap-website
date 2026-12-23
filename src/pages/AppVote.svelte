<script>
  const MOD_ID = /^(?:[0-9]{1,20}\/[a-z0-9][a-z0-9._-]{0,99}|news\/[a-z0-9][a-z0-9-]{0,99})$/i;
  const params = new URLSearchParams(location.search);
  const done = location.pathname.replace(/\/+$/, "") === "/vote/done";
  const modId = params.get("mod") || "";
  const value = Number(params.get("v"));
  const universeId = /^[1-9]\d{0,15}$/.test(params.get("game") || "") ? Number(params.get("game")) : 0;
  const target = universeId
    ? { api: "/api/game-of-the-month", action: "gotm", body: { universeId } }
    : { api: "/api/mod-votes", action: "vote", body: { modId, vote: value } };
  const valid = universeId > 0 || MOD_ID.test(modId) && [-1, 0, 1].includes(value);
  const errors = {
    404: "This game does not have enough visits.",
    409: "You already voted this month.",
    423: "Voting is closed until next month."
  };
  let host;
  let closed = $state(false);
  let picked = $state(null);
  let confirm = $state(null);
  let message = $state(done ? (params.has("error") ? errors[params.get("error")] || "Your vote could not be saved." : "Your vote was saved.") : valid ? "Confirming your vote..." : "This vote link is not valid.");

  const finish = (query) => location.replace("/vote/done?" + new URLSearchParams(query));

  function loadTurnstile() {
    return new Promise((resolve, reject) => {
      const script = document.createElement("script");
      script.src = "https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit";
      script.async = true;
      script.onload = () => (window.turnstile ? resolve(window.turnstile) : reject(new Error("missing")));
      script.onerror = () => reject(new Error("load"));
      document.head.appendChild(script);
    });
  }

  async function run() {
    try {
      const info = await fetch(target.api + (universeId ? `?game=${universeId}` : ""), { cache: "no-store", signal: AbortSignal.timeout(8000) });
      const { siteKey, locked, mine, picked: game } = info.ok ? await info.json() : {};
      if (!siteKey) {
        message = "Voting is turned off right now.";
        closed = true;
        return;
      }
      if (locked) return finish({ error: "423" });
      if (mine) return finish({ error: "409" });
      if (universeId && !window.chrome?.webview) {
        if (!game) return finish({ error: "404" });
        picked = game;
        message = `Vote for ${game.name}`;
        await new Promise((resolve) => { confirm = resolve; });
        confirm = null;
        message = "Confirming your vote...";
      }
      const turnstile = await loadTurnstile();
      const token = await new Promise((resolve, reject) => {
        const timer = setTimeout(() => reject(new Error("timeout")), 120000);
        turnstile.render(host, {
          sitekey: siteKey,
          action: target.action,
          theme: "dark",
          callback: (t) => { clearTimeout(timer); resolve(t); },
          "error-callback": () => { clearTimeout(timer); reject(new Error("verify")); },
          "expired-callback": () => { clearTimeout(timer); reject(new Error("expired")); }
        });
      });
      const response = await fetch(target.api, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...target.body, token }),
        signal: AbortSignal.timeout(10000)
      });
      if (!response.ok) return finish({ error: String(response.status) });
      const result = await response.json();
      if (universeId) return finish({ game: String(result.universeId), votes: String(result.votes) });
      finish({ likes: String(result.likes), dislikes: String(result.dislikes), vote: String(result.vote) });
    } catch {
      finish({ error: "403" });
    }
  }

  $effect(() => {
    if (!done && valid) run();
  });
</script>

<main class="vote">
  <img src={picked?.icon || "/assets/img/brand/voidstrap-256.webp"} alt="" width="56" height="56" draggable="false" />
  <p>{message}</p>
  {#if confirm}
    <small>You get one vote a month and it cannot be changed.</small>
    <button type="button" onclick={confirm}>Vote</button>
  {/if}
  <div bind:this={host}></div>
  {#if done || closed}<small>You can close this window.</small>{/if}
</main>

<style>
  .vote { min-height: 100svh; display: grid; place-content: center; justify-items: center; gap: .9rem; padding: 1.5rem; text-align: center; user-select: none; -webkit-user-select: none; }
  img { border-radius: 12px; }
  p { margin: 0; max-width: 26rem; overflow-wrap: anywhere; font: 600 1rem var(--sans); }
  button { height: 42px; padding: 0 2rem; border: 0; border-radius: 6px; background: var(--accent); color: #fff; font: 800 .9rem var(--display); font-stretch: 88%; letter-spacing: .04em; text-transform: uppercase; cursor: pointer; }
  button:hover { filter: brightness(1.1); }
  button:focus-visible { outline: 2px solid #fff; outline-offset: 2px; }
  small { color: var(--muted); }
</style>
