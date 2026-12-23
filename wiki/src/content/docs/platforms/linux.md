---
title: Linux
description: Running Roblox and Studio on Linux with Sober, Mocktail, Rosemary and Vinegar.
---

Roblox has no Linux version, so Voidstrap uses another program, called a runtime, to run it. The default ones are installed for you the first time you launch. To install Voidstrap itself, see [Install](/start/install/#linux-and-macos).

## Choosing a runtime

Use the arrow beside **Save and Launch** to switch.

| Runtime | Runs | Good to know |
| --- | --- | --- |
| **Sober** | Player | The default, and the best place to start |
| **Mocktail** | Player | Lots of performance and graphics options |
| **Rosemary** | Player and Studio | Experimental. Runs the macOS versions of Roblox |
| **Vinegar** | Studio | The default for Studio |

Each one has its own settings tab in **Integrations**. The defaults suit most people.

### Sober

Useful options include GameMode, HiDPI, touch mode, gamepad permission, sharpness and closing Sober when you leave a game. If the picture is broken, try **OpenGL**.

### Mocktail

**High Performance Engine** aims for less stutter by using more CPU, memory and disk space, including a 2 GB shader cache. If your graphics card has no working Vulkan driver, switch the graphics backend to OpenGL.

### Rosemary

If the game shows nothing, turn on the OpenGL option. If `Ctrl` + click acts like a right click, turn on the plain Ctrl click option.

### Vinegar

Applies your FastFlags to Studio, and has options for the renderer, graphics card and Discord.

## What works

FastFlags, mods, Discord Rich Presence, activity tracking, the matchmaker, overlays, Snap Tap and the equalizer all work with Sober. Windows only features are hidden, so you never see a switch that does nothing.

[Keystrokes](/features/overlays/#keystrokes) and Snap Tap need permission to read your keyboard. The app tells you when that's missing.

## Wayland

Sober runs on Wayland by itself. You only need **Run Roblox through XWayland** for:

- custom Roblox cursors
- the game name and icon on the Roblox window

Otherwise leave it off. With it on, the mouse can drift while you turn the camera.

Snap Tap also starts Sober on X11 while it's on.

## Something is wrong

- **Pictures or windows look broken**: update your graphics driver, and try OpenGL in the runtime's tab.
- **Roblox does not start**: try the other player runtime. If that works, the problem is in the first one.
- **Sober is stuck on its first setup**: open Sober once on its own, finish the setup, then go back to Voidstrap.

Still stuck? [Report it](/help/report-bug/) with your distribution, desktop and runtime.
