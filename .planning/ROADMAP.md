# Roadmap: Launchpad Icon Studio & Changer (Milestone v3.0)

**Milestone:** v3.0 — Standalone Electron Desktop App & Native macOS Architecture  
**Status:** Completed  
**Completed Date:** 2026-08-15  
**Target Completion:** Milestone v3.0 Release  

---

## Milestone Overview

Milestone v3.0 transforms Launchpad Icon Studio from a browser-dependent local web server into a **completely self-contained, standalone macOS desktop application**. Adopting the production-hardened desktop stack from `moonvert` (Electron 39+, `electron-vite` 4.x, `electron-builder` 26.x, and PyInstaller-compiled Cocoa sidecar), the application delivers zero-dependency execution for end-users, inside-out ad-hoc codesigning with macOS Hardened Runtime, dynamic ephemeral port negotiation with cryptographic bearer authentication, and deep macOS native integrations (Finder drag-and-drop, clipboard synchronization, dock progress, and frameless liquid glass window styling).

### Phase Summary

| Phase | Name | Focus | Requirements Covered | Plans | Status |
|---|---|---|---|---|---|
| **Phase 8** | **Electron-Vite Scaffolding & Native Liquid Glass Window Architecture** | Unified multi-target toolchain (`src/main`, `src/preload`, `src/renderer/`), `hiddenInset` liquid glass window, window state persistence, single-instance lock, and native macOS application menus. | `TOOL-01`, `TOOL-02`, `WIND-01`, `WIND-02`, `WIND-03`, `WIND-04` | 3 | Completed |
| **Phase 9** | **Python Sidecar Process Supervisor, Dynamic Port & Anti-Zombie Lifecycle** | Ephemeral port negotiation, cryptographic bearer token (`X-Studio-Token`), dual-watchdog anti-zombie supervision (`stdin` + PID polling), and multi-tier graceful shutdown coordinator. | `DAEM-01`, `DAEM-02`, `DAEM-03`, `DAEM-04` | 3 | Completed |
| **Phase 10** | **Preload Context Bridge, Universal Client & Native OS Integrations** | Sandboxed `contextBridge` exposing `window.electronAPI`, native file open/save dialogs, Finder drag-and-drop via `webUtils`, clipboard sync (`NSFilenamesPboardType`), universal API client, and Dock badge/progress. | `NIPC-01`, `NIPC-02`, `NIPC-03`, `NIPC-04`, `NIPC-05` | 3 | Completed |
| **Phase 11** | **Standalone PyInstaller Sidecar & Precompiled Swift Mach-O Helper** | Precompiled universal Mach-O Swift helper (`dist/bin/launchpad_helper`), standalone PyInstaller `--onedir` Mach-O build (`dist/python/darwin/`), bundled CA certificates, and dev/prod binary preflight resolver. | `SIDE-01`, `SIDE-02`, `SIDE-03` | 3 | Completed |
| **Phase 12** | **Electron-Builder DMG Packaging, Hardened Runtime Codesigning & Release Pipeline** | `electron-builder.ts` configuration, hardened runtime entitlements, inside-out recursive ad-hoc signing (`sign-adhoc-darwin.sh`), `userData` sandbox persistence, and verified DMG distribution pipeline. | `PACK-01`, `PACK-02`, `PACK-03` | 3 | Completed |

---

## Complete Requirements Traceability Matrix

| Requirement ID | Requirement Description | Target Phase | Status |
|---|---|---|---|
| **TOOL-01** | Unified `electron.vite.config.ts` build toolchain and npm scripts | Phase 8 | Completed |
| **TOOL-02** | Multi-target TypeScript configurations (`tsconfig.json`, node, web) | Phase 8 | Completed |
| **WIND-01** | Native macOS BrowserWindow with `hiddenInset`, traffic lights at `{ x: 18, y: 18 }`, vibrancy, and drag header | Phase 8 | Completed |
| **WIND-02** | Window state persistence (`electron-window-state`) across display configurations | Phase 8 | Completed |
| **WIND-03** | Single-instance application lock (`requestSingleInstanceLock`) and file event routing | Phase 8 | Completed |
| **WIND-04** | Native macOS application menu (`Cmd+Q`, `Cmd+W`, `Cmd+,`, `Cmd+H`) and About panel | Phase 8 | Completed |
| **DAEM-01** | Dynamic ephemeral port discovery and readiness probe polling (`GET /api/apps` / health) | Phase 9 | Completed |
| **DAEM-02** | Cryptographic bearer token (`X-Studio-Token`) generation and constant-time validation | Phase 9 | Completed |
| **DAEM-03** | Dual-watchdog anti-zombie supervision in Python (`stdin` pipe listener + parent PID poller) | Phase 9 | Completed |
| **DAEM-04** | Multi-tier graceful shutdown coordinator (`/api/shutdown` + `SIGTERM` + `SIGKILL` timeout) | Phase 9 | Completed |
| **NIPC-01** | Sandboxed Preload context bridge (`window.electronAPI`) exposing native file dialogs | Phase 10 | Completed |
| **NIPC-02** | Native macOS Drag-and-Drop file ingestion via `webUtils.getPathForFile` | Phase 10 | Completed |
| **NIPC-03** | Direct macOS clipboard sync (`NSFilenamesPboardType` / PNG buffer) for 1-click pasting | Phase 10 | Completed |
| **NIPC-04** | Universal API client adapter with dynamic port resolution and browser fallback | Phase 10 | Completed |
| **NIPC-05** | Native macOS Dock integration (dock bouncing, icon badge, progress bar) | Phase 10 | Completed |
| **SIDE-01** | Precompiled universal Mach-O Swift helper (`launchpad_helper`) | Phase 11 | Completed |
| **SIDE-02** | Standalone PyInstaller build spec (`launchpad_ico.spec`) producing `--onedir` Mach-O binary | Phase 11 | Completed |
| **SIDE-03** | Sidecar binary preflight service detecting prod binary vs dev python virtualenv | Phase 11 | Completed |
| **PACK-01** | `electron-builder.ts` configuration, `extraResources` asset mapping, and entitlements | Phase 12 | Completed |
| **PACK-02** | Inside-out recursive ad-hoc code signing script (`scripts/sign-adhoc-darwin.sh`) | Phase 12 | Completed |
| **PACK-03** | Automated packaging pipeline generating clean macOS DMG and `.app` bundles | Phase 12 | Completed |

**Coverage:** 20 of 20 Milestone v3.0 requirements verified (100% completion).
