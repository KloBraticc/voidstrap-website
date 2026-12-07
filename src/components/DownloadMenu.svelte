<script module>
  import { links } from "../data/site.js";

  const RELEASE_API = `https://api.github.com/repos/${links.repo}/releases/latest`;
  let cachedRelease = null;
  let inflightRequest = null;

  function detectArch(lower) {
    if (/(aarch64|arm64)/.test(lower)) return "ARM64";
    if (/(x86_64|amd64|x64)/.test(lower)) return "x64";
    return "";
  }

  function formatAsset(asset) {
    const name = asset.name || "";
    const lower = name.toLowerCase();
    const arch = detectArch(lower);
    const archSuffix = arch ? ` (${arch})` : "";
    const isArm = arch === "ARM64";

    if (lower.endsWith(".exe")) {
      return {
        label: arch ? `Windows ${arch} (.exe)` : "Windows (.exe)",
        rank: isArm ? 11 : 10
      };
    }
    if (lower.endsWith(".msi")) {
      return {
        label: arch ? `Windows ${arch} (.msi)` : "Windows (.msi)",
        rank: isArm ? 13 : 12
      };
    }
    if (lower.includes("osx") || lower.includes("macos") || lower.endsWith(".dmg")) {
      const macArch = isArm ? "Apple Silicon" : arch === "x64" ? "Intel" : "";
      const ext = lower.endsWith(".dmg") ? ".dmg" : lower.endsWith(".tar.gz") ? ".tar.gz" : "";
      const parts = ["macOS", macArch, ext ? `(${ext})` : ""].filter(Boolean);
      const baseRank = lower.endsWith(".dmg") ? 20 : 22;
      return {
        label: parts.join(" "),
        rank: baseRank + (isArm ? 0 : 1)
      };
    }
    if (lower.endsWith(".appimage.zsync")) {
      return { label: `Linux AppImage zsync${archSuffix}`, rank: isArm ? 71 : 70 };
    }
    if (lower.endsWith(".appimage")) {
      return { label: `Linux AppImage${archSuffix}`, rank: isArm ? 31 : 30 };
    }
    if (lower.endsWith(".deb")) {
      return { label: `Linux .deb${archSuffix}`, rank: isArm ? 33 : 32 };
    }
    if (lower.endsWith(".rpm")) {
      return { label: `Linux .rpm${archSuffix}`, rank: isArm ? 35 : 34 };
    }
    if (lower.endsWith(".flatpak")) {
      return { label: `Linux Flatpak${archSuffix}`, rank: isArm ? 37 : 36 };
    }
    if (lower.includes("linux") && lower.includes("musl")) {
      return { label: `Linux musl${archSuffix}`, rank: isArm ? 41 : 40 };
    }
    if (lower.includes("linux")) {
      return { label: `Linux Portable${archSuffix}`, rank: isArm ? 39 : 38 };
    }
    if (lower.endsWith(".apk")) {
      if (lower.includes("direct")) return { label: "Android Direct (.apk)", rank: 50 };
      if (lower.includes("play")) return { label: "Android Play (.apk)", rank: 51 };
      return { label: `Android${archSuffix} (.apk)`, rank: 52 };
    }
    if (lower.includes("aur")) {
      return { label: "AUR Metadata (.tar.gz)", rank: 60 };
    }

    return { label: name, rank: 90 };
  }

  async function fetchLatestRelease() {
    if (cachedRelease) return cachedRelease;
    if (!inflightRequest) {
      inflightRequest = fetch(RELEASE_API, {
        headers: { Accept: "application/vnd.github+json" }
      })
        .then(async (res) => {
          if (!res.ok) throw new Error(`HTTP ${res.status}`);
          const data = await res.json();
          const rawAssets = Array.isArray(data.assets) ? data.assets : [];
          const items = rawAssets
            .filter((a) => a && a.browser_download_url)
            .map((a) => {
              const { label, rank } = formatAsset(a);
              return {
                id: a.id ?? a.name,
                name: a.name,
                label,
                rank,
                url: a.browser_download_url
              };
            })
            .sort((a, b) => a.rank - b.rank || a.name.localeCompare(b.name));

          const counts = new Map();
          for (const item of items) counts.set(item.label, (counts.get(item.label) ?? 0) + 1);
          for (const item of items) {
            if ((counts.get(item.label) ?? 0) > 1) item.label = item.name;
          }

          cachedRelease = {
            tag: data.tag_name || data.name || "",
            url: data.html_url || links.releases,
            items
          };
          return cachedRelease;
        })
        .catch((err) => {
          inflightRequest = null;
          throw err;
        });
    }
    return inflightRequest;
  }
