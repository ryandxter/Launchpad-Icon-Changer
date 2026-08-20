# Phase 8: Electron-Vite Scaffolding & Native Liquid Glass Window Architecture - Discussion Log

> **Audit trail only.** Do not use as input to planning, research, or execution agents.
> Decisions are captured in CONTEXT.md — this log preserves the alternatives considered.

**Date:** 2026-08-15
**Phase:** 08-electron-vite-scaffolding-native-liquid-glass-window-architecture
**Areas discussed:** Window Framing & Titlebar Style, Project Source Structure, Pitfalls & Anti-Zombie Constraints Closure, Native OS File Pickers & Dialogs

---

## 1. Window Framing & macOS Titlebar Style

| Option | Description | Selected |
|---|---|:---:|
| **Modern macOS Hidden Inset** | `titleBarStyle: 'hiddenInset'`, traffic lights insets (x:18, y:18), background under-window liquid glass vibrancy, drag region 52px di header bar | ✓ |
| **Custom Frameless** | frame false tanpa titlebar bawaan, tombol traffic lights kustom CSS terintegrasi langsung di navbar | |

**User's choice:** Modern macOS Hidden Inset  
**Notes:** Provides authentic native macOS look with perfect alignment and liquid glass vibrancy.

---

## 2. Project Source Structure

| Option | Description | Selected |
|---|---|:---:|
| **Structured Source Layout** | `src/main` (Electron Main), `src/preload` (IPC Context Bridge), `src/renderer` (Vite UI dipindahkan dari `web/` ke `src/renderer` agar bersih sesuai standar electron-vite & moonvert) | ✓ |
| **Hybrid Root Layout** | Biarkan `web/` tetap di root dan scaffold `src/main` + `src/preload` di root | |

**User's choice:** Structured Source Layout  
**Notes:** Aligns with standard `electron-vite` architecture and matches `/Users/chiio/VSCode/moonvert`.

---

## 3. Pitfalls & Anti-Zombie Constraints Closure

| Option | Description | Selected |
|---|---|:---:|
| **Comprehensive Sandbox & Token Security** | Ephemeral port 0 + `X-Studio-Token` bearer header di semua REST call + Node.js tree-kill + dual Python watchdog (stdin EOF + PID monitor) | ✓ |
| **Standard Port Management** | Fixed fallback port range (8999-9050) + process kill on before-quit | |

**User's choice:** Comprehensive Sandbox & Token Security  
**Notes:** Guarantees zero zombie processes on crash and blocks localhost CSRF/rebinding attacks.

---

## 4. Native OS File Pickers & Dialogs

| Option | Description | Selected |
|---|---|:---:|
| **Native Dialog Sheets via Preload** | Gunakan `dialog.showOpenDialog` / `showSaveDialog` bawaan macOS yang muncul sebagai modal sheet mulus dari titlebar window | ✓ |
| **HTML5 File Input** | Tetap gunakan input file bawaan web browser di dalam renderer | |

**User's choice:** Native Dialog Sheets via Preload  
**Notes:** Elevates desktop UX to feel completely native.

---

## the agent's Discretion
- Default window dimensions set to 1240x820 (min 960x640).
- Automatic system appearance (`nativeTheme`) synchronization.

## Deferred Ideas
- In-app background auto-updater via `electron-updater` (future milestone).
- Native menubar status item companion mode (future milestone).
