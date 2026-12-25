---
title: Build for FreeBSD
description: Build the FreeBSD package from Windows.
---

Most people don't need this page. Get the package from the [latest release](https://github.com/KloBraticc/Voidstrap/releases/latest) instead, and see [FreeBSD](/platforms/freebsd/) to install it.

## Requirements

- The [.NET 11 SDK](/build/setup/#install-net), version 11.0.100 or newer
- Bash, from Git for Windows or WSL
- The [GitHub CLI](https://cli.github.com), signed in with `gh auth login`

## Build

```powershell
powershell -NoProfile -ExecutionPolicy Bypass -File .\publish-all.ps1 -Only freebsd-x64 -NoPause
```

The first build compiles the FreeBSD libraries once in a GitHub Actions virtual machine. After that, builds run on your computer.

Output: `PublishedBuilds/FreeBSD/Voidstrap_<version>_freebsd-x64.tar.gz`

The package includes `install.sh`, the desktop entry and the icon. To install it, see [FreeBSD](/platforms/freebsd/#download-and-install).
