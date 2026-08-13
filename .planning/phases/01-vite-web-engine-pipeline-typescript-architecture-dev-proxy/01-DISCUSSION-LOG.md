# Phase 1: Vite Web Engine Pipeline, TypeScript Architecture & Dev Proxy - Discussion Log

> **Audit trail only.** Do not use as input to planning, research, or execution agents.
> Decisions are captured in CONTEXT.md — this log preserves the alternatives considered.

**Date:** 2026-08-14
**Phase:** 01-vite-web-engine-pipeline-typescript-architecture-dev-proxy
**Areas discussed:** Source Layout & Build Output Pipeline, TypeScript & State Architecture, Dev Proxy & Port Fallback Strategy, Tailwind v4 & Theme Token Structure, Auto Dark/Light System Theme

---

## Source Layout & Build Output Pipeline

| Option | Description | Selected |
|--------|-------------|----------|
| `src/` at project root -> `web/dist/` | Monorepo-style source layout | |
| `web/src/` -> `web/dist/` | All frontend assets isolated within `web/` | ✓ |
| `src/` -> overwrite `web/` | Overwrite root files directly | |

**User's choice:** `web/src/` dengan build output ke `web/dist/` (semua aset frontend terisolasi dalam folder web/).
**Backend Resolver:** Prioritize `web/dist/` if exists; automatically fallback to `web/` if not built yet.

---

## TypeScript & State Architecture

| Option | Description | Selected |
|--------|-------------|----------|
| Modular atomic stores | Nanostores atom/map (appStore, canvasStore, uiStore, galleryStore) | ✓ |
| Monolithic global store | Single global state.ts object | |
| Event bus architecture | CustomEvent bus | |

| Component Style | Description | Selected |
|-----------------|-------------|----------|
| Pure Vanilla TS Components | Class/functional renderers mounting to DOM with zero vDOM overhead | ✓ |
| Web Components | Shadow DOM custom elements | |
| Micro-functional modules | Idempotent innerHTML renderers | |

**User's choice:** Modular atomic stores with Nanostores, rendered via Pure Vanilla TS Components.

---

## Dev Proxy & Port Fallback Strategy

| Option | Description | Selected |
|--------|-------------|----------|
| Vite default (5173 -> 8999 proxy) | Standard Vite proxy with transparent API forwarding | |
| Port 3000 dynamic proxy | Auto-detecting backend port | |
| Unified development & serving flow | Seamless integrated development flow | ✓ |

| Backend Offline Handling | Description | Selected |
|--------------------------|-------------|----------|
| Live status pill | Floating navbar status pill with 3s health check retries | ✓ |
| Toast warning | One-off toast on failure | |
| Modal block | Full blocking error modal | |

**User's choice:** Unified port flow with live navbar backend connection status pill ("Connected (8999)" vs "Offline").

---

## Tailwind v4 & Theme Token Structure & Theme Switching

| Option | Description | Selected |
|--------|-------------|----------|
| Tailwind CSS v4 (@tailwindcss/vite) | CSS-native @theme tokens in src/styles/theme.css | ✓ |
| Tailwind CSS v3 classic | tailwind.config.js + PostCSS | |
| Vanilla CSS Custom Properties | Pure CSS variables without utility engine | |

| Glass Card Visual Style | Description | Selected |
|-------------------------|-------------|----------|
| Doppelrand double-bezel nested | Outer rounded-[2rem] + inner rounded-[1.625rem] | |
| Single-layer glass cards | Heavy backdrop blur (24px) + subtle translucent borders | ✓ |
| Full-bleed flat dark panels | Ultra-minimalist flat layout | |

**User's choice:** Tailwind CSS v4 with single-layer glass cards + **Automatic Dark and Light theme** (`styling menggunakan auto dark dan light theme` matching `prefers-color-scheme` with manual toggle).

---

## Deferred Ideas
- Direct SVG Node Editor on canvas (v2.x / v3.0)
- Automated multi-app batch styling engine (v2.x / v3.0)
- Menubar floating mini-studio popover (v2.x / v3.0)
