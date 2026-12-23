---
title: Voidstrap mods
description: Sandboxed add-ons that change the Voidstrap app itself, and how to make and publish one.
---

Voidstrap mods change the **app**, not Roblox: widgets on the home page, new pages, custom cursors, sidebar changes or small automations. Open them from the **Pages** menu. They work on Windows, Linux and macOS.

To change Roblox itself, see [Mods](/features/mods/).

## Safety

Mods run in a sandbox. They cannot reach your files or accounts unless they ask for a permission.

| Permission | What it allows |
| --- | --- |
| `roblox-account` | Look up things about your account. Read only, and it never sees your login |
| `web` | Show certain websites, in a window or docked inside Voidstrap |
| `clipboard` | Use your clipboard |
| `files` | Read and write files |
| `native` | Run code outside the sandbox. Only for mods you fully trust |

The last four make it a **Powerful mod**. Those show an extra warning, and you approve them again each time they change.

If a mod asks for more than it needs, say no. A clock widget does not need your files.

## Installing

Open the **Library** tab and install one. Mods from **Verified** or **Trusted** authors install right away. For anything else, Voidstrap shows a warning and asks before it turns the mod on.

Search tips: `tag:theme`, `is:verified` or `by:name`.

Turn mods off or remove them on the same page. Did one break the look of the app? Press `Ctrl` + `Alt` + `Shift` + `M` to pause restyling.

## Making one

1. On the **Create** tab, start from a template: a dashboard, sidebar page, theme, FastFlags, game hooks, or a blank mod.
2. Write it in TypeScript or JavaScript with the `$` API, such as `$.ui` for widgets, `$.clock` for timers and `$.roblox` for Roblox requests.
3. Validate and test it, then reload. Errors show in the mod's problems list.

Share it with a friend by exporting it as a `.vsmod` file.

## Publishing

1. Run the preflight check and fix what it flags.
2. Sign in with GitHub. Voidstrap shows a code to enter on GitHub's site.
3. Publish. This opens a pull request on the public mods library, and it's listed after review. Comment `retry` on it to run the checks again.

A mod can have up to 64 files and 20 MB. To update one, raise its version and publish again.

:::note
Everything you publish is public, including your GitHub name.
:::

## Working with an AI tool

Voidstrap has an MCP bridge so tools can build mods for you. See [Connect an AI client](/guides/mcp/).