</script>

<script>
  let open = $state(false);
  let status = $state(cachedRelease ? "ready" : "idle");
  let release = $state(cachedRelease);
  let rootEl;
  let lastPointerType = "mouse";

  async function load(force = false) {
    if (force) {
      cachedRelease = null;
      inflightRequest = null;
    }
    if (cachedRelease) {
      release = cachedRelease;
      status = "ready";
      return;
    }
    if (status === "loading" && !force) return;
    status = "loading";
    try {
      release = await fetchLatestRelease();
      status = "ready";
    } catch {
      status = "error";
    }
  }

  function handleEnter() {
    open = true;
    load();
  }

  function handleLeave() {
    open = false;
  }

  function handleFocusOut(e) {
    if (!e.currentTarget.contains(e.relatedTarget)) {
      open = false;
    }
  }

  function handlePointerDown(e) {
    lastPointerType = e.pointerType || "mouse";
  }

  function handleTriggerClick(e) {
    if (lastPointerType === "touch") {
      e.preventDefault();
      open = !open;
      if (open) load();
    }
  }

  function handleWindowPointerDown(e) {
    if (open && rootEl && !rootEl.contains(e.target)) {
      open = false;
    }
  }
</script>

<svelte:window
  onkeydown={(e) => e.key === "Escape" && (open = false)}
  onpointerdown={handleWindowPointerDown}
/>

<div
  class="dl-menu"
  class:open
  role="group"
  aria-label="Download Voidstrap"
  bind:this={rootEl}
  onmouseenter={handleEnter}
  onmouseleave={handleLeave}
  onfocusin={handleEnter}
  onfocusout={handleFocusOut}
