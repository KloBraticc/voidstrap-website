export const site = {
  name: "Voidstrap",
  url: "https://voidstrapp.pages.dev",
  title: "Voidstrap | Open-source Roblox bootstrapper",
  description: "Open-source Roblox bootstrapper with custom themes, FastFlags, mods and closest server joining."
};

const github = "https://github.com/KloBraticc/Voidstrap";

export const links = {
  github,
  releases: `${github}/releases/latest`,
  contributors: `${github}/graphs/contributors`,
  license: `${github}/blob/main/LICENSE`,
  library: "https://github.com/KloBraticc/voidstrap-mods-library",
  wiki: "https://wiki.voidstrapp.pages.dev",
  android: "https://wiki.voidstrapp.pages.dev/start/android/",
  discord: "https://discord.gg/5tJBqBH8ck",
  x: "https://x.com/VoidstrapDev",
  youtube: "https://www.youtube.com/@ReallLivvyy"
};

export const menu = [
  { title: "Explore", items: [
    { label: "Home", href: "/#top", note: "Back to the top and the quick download buttons.", art: 0 },
    { label: "Most played", href: "/#features", note: "The game everyone is playing right now.", art: 3 },
    { label: "News", href: "/news", note: "Releases and announcements, newest first.", art: 8 },
    { label: "Mods", href: "/#mods", note: "See how Voidstrap mods are checked and run.", art: 9 }
  ] },
  { title: "Resources", items: [
    { label: "Download", href: links.releases, note: "Grab the latest release for your system.", art: 4 },
    { label: "Changelog", href: "/changelog", note: "See what changed in every release.", art: 12 },
    { label: "Wiki", href: links.wiki, note: "Guides, settings and troubleshooting.", art: 5 },
    { label: "Mods library", href: "/mods", note: "Browse and publish community mods.", art: 10 }
  ] },
  { title: "Community", items: [
    { label: "GitHub", href: links.github, note: "Source code, issues and pull requests.", art: 6 },
    { label: "Discord", href: links.discord, note: "Chat with the community and get help.", art: 11 },
    { label: "Contributors", href: links.contributors, note: "The people who build Voidstrap.", art: 1 }
  ] }
];

export const footer = [
  { label: "Download", href: links.releases },
  { label: "News", href: "/news" },
  { label: "Changelog", href: "/changelog" },
  { label: "Mods library", href: "/mods" },
  { label: "Wiki", href: links.wiki },
  { label: "Source code", href: links.github },
  { label: "Contributors", href: links.contributors },
  { label: "License", href: links.license }
];

export const socials = [
  { label: "GitHub", href: links.github, icon: "github" },
  { label: "Discord", href: links.discord, icon: "discord" },
  { label: "X", href: links.x, icon: "x" },
  { label: "YouTube", href: links.youtube, icon: "youtube" }
];

const install = "curl -fsSL https://voidstrapp.pages.dev/install.sh | sh";

export const packages = [
  { system: "Windows", items: [
    { label: "Windows", command: "irm https://voidstrapp.pages.dev/quick-install | iex", note: "Run in PowerShell. Windows 10 and above." }
  ] },
  { system: "macOS", items: [
    { label: "MacOS", command: `${install} -s -- macos`, note: "Run in Terminal. Detects Apple silicon or Intel, verifies the latest build and installs it to your Applications folder. macOS support is in testing." }
  ] },
  { system: "Linux", items: [
    { label: "Linux (auto)", command: install, note: "The installer detects your distro and CPU, then verifies the latest package." },
    { label: "DEB", command: `${install} -s -- deb`, note: "Debian, Ubuntu, Linux Mint and Pop!_OS." },
    { label: "RPM", command: `${install} -s -- rpm`, note: "Fedora and openSUSE." },
    { label: "Arch", command: `${install} -s -- aur`, note: "Arch, Manjaro and EndeavourOS. Needs base-devel." },
    { label: "Flatpak", command: `${install} -s -- flatpak`, note: "Any distro with Flatpak. Installs for your user only." },
    { label: "AppImage", command: `${install} -s -- appimage`, note: "Most distros. Needs libfuse2." },
    { label: "Portable", command: `${install} -s -- portable`, note: "Any glibc distro. No root needed." },
    { label: "musl", command: `${install} -s -- portable-musl`, note: "Alpine and other musl distros. No root needed." }
  ] }
];
