---
title: Connect an AI client (MCP)
description: Let an MCP client manage Voidstrap settings, themes, mods and diagnostics.
---

MCP lets a compatible AI client manage Voidstrap's settings, themes, mods and diagnostics. It works on Windows, Linux and macOS. Keep Voidstrap open while connected.

:::caution
A connected client can change your app settings and files. Review what it does, and check its privacy settings before sharing logs.
:::

## Connect

1. In Voidstrap, open the connection dialog from the app menu, or the plug button in an editor.
2. Select your client and click **Connect**.
3. Restart the client.
4. Ask it to call `get_voidstrap_overview` to check the connection.

## Manual setup

Your client must support local `stdio` servers. Add this to its MCP settings, using your own path to Voidstrap:

```json
{
  "mcpServers": {
    "voidstrap": {
      "command": "C:\\path\\to\\Voidstrap.exe",
      "args": ["mcp", "stdio"]
    }
  }
}
```

On Linux and macOS, use the path to the `Voidstrap` executable instead.

## What it can do

- Read and change settings, FastFlags and Roblox mods
- Make app themes, launcher themes and keystroke themes
- Create and test [Voidstrap mods](/features/voidstrap-mods/)
- Find and fix problems using Voidstrap's logs
- Launch Roblox

It can list your saved accounts, but it can't read their logins. New Voidstrap mods still wait for you to approve them.

## Learn the tools

Ask the client to call `get_guide` with `{"topic":"workflow"}`. It explains the tools and links to the theme, mod and troubleshooting guides.

## Disconnect

Disable or remove the `voidstrap` server in your client.

## It doesn't connect

- Check that Voidstrap is open.
- Restart the client completely after connecting.
- For manual setup, check the path. In JSON on Windows, every `\` must be written as `\\`.
