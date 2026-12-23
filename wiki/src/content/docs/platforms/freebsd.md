---
title: FreeBSD
description: Try Voidstrap on FreeBSD with Rosemary.
---

:::caution[Early support]
FreeBSD is new and not part of the public releases yet. You have to build it yourself, and things may break.
:::

## What you need

- A 64 bit (x64) FreeBSD system with an **X11** session
- **Rosemary**, built and on your `PATH`. It's the only runtime that works on FreeBSD
- A Voidstrap package. See [Build for FreeBSD](/build/freebsd/)

## Install

1. Install the packages Voidstrap needs:

   ```bash
   pkg install icu libunwind libinotify brotli terminfo-db sdl3 curl ca-certificates libX11 libXext libXrandr libXinerama libXcursor libXi libXcomposite libXdamage libxkbcommon fontconfig freetype2 vulkan-loader mesa-libs sqlite3 libarchive krb5 xrandr xdg-utils
   ```

2. Extract the Voidstrap package and open a terminal in its folder.
3. Run the installer:

   ```bash
   ./install.sh
   ```

To try it without installing, run `./Voidstrap` instead.

For the Clipper, notifications and audio options, also install:

```bash
pkg install ffmpeg polkit libnotify desktop-file-utils gtk-update-icon-cache pipewire wireplumber pulseaudio
```

## What's different

Sober, Mocktail and Vinegar need Linux, so they aren't offered. Void Edit isn't available either.
