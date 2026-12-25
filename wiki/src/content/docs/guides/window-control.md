---
title: Window control for game developers
description: Move, resize, retitle and fade the Roblox window from your own game with a few lines of Luau.
---

Window control lets your game change the player's Roblox window: move and resize it, remove its border, change its title and make it see through. It uses the same `[BloxstrapRPC]` message format as Corestrap (formerly Bloxstrap) and Funkstrap, so games written for Funkstrap work in Voidstrap too.

:::note
Window control only works on Windows. Players must turn on **Integrations › Window Control › Allow window control** (it is off by default) and activity tracking. Everything resets when they leave your game.
:::

:::caution
This page describes the version after 2.0.0.0. In 2.0.0.0, games that use the Funkstrap SDK do nothing, `StartWindow`, `StopWindow`, `color` and `useAlpha` are ignored, the scale has to be in every `SetWindow` message, and messages past 60 per second are dropped.
:::

## How it works

A LocalScript prints a line that starts with `[BloxstrapRPC]` followed by JSON. Roblox writes the line to its log, Voidstrap reads the log and applies the command. Nothing is sent over the network, and players without Voidstrap just see a line in their output.

## Add it to your game

Put a LocalScript in **StarterPlayer › StarterPlayerScripts**:

```lua
local HttpService = game:GetService("HttpService")

local function send(command, data)
	print("[BloxstrapRPC] " .. HttpService:JSONEncode({ command = command, data = data }))
end

send("SetWindowTitle", "Hello from my game")
send("SetWindow", { x = 100, y = 100, width = 800, height = 600, scaleWidth = 1920, scaleHeight = 1080 })
task.wait(3)
send("SetWindowTransparency", { transparency = 0.6 })
task.wait(3)
send("SetWindowBorderless", true)
task.wait(3)
send("ResetWindow")
```

Publish the place and join it through Voidstrap. Pressing Play in Studio does not work, because Studio does not run through Voidstrap.

## Commands

| Command | Data | What it does |
| --- | --- | --- |
| `StartWindow` | none | Optional. Tells Voidstrap to read messages quickly for the next minute, so your first move is not late. |
| `StopWindow` | none | Resets everything: position, size, border, title and transparency. |
| `SetWindow` | `{ x, y, width, height, scaleWidth, scaleHeight, reset }` | Moves and resizes the window. Every field is optional. |
| `ResetWindow` | none | Puts the window back where it was before your game moved it. |
| `SetWindowBorderless` | `true` or `false` | Removes or restores the window border. |
| `SetWindowTitle` | a string | Changes the window title. An empty string or `Roblox` restores it. |
| `SetWindowTransparency` | `{ transparency, color, useAlpha }` | Fades the window, or makes one color see through. |

### Position and size

`x`, `y`, `width` and `height` are measured on a screen of `scaleWidth` by `scaleHeight` and scaled to the player's monitor, so `scaleWidth = 1920, scaleHeight = 1080` lets you think in 1080p on any display. Without the scale fields, values are real pixels. On a PC with several monitors, `0, 0` is the top left of the monitor the window was on when you first moved it.

Voidstrap remembers every field, so you only need to send what changes. Send the scale once and then just `x` and `y` to animate:

```lua
send("StartWindow")
send("SetWindow", { width = 800, height = 600, scaleWidth = 1920, scaleHeight = 1080 })
for x = 0, 1000, 10 do
	send("SetWindow", { x = x, y = 200 })
	task.wait()
end
send("StopWindow")
```

`reset = true` does the same as `ResetWindow`. The scale is kept until `StopWindow` or until the player leaves.

### Transparency

`transparency` goes from `1`, solid, to `0`, the most see through.

To make a single color see through instead of the whole window, set `color` and `useAlpha = false`. The color is a string in `0xBBGGRR` order, with blue first, so pure red is `"0x0000FF"`:

```lua
send("SetWindowTransparency", { transparency = 0, color = "0x0000FF", useAlpha = false })
```

In this mode `transparency` only has to be below `1`, and the rest of the window stays solid. Send `{ transparency = 1 }` to turn it off, and `useAlpha = true` to go back to fading.

## Using the Funkstrap SDK

The Funkstrap SDK works without changes. It waits until it finds `rbxasset://bloxstrap/enabled.png` and a file named after your game's universe ID in the same folder. Voidstrap creates both while window control is on, and the second one tells the SDK what the player allows. Wallpaper, desktop and window color control are not supported and are always reported as off.

## Limits

- The window is never smaller than 200 by 150. It can go partly off screen, but a 200 by 150 piece always stays visible.
- Transparency never goes below about 10 percent, so the window cannot vanish.
- Titles are cut at 256 characters.
- Window messages have no rate limit. If they arrive faster than the window can move, Voidstrap skips to the newest one. Other `[BloxstrapRPC]` messages are limited to 60 per second.
- If the player goes fullscreen, Voidstrap waits until they leave fullscreen before it puts the window back.
- Players can turn off movement, title or transparency one by one, and doing so mid game undoes that change right away.

## Troubleshooting

If nothing happens, check that the setting is on, that you joined through Voidstrap, and search the Voidstrap log for `WindowController`. It names each command the first time your game sends it, and says when a command was ignored because the player turned it off.
