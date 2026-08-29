---
created: 2026-08-29T11:36:00.000Z
title: Investigate Cloudflare WARP & BlueStacks Icon Injection and Duplicate Launchpad Icons
area: core
severity: major
files:
  - core/mac_utils.py:18-60
  - core/bridge.py:129-143
  - core/bridge.py:252-290
  - core/swift/launchpad_helper.swift:14-34
---

## Problem

1. **Cloudflare WARP Icon Injection Failure**:
   - Users cannot change the icon for Cloudflare WARP.
   - Cloudflare WARP is often installed with root/wheel or admin ownership, runs a persistent background daemon/helper (`Cloudflare WARP GUI` / `warp-svc`), and has strict bundle permissions or active LaunchServices process lock.

2. **BlueStacks Duplicate Icons & Injection Failure**:
   - BlueStacks shows 2 separate icons in Launchpad (e.g. BlueStacks App Player and BlueStacks Multi-Instance Manager / Android helper app) and icons cannot be customized.
   - BlueStacks stores subsidiary `.app` bundles inside its app bundle or user directory, generating multiple Launchpad SQLite entries with different bundle IDs and root-level permissions.

## Solution

1. Run real-time diagnostic script to inspect exact bundle permissions, ownership, running processes, and Launchpad SQLite entries for Cloudflare and BlueStacks on macOS.
2. Address root/admin permissions via non-destructive privilege escalation or ownership adaptation (`ensure_app_writable`).
3. Handle active daemon process refresh and Launchpad SQLite duplicate resolution.
