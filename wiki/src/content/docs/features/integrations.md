---
title: Integrations
description: Activity tracking, Discord Rich Presence, sound, music and window control.
---

![The Integrations page](../../../assets/shots/integrations.png)

## Activity tracking

Voidstrap reads Roblox's log file to know which game and server you are in. Nothing is injected into Roblox. Discord activity, the server readout and game history all need this, so leave it on.

**Join Game Notification** shows the game and server location when you join.

### Friends and favorites

Get a notification when friends come online, show your Roblox favorites in the [Library](/features/library/), and hear about it when a favorite game updates.

## Discord Rich Presence

Shows the game you are playing on your Discord profile, with its icon and how long you have played. The **Discord** tab decides what else people see:

- **Allow activity joining** adds a join button.
- **Party size** shows how full your server is.
- **Show Roblox account** adds your username.
- **Discord invites** let friends join from an invite in chat. Off by default.
- **Advanced** options change the name, image and details shown.

In Roblox Studio it shows the place you are building instead.

If your status does not show, check that Discord's own **Share my activity** setting is on. It is always that setting. Always.

## Server location

Shows where your server is when you join, using [ipinfo.io](https://ipinfo.io).

## Audio

- **Quiet when unfocused** (Windows): lowers Roblox while you use another window.
- **Output device** (Windows): sends Roblox to a different speaker or headset than everything else.
- **Loudness** (Windows): evens out loud and quiet sounds.
- **Equalizer** (Linux): changes only Roblox's sound, through PipeWire.
- **Music player**: play your own music or control Spotify without leaving the game. See the [music island](/features/overlays/#music).

## Network

- **MTU** limits packet size for every app on your computer. It needs admin, stays after a restart, and may not improve ping. It is a dial, not a magic button. Find it on **Deployment**, under **Advanced General**.
- **SwiftTunnel** routes only Roblox through a different network path. It's a separate app you add from [Extensions](/features/rishade/).

## Desktop app and more

**Don't exit to desktop app** (Windows) closes Roblox fully when you leave a game instead of going back to its home screen. The app warns that this breaks some things, so turn it off if Roblox closes when it shouldn't.

## Window control

Lets games move, resize, retitle and fade the Roblox window. Windows only and off by default. You can turn off movement, title or transparency separately. Making a game? See [Window control for developers](/guides/window-control/).

## Looking for something else?

Snap Tap, controllers and the FPS unlocker are on [Deployment](/features/launching/). Linux and FreeBSD runtimes add their own tabs here, covered in [Linux](/platforms/linux/) and [FreeBSD](/platforms/freebsd/#rosemary).
