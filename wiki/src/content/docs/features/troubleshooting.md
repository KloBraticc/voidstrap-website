---
title: Troubleshooting
description: Fixes for the most common problems, and how to send useful logs.
---

Before anything else: close every Roblox window and try again. Turning it off and on again is a classic for a reason.

## Roblox does not launch

Try these in order, launching after each one:

1. Turn off mods and FastFlags you added recently.
2. Use **Clean Roblox cache** on **Deployment**, under **Advanced General**.
3. Turn on **Force Roblox reinstallation** in **Settings**, on the **Game** tab.
4. Restart your computer.

On Linux or FreeBSD, also see [Linux problems](/platforms/linux/#something-is-wrong) or [FreeBSD problems](/platforms/freebsd/#something-is-wrong).

## My changes don't do anything

- Press **Save**. Changes aren't kept until you do.
- Close every Roblox window and launch again **through Voidstrap**.
- For FastFlags, check the flag is on [the allowlist](/features/fastflags/#the-allowlist).

## 403 or 404 while downloading

Your deployment channel does not exist right now. Switch back to **Production** in **Settings**, on the **Game** tab.

## Roblox runs badly

Turn off overlays and visual filters first, then app effects, then FastFlags. Update your graphics driver too.

## Server listing is paused

Roblox is rate limiting requests. Wait a minute.

## Discord does not show your game

- In Discord, open **Settings**, then **Activity Privacy**, and turn on sharing your activity. It is nearly always this one.
- In Voidstrap, check **Integrations**: **Enable activity tracking** and the game activity option on the **Discord** tab must both be on.
- Use the Discord desktop app, not the browser.

## An option from this wiki is missing

It may not apply to your system, or you may have an older version. This wiki describes Voidstrap 2.0. Use `Ctrl` + `K` to search the app.

## Windows says Voidstrap is a virus

Security tools can be wary of new or unsigned apps, but don't assume every warning is a mistake. Delete the file and download it again from the [official releases](https://github.com/KloBraticc/Voidstrap/releases/latest). If it still happens, [report it](/help/report-bug/).

## Sending logs

Choose **Create a support file** from the **Support** menu. It saves a file to your desktop with your computer username and Roblox account names removed. Look through it, then attach it when you [report a bug](/help/report-bug/).
