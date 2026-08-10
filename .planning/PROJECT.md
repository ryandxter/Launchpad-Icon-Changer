# Project: launchpad-ico

## Overview
**launchpad-ico** is a macOS system utility and interactive Web GUI studio for customizing macOS application icons, repairing Launchpad database anomalies (ghost icons), purging system icon caches, and generating custom Big Sur/Sequoia squircle icons using the **Google Antigravity (AGY) AI Engine**.

The project consists of:
1. `mac_icon_studio.py` — Web GUI Studio (port 8999), AGY AI Generator & Interactive 512x512 HTML5 Squircle Canvas Editor.
2. `mac_icon_injector.py` — CLI script for macOSIcons API searching, `.icns` native priority fetching, batch icon injection, restoration, and Launchpad/Dock SQLite database refresh.
3. `PANDUAN_CLEANUP_DAN_INJEKSI_IKON_MACOS.md` — Technical guide for system cleanup and macOS icon management.

---

## Technical Core & Stack
- **Language & Runtime**: Python 3.8+ / 3.12+, Swift 5.x CLI (`/usr/bin/swift`), HTML5/CSS3/Vanilla JS (ES6+).
- **macOS Cocoa APIs**: `NSWorkspace.shared.setIcon`, `icon(forFile:)`, SQLite 3 Launchpad DB interface.
- **AI & Design Engine**: Google Antigravity (AGY) SDK integration (`google.antigravity`), modern glassmorphism design system.
- **System Tooling**: `swift`, `defaults`, `killall`, `chmod`, `chown`, `getconf`, `sips`, `iconutil`.

---

## Core Guidelines & Directives
- **Security First**: Mandatory verification via `/gsd-secure-phase` — eliminate hardcoded API keys, remove SSL bypass (`ssl.CERT_NONE`), sanitize subprocess inputs, and restrict privileged file operations (`sudo chown`).
- **UI/UX Excellence**: Mandatory verification via `/gsd-ui-phase` — agency-grade Dark Space glassmorphism, responsive 512x512 squircle canvas, smooth Dock live previews, and micro-interactions.
- **No Blinking Batch Operations**: Group icon operations and invoke `killall Dock Finder` once at the end of batch procedures.
- **Native ICNS Priority**: Prefer multi-resolution native `.icns` files from `macosicons.com` over PNG conversions for crisp rendering across all DPIs.
