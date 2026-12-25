---
title: Launching and updates
description: How Voidstrap installs Roblox, keeps it updated, and what happens when you press Play.
---

## What happens at launch

1. Voidstrap checks for its own update, if **Automatically update Voidstrap** is on.
2. It checks for a new Roblox version and downloads anything missing. The launch button says **Update** when there is one.
3. It applies your FastFlags, mods and Roblox settings.
4. It starts Roblox and keeps running for activity tracking, Discord, overlays and the matchmaker.

Only one Roblox client runs at a time. **Prompt to confirm when launching another Roblox instance** stops a misclick from closing your game.

![The General tab on the Deployment page](../../../assets/shots/deployment.png)

## Choosing a Roblox version

The arrow beside **Save and Launch** opens the version picker.

| Version | What it is |
| --- | --- |
| **Roblox Player** | The normal client for playing |
| **Roblox Studio** | For making games |
| **Roblox VNG** | The Vietnam client. Windows only |
| **Roblox VR** | Plays through SteamVR, so it needs Steam. Windows only |
| **Smoothie** | An unofficial client that runs the Android version of Roblox on Windows. Coming in v2.1 |

On Linux and FreeBSD you run Roblox through another program instead. See [Linux](/platforms/linux/#choosing-a-runtime) and [FreeBSD](/platforms/freebsd/#rosemary).

:::danger[Roblox VNG is a one way trip]
Signing in to VNG for the first time moves your account to VNG, and you can no longer use it in the global Roblox app. Voidstrap cannot undo that, and neither can uninstalling VNG.
:::

:::note
Roblox VR only works with DirectX 11, so FastFlags that force Vulkan conflict with it. Overlays, shaders and Snap Tap don't show inside the headset.
:::

## Manager

![The Manager page](../../../assets/shots/manager.png)

On Windows, **Manager** shows every Roblox version you have installed, with its size. From here you can verify its files, reinstall it, move it or uninstall it. You can also cancel an install halfway through.

## Downloads

Voidstrap downloads several packages at once and splits each one into segments. Every file is checked, and Voidstrap switches to a mirror if a server fails. The **Installer** tab in [Settings](/features/settings/) has these options on Windows:

- **Download server**: where Roblox is downloaded from.
- **Concurrent downloads**: how many packages download at the same time.
- **Segments per file**: how many parts each package is split into.
- **Buffer size**: a larger buffer can help on fast connections.

The defaults suit most people.

## Deployment channel

**Production** is the normal channel. Others are Roblox test builds that come and go, and one that doesn't exist fails with a 403 or 404 error. Changing the channel removes your current Roblox version so the new one can install. It's in **Settings**, on the **Game** tab.

## Saving disk space

- **Compress Roblox installs** keeps Roblox packed while it's closed, about 40% smaller. Launching takes a second or two longer. Windows only.
- **Cleaner** removes old Roblox data and logs once they pass the age you set.
- **Clean Roblox cache** deletes Roblox's cache. Games load slower until it fills up again.
- **Force Roblox reinstallation** installs Roblox fresh on the next launch.

## Background behaviour

- **TASX optimization** runs Roblox at full speed while focused and throttles it while you're tabbed out.
- **Advanced General** can also limit how much CPU Roblox uses, and free up memory while Roblox is unfocused.
- **Disable RobloxCrashHandler** closes that extra process once Roblox has started. Windows only.

## FPS unlocker

Roblox's own menu stops at 240 FPS. **FPS unlocker**, on the **Roblox** tab of **Deployment**, raises that limit on Windows and Linux. It uses Roblox's own framerate setting, not a FastFlag. For a specific number, set the framerate cap on the [Global](/features/settings/#global-settings) page.

## Roblox window (Windows)

On **Deployment**, in the **Roblox** tab:

- Show the game name and server info in the title bar, or write your own title.
- Use the game's icon for the window and taskbar, or a custom icon per game or subplace.
- Choose normal, borderless or exclusive fullscreen.
- Add a Windows 11 backdrop to the frame.

Title and icon options also work on Linux. On Wayland they need [XWayland](/platforms/linux/#wayland).

## Snap Tap

When you hold two opposite keys, like `A` and `D`, the last one you pressed wins instead of both cancelling out. The default groups are `A D` and `W S`, and you can change them. Find it on **Deployment**, in the **Roblox** tab, on Windows, Linux and FreeBSD.

:::caution
Some games may not allow this. Check their rules first.
:::

## Controllers

The **Controller** page, also on the **Roblox** tab, sets up vibration and adaptive triggers for DualSense and Xbox controllers, with a live preview.

## Desktop app and closing

- **Don't exit to desktop app** closes Roblox fully when you leave a game. It's on the **Integrations** page, on Windows.
- **Launch Roblox without Voidstrap** closes Voidstrap as soon as Roblox starts. Overlays, Discord activity and every other in game feature stop working in this mode.
- **Voidstrap window behavior** keeps Voidstrap open while you play, reopens it when Roblox closes, or both. Windows only.

## Launching other programs

**Custom Integrations** starts other programs together with Roblox, and can close them when Roblox closes. **Add to Steam** puts Voidstrap in your Steam library.

## Shortcuts

![The Shortcuts page](../../../assets/shots/shortcuts.png)

The **Shortcuts** page makes desktop shortcuts for Roblox, Studio, Voidstrap's settings, or a single game. You can rename them and pick an icon.

## Install location and test builds

In **Settings**, on the **Voidstrap** tab:

- **Install location** moves Voidstrap to another folder. The app restarts when it's done. Windows only.
- **Include pre release versions** gives you test builds as soon as they're out. They can break, so leave it off unless you want new features first.
