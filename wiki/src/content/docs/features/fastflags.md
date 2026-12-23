---
title: FastFlags
description: The FastFlags Roblox allows you to change, and how to set them in Voidstrap.
---

FastFlags are Roblox's internal switches. Roblox only reads a small **allowlist** of them from local files, and ignores everything else. So this page only covers flags on that list, because the rest simply do nothing, no matter how cool the forum post made them sound.

![Allow Voidstrap to manage Fast Flags must be on](../../../assets/shots/fastflags.png)

## Turning it on

On **FastFlag Settings**, keep **Allow Voidstrap to manage Fast Flags** on. **Apply Fast Flags to** picks the Roblox player, Roblox Studio, or both. Save, and your changes apply the next time Roblox starts.

## Presets

You don't need to know any flag names. **FastFlag Settings** has simple switches and sliders for the useful ones:

- Rendering mode, texture quality, anti aliasing and display scaling
- Grass distance and movement. Setting the distance to 0 removes grass
- Mesh detail, graphics level and gray sky

Hover over an option to see a before and after preview. Mesh detail and the graphics level override can look strange in some games, so change those last.

### Advanced FFlags

This page swaps Roblox's particle, stud, water and terrain textures for simpler ones. Start from the **Balanced**, **Performance** or **Quality** profile. These are texture swaps, not flags, so the allowlist doesn't affect them.

## The allowlist

Voidstrap reads the current list straight from Roblox, so it is always up to date. At the time of writing it is:

### Rendering API

| Flag | What it does |
| --- | --- |
| `FFlagDebugGraphicsPreferD3D11` | Prefer Direct3D 11 |
| `FFlagDebugGraphicsPreferVulkan` | Prefer Vulkan |
| `FFlagDebugGraphicsPreferOpenGL` | Prefer OpenGL |

### Quality

| Flag | What it does |
| --- | --- |
| `DFIntDebugFRMQualityLevelOverride` | Forces the graphics quality level |
| `DFFlagTextureQualityOverrideEnabled` | Turns on the texture quality override |
| `DFIntTextureQualityOverride` | Texture quality to force |
| `FIntDebugForceMSAASamples` | Anti-aliasing (MSAA) samples |
| `DFFlagDisableDPIScale` | Keeps render quality on scaled displays |

### Grass and sky

| Flag | What it does |
| --- | --- |
| `FIntFRMMinGrassDistance` | Closest distance grass is drawn |
| `FIntFRMMaxGrassDistance` | Farthest distance grass is drawn |
| `FIntGrassMovementReducedMotionFactor` | How much grass sways |
| `FFlagDebugSkyGray` | Plain gray sky |

### Geometry

| Flag | What it does |
| --- | --- |
| `DFIntCSGLevelOfDetailSwitchingDistance` | Base distance for mesh detail switching |
| `DFIntCSGLevelOfDetailSwitchingDistanceL12` | Detail level 1 to 2 distance |
| `DFIntCSGLevelOfDetailSwitchingDistanceL23` | Detail level 2 to 3 distance |
| `DFIntCSGLevelOfDetailSwitchingDistanceL34` | Detail level 3 to 4 distance |
| `DFFlagDebugPauseVoxelizer` | Pauses the voxel lighting update |

### Window

| Flag | What it does |
| --- | --- |
| `FFlagHandleAltEnterFullscreenManually` | Changes how Alt and Enter toggles fullscreen |

Roblox can change this list at any time. **FastFlag Settings** always shows the current one.

:::tip
Want more FPS? The FPS flag is not on the allowlist. Use Roblox's own framerate cap on the [Global](/features/settings/#global-settings) page instead.
:::

## FastFlag editor

**FastFlag Editor** lists your flags one by one. You can:

- Add, edit, find and copy flags
- Import flags as JSON, or drop a JSON file on the page
- Export your flags to share them
- Save sets of flags as profiles and switch between them
- Undo with `Ctrl` + `Z`, redo with `Ctrl` + `Y`, and look back through your history

## NVIDIA settings

On Windows with an NVIDIA card, the **NVIDIA FFlags** tab changes your driver's own profile for Roblox. You can edit single settings or import a `.nip` file. **Reset NIP** puts the driver profile back. These are driver settings, so Roblox's allowlist doesn't apply.

:::caution
Only import `.nip` files from people you trust, and write down what you change.
:::

## Something broke

Turn on **Reset everything to defaults**, or delete the flag you just added and relaunch. Nine times out of ten, it is the flag from five minutes ago.
