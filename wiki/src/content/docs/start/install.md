---
title: Install Voidstrap
description: Install, update or remove Voidstrap on Windows, Linux, macOS, FreeBSD or Android.
---

Voidstrap is free and runs on Windows 10 and newer, Linux, macOS, FreeBSD and Android. Pick your system below.

## Windows

Open PowerShell and run:

```powershell
irm https://voidstrapp.pages.dev/quick-install | iex
```

Or do it by hand:

1. Download the [latest release](https://github.com/KloBraticc/Voidstrap/releases/latest).
2. Run `Voidstrap.exe` and finish the setup.
3. Open Voidstrap.

If Windows asks for .NET, install the [.NET 10 Desktop Runtime](https://dotnet.microsoft.com/download/dotnet/10.0) and try again.

Coming from Corestrap or Fishstrap? The setup can bring your settings over.

## Linux and macOS

Open a terminal and run:

```bash
curl -fsSL https://voidstrapp.pages.dev/install.sh | sh
```

It picks the right package for your system. To choose one yourself, add its name:

```bash
curl -fsSL https://voidstrapp.pages.dev/install.sh | sh -s -- appimage
```

| Name | Best for |
| --- | --- |
| `deb` | Ubuntu, Debian, Linux Mint |
| `rpm` | Fedora, openSUSE |
| `aur` | Arch and similar |
| `flatpak` | Any distribution with Flatpak |
| `appimage` | A single file, no install |
| `portable` | A plain folder |
| `portable-musl` | Alpine and other musl systems |
| `macos` | macOS |

You can also download any of these from the [latest release](https://github.com/KloBraticc/Voidstrap/releases/latest).

On Linux, Voidstrap runs Roblox through [Sober](https://sober.vinegarhq.org) and Studio through [Vinegar](https://github.com/vinegarhq/vinegar), and sets them up for you. See [Linux](/platforms/linux/) for other choices.

Using Gentoo or NixOS? See [Gentoo and NixOS](/start/linux-distros/).

## FreeBSD

Download `Voidstrap_<version>_freebsd-x64.tar.gz` from the [latest release](https://github.com/KloBraticc/Voidstrap/releases/latest), then follow the [FreeBSD guide](/platforms/freebsd/#download-and-install). FreeBSD support is in beta.

## Android

See [Android setup](/start/android/). It needs one extra permission step.

:::caution[Only use official downloads]
Get Voidstrap from the [official releases](https://github.com/KloBraticc/Voidstrap/releases/latest), and check where a file came from before running it.
:::

## First steps

A short tour shows you around the first time you open Voidstrap. After that:

1. Look through the pages and turn on what you like. The defaults are fine to start with.
2. Press **Save and Launch**.
3. Play. From now on, joining a game from the Roblox website goes through Voidstrap too.

The [feature tour](/features/overview/) shows where everything is.

## Updating

Voidstrap updates itself when you launch Roblox, unless you turn off **Automatically update Voidstrap** in **Settings**. If you installed it from a package manager, update it there.

## Uninstalling

On Windows, uninstall Voidstrap from the Windows **Installed apps** list. You can keep your settings and mods, downloaded Roblox versions or logs for later.

On Linux and macOS, remove it the same way you installed it.