>
  <a
    class="trigger"
    href={release?.url || links.releases}
    rel="noopener noreferrer"
    aria-haspopup="menu"
    aria-expanded={open}
    onpointerdown={handlePointerDown}
    onclick={handleTriggerClick}
  >
    <svg class="dl-icon" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path
        fill-rule="evenodd"
        d="M12 16.4 5.4 9.8a.6.6 0 0 1 .42-1.02H9.8V3.5A1.5 1.5 0 0 1 11.3 2h1.4a1.5 1.5 0 0 1 1.5 1.5v5.28h3.98a.6.6 0 0 1 .42 1.02zM2 16.5A1.5 1.5 0 0 1 3.5 15h4.3l2.8 2.8a2 2 0 0 0 2.8 0l2.8-2.8h4.3a1.5 1.5 0 0 1 1.5 1.5v4a1.5 1.5 0 0 1-1.5 1.5h-17A1.5 1.5 0 0 1 2 20.5zm16.5 3.25a1 1 0 1 0 0-2 1 1 0 0 0 0 2z"
      />
    </svg>
    <span>Download</span>
    <svg
      class="chevron"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      stroke-width="2.2"
      stroke-linecap="round"
      stroke-linejoin="round"
      aria-hidden="true"
    >
      <path d="M6 9l6 6 6-6" />
    </svg>
  </a>

  {#if open}
    <div class="bridge">
      <div class="dropdown" role="menu" aria-label="Download Voidstrap builds">
        {#if status === "loading" || status === "idle"}
          <p class="state">Loading builds...</p>
        {:else if status === "error"}
          <p class="state">Couldn't fetch release files.</p>
          <div class="state-actions">
            <button type="button" class="mini" onclick={() => load(true)}>Retry</button>
            <a class="mini" href={links.releases} rel="noopener noreferrer">GitHub Releases</a>
          </div>
        {:else if release && release.items.length > 0}
          <div class="list">
            {#each release.items as item (item.id)}
              <a
                class="opt"
                role="menuitem"
                href={item.url}
                title={item.name}
                rel="noopener noreferrer"
                onclick={() => (open = false)}
              >
                {item.label}
              </a>
            {/each}
          </div>
          {#if release.tag}
            <a
              class="foot"
              role="menuitem"
              href={release.url}
              rel="noopener noreferrer"
              onclick={() => (open = false)}
            >
              {release.tag} on GitHub
            </a>
          {/if}
        {:else}
          <a class="opt" role="menuitem" href={links.releases} rel="noopener noreferrer">
            View all releases on GitHub
          </a>
        {/if}
      </div>
    </div>
  {/if}
</div>

<style>
  .dl-menu {
    position: relative;
    display: inline-flex;
  }

  .trigger {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    gap: .5rem;
    min-width: 150px;
    padding: .7rem 1rem .7rem 1.15rem;
    border-radius: 6px;
    background: var(--accent);
    border: 1px solid rgba(255, 255, 255, .18);
    color: #fff;
    text-decoration: none;
    cursor: pointer;
    font: 800 .95rem var(--display);
    font-stretch: 88%;
    text-transform: uppercase;
    letter-spacing: .03em;
    text-shadow: 0 1px 2px rgba(0, 0, 0, .3);
    user-select: none;
    -webkit-user-select: none;
  }

  .dl-menu.open .trigger,
  .trigger:hover,
  .trigger:active {
    background: #b993ff;
  }

  .dl-icon {
    width: 19px;
    height: 19px;
    flex: none;
    filter: drop-shadow(0 1px 1px rgba(0, 0, 0, .35));
  }

  .chevron {
    width: 16px;
    height: 16px;
    flex: none;
    margin-left: .05rem;
    filter: drop-shadow(0 1px 1px rgba(0, 0, 0, .35));
    transform: none;
    transition: none;
  }

  .bridge {
    position: absolute;
    top: 100%;
    left: 50%;
    transform: translateX(-50%);
    padding-top: 8px;
    z-index: 30;
  }

  .dropdown {
    min-width: 264px;
    max-width: calc(100vw - 24px);
    padding: .45rem;
    background: #141418;
    border: 1px solid rgba(255, 255, 255, .12);
    border-radius: 10px;
    box-shadow: 0 22px 54px rgba(0, 0, 0, .62);
    user-select: none;
    -webkit-user-select: none;
    animation: dl-in .14s ease-out;
  }

  .list {
    display: flex;
    flex-direction: column;
    max-height: min(68dvh, 420px);
    overflow-y: auto;
    overscroll-behavior: contain;
    scrollbar-width: thin;
    scrollbar-color: rgba(255, 255, 255, .18) transparent;
  }

  .opt {
    display: block;
    width: 100%;
    padding: .5rem .9rem;
    border-radius: 6px;
    color: #e4e4ea;
    text-align: center;
    text-decoration: none;
    font: 500 .9rem/1.35 var(--sans);
    white-space: nowrap;
    transition: background-color .12s ease, color .12s ease;
  }

  .opt:hover,
  .opt:focus-visible {
    background: rgba(255, 255, 255, .08);
    color: #fff;
    outline: none;
  }

  .foot {
    display: block;
    margin-top: .35rem;
    padding: .48rem .9rem .38rem;
    border-top: 1px solid rgba(255, 255, 255, .08);
    border-radius: 0 0 6px 6px;
    color: var(--muted);
    text-align: center;
    text-decoration: none;
    font: 500 .78rem/1.3 var(--mono);
    transition: color .12s ease, background-color .12s ease;
  }

  .foot:hover,
  .foot:focus-visible {
    color: var(--accent);
    background: rgba(255, 255, 255, .04);
    outline: none;
  }

  .state {
    margin: 0;
    padding: .75rem 1rem;
    color: var(--muted);
    text-align: center;
    font: 500 .86rem var(--sans);
  }

  .state-actions {
    display: flex;
    justify-content: center;
    gap: .45rem;
    padding: 0 .5rem .5rem;
  }

  .mini {
    padding: .42rem .75rem;
    border-radius: 6px;
    border: 1px solid rgba(255, 255, 255, .12);
    background: rgba(255, 255, 255, .06);
    color: #e4e4ea;
    font: 500 .8rem var(--sans);
    text-decoration: none;
    cursor: pointer;
  }

  .mini:hover,
  .mini:focus-visible {
    background: rgba(255, 255, 255, .12);
    color: #fff;
    outline: none;
  }

  @keyframes dl-in {
    from {
      opacity: 0;
      transform: translateY(-4px);
    }
    to {
      opacity: 1;
      transform: translateY(0);
    }
  }
</style>
