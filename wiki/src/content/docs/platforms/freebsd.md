---
title: FreeBSD
description: Run Voidstrap on FreeBSD with Rosemary.
---

Voidstrap runs on 64-bit (x64) FreeBSD with **Rosemary** as the runtime. FreeBSD support is in beta, and it needs an **X11** session.

## What you need

- A 64-bit (x64) FreeBSD system with an **X11** session
- An internet connection on first launch, so Voidstrap can download Rosemary
- The packages listed below

## Download and install

1. Get `Voidstrap_<version>_freebsd-x64.tar.gz` from the [latest release](https://github.com/KloBraticc/Voidstrap/releases/latest). FreeBSD packages are included starting with version 2.0.
2. Install the packages Voidstrap needs:

   ```bash
   pkg install icu libunwind libinotify brotli terminfo-db sdl3 curl ca-certificates libX11 libXext libXrandr libXinerama libXcursor libXi libXcomposite libXdamage libxkbcommon fontconfig freetype2 vulkan-loader mesa-libs sqlite3 libarchive krb5 xrandr xdg-utils
   ```

3. Extract the archive and open a terminal in its folder.
4. Run the installer:

   ```bash
   ./install.sh
   ```

   It installs Voidstrap to `~/.local/lib/voidstrap` and adds the `voidstrap` command, a menu entry and the icon. To install it somewhere else, set `PREFIX` to an absolute path:

   ```bash
   PREFIX=$HOME/apps ./install.sh
   ```

5. Start Voidstrap from your app menu, or run `voidstrap`.

To try it without installing, run `./Voidstrap` from the extracted folder instead.

Voidstrap updates itself in place, so keep its folder writable.

## Rosemary

Rosemary is the only runtime on FreeBSD. Sober, Mocktail and Vinegar need Linux, so they aren't offered. Voidstrap downloads and installs Rosemary the first time you launch Roblox, and keeps it updated. Rosemary has its own settings tab in [Integrations](/features/integrations/).

If Rosemary can't download, install it yourself and put the `rosemary` binary on your `PATH`.

## Optional packages

For the Clipper, Snap Tap, notifications, links, audio and menu updates, also install:

```bash
pkg install onnxruntime ffmpeg polkit libnotify desktop-file-utils gtk-update-icon-cache pipewire wireplumber pulseaudio
```

Snap Tap and keystrokes need permission to read your keyboard. Use **Grant keyboard access** in Voidstrap when it asks. This needs `polkit`.

## What works

Launching Roblox and Roblox Studio through Rosemary, FastFlags, mods, Discord Rich Presence, activity tracking, the matchmaker, overlays, the Clipper, Snap Tap, keystrokes and [Voidstrap mods](/features/voidstrap-mods/).

## What's different

- Void Edit isn't available.
- The embedded web browser isn't available.
- RiShade is coming in v2.1 and can't be used right now. See [RiShade](/features/rishade/#rishade).

## Something is wrong

- **Voidstrap does not open:** start it from an X11 session, or set `DISPLAY`.
- **Pictures or windows look broken:** check that `mesa-libs` and `vulkan-loader` are installed, and update your graphics drivers.
- **Roblox does not start:** check that Rosemary installed. If it didn't, install Rosemary yourself and put `rosemary` on your `PATH`.
- **Snap Tap or keystrokes do nothing:** use **Grant keyboard access** in Voidstrap. Sign out and back in if it still can't see your keyboard.

Still stuck? [Report it](/help/report-bug/) with your FreeBSD version, desktop and Rosemary version.
