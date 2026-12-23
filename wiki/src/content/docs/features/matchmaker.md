---
title: Voidstrap Matchmaker
description: How Voidstrap picks the closest server and how to control where you are placed.
---

The Voidstrap Matchmaker finds a Roblox server close to you instead of letting Roblox choose. It's **off by default**. Turn on **Pick my server for me** on **Deployment**, in the **Voidstrap Matchmaker** tab.

## How it picks a server

1. It lists the game's public servers.
2. It asks Roblox which datacenter each one is in.
3. It compares those datacenters with your approximate location.
4. It joins the best server with room.

If Roblox doesn't reveal where the servers are, Roblox chooses as normal. The search is time limited, so joining never hangs.

## Main options

- **What to join**: what matters most when choosing a server.
- **Ask before moving servers**: when a better server turns up after you join, Voidstrap asks first. Don't answer within 20 seconds and you stay where you are.
- **Preferred datacenter**: pick one on the map. Drag to move around and scroll to zoom. It's tried first, and Voidstrap only looks elsewhere when it has no room.

## Advanced options

- **Datacenters**: allow or block specific ones. You are moved out if Roblox puts you in a blocked one.
- **Skipped games**: games where Roblox always chooses. Add games that run their own matchmaking, such as lobbies that teleport you.
- **Stay in friend servers**: when you join a friend, keep their server even if a closer one exists.
- **How hard to search**: checking more servers finds better ones but takes longer.
- **Reconnect limit**: how many times Voidstrap may move you. The default is 3.
- **Retest datacenters**: measure your connection to them again, for example after moving house.

## Server browser

You can also pick a server yourself. Open the server browser from a game's details or from the [session dock](/features/overlays/#session-dock) while playing, and sort by ping or region.

| Message | Meaning |
| --- | --- |
| Server listing is paused | Roblox is rate limiting. Wait a moment. |
| Your location could not be found | Servers cannot be ranked by ping. |
| Roblox did not reveal where any of these servers are | Try again shortly. |
| Every server found is in a datacenter you blocked | Unblock one or let Roblox choose. |

## Join endpoint

The advanced page can change the Roblox join API used to locate servers. Only change it if joins stop working.
