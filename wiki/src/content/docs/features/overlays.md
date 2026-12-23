---
title: Overlays and filters
description: The session dock, crosshair, keystrokes, music, server readout and screen filters.
---

Voidstrap draws overlays on top of Roblox while you play. They never touch the game itself, they just sit on top like a very polite sticker.

Find them in **Mods**, then **Customize**, then **Overlays**.

## Shortcuts

| Keys | What they do |
| --- | --- |
| `Ctrl` + `Alt` + `L` | Open or close the session dock |
| `Alt` + `F10` | Save a clip |
| `Alt` + `X` | Show or hide the crosshair. Turn this shortcut on first |

Change them on the **Keybindings** page.

## Session dock

The session dock is a bar you open while playing. It can hold:

- Roblox chat, your server and other servers, with **server hop** and **closest server**
- Your games, history and game reviews
- Music and a small web browser with tabs
- The Video Clipper
- Your Robux balance and purchases
- Quick switches for other overlays

In the dock's browser, start a search with `!yt` for YouTube, `!w` for Wikipedia, `!rbx` for Roblox or `!dev` for the Creator docs.

## Overlay Studio

**Overlay Studio** lets you drag every overlay where you want it on a picture of your screen. Start from a preset such as **Minimal Top Bar**, **Competitive HUD** or **Streamer Clean**, then save your own.

## Music

The **music island** shows what's playing and lets you skip or pause, including from Spotify. Windows and Linux.

## Server readout

Shows where your server is and a clock. The location comes from [ipinfo.io](https://ipinfo.io), and needs **Server location** on in [Integrations](/features/integrations/).

## Crosshair

A custom crosshair drawn above Roblox. Pick its shape, size and colour, or use a link to an image or GIF. Crosshairs have a code, so you can share yours or paste a friend's.

## Keystrokes

Shows your keys and clicks on screen, with clicks per second and optional sounds. Pick one of 8 themes or make your own in the editor with HTML and CSS. Great for videos, or for proving you really did press jump.

- **Linux**: Voidstrap needs permission to read your keyboard. Run this once, then log out and back in:

  ```bash
  sudo usermod -aG input $USER
  ```

- **macOS**: allow Voidstrap under **Privacy & Security**, **Input Monitoring**.

## Visual filters

- **Anti aliasing** smooths jagged edges.
- **Colour blindness** filters help you tell colours apart, or show how others see them.
- **Saturation**, **contrast**, **warmth**, **motion blur** and **frame generation** are Windows only.

These are on Windows and Linux, and use your graphics card. If your frame rate drops, turn them off first.

## Homepage background

Puts your own picture behind Roblox's home screen. macOS asks for **Screen Recording** access, because Voidstrap has to see when that screen is open.

## Notifications

Pop ups for joining a server, server location and, on Windows, screenshots you take.

## Overlays don't show

- Check that Roblox was started through Voidstrap and that **Launch Roblox without Voidstrap** is off.
- On Windows, use normal or borderless fullscreen instead of exclusive.
- They can't show inside a VR headset.
