---
title: Build for FreeBSD
description: Build the FreeBSD package from Windows.
---

## Requirements

- The [.NET SDK](/build/setup/#install-net)
- Bash, from Git for Windows or WSL
- The [GitHub CLI](https://cli.github.com), signed in with `gh auth login`

## Build

```powershell
powershell -NoProfile -ExecutionPolicy Bypass -File .\publish-all.ps1 -Only freebsd-x64 -NoPause
```

The first build compiles FreeBSD libraries once in a GitHub Actions virtual machine. After that, builds run on your computer.

Output: `PublishedBuilds/FreeBSD/Voidstrap_<version>_freebsd-x64.tar.gz`

To install it, see [FreeBSD](/platforms/freebsd/).
