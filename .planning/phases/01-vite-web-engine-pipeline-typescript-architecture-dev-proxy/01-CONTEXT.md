# Phase 1: Vite Web Engine Pipeline, TypeScript Architecture & Dev Proxy - Context

**Gathered:** 2026-08-14
**Status:** Ready for planning

<domain>
## Phase Boundary

Phase 1 delivers the foundational modern web build engine, TypeScript architecture, and developer proxy pipeline for Launchpad Icon Studio. This includes:
1. Setting up Vite 6+ & TypeScript 5.7+ toolchain under `web/` with production bundling to `web/dist/`.
2. Establishing Nanostores micro-reactive state management (`appStore.ts`, `canvasStore.ts`, `uiStore.ts`, `galleryStore.ts`).
3. Configuring dev server proxying (`localhost:5173` → `localhost:8999`) for `/api/*` and `/lucide-icons.json`.
4. Updating Python `mac_icon_studio.py` and `launchpad_ico.spec` static asset resolution to prioritize `web/dist/` with automated fallback to `web/`.
5. Setting up Tailwind CSS v4 with `@tailwindcss/vite`, CSS `@theme` tokens, and an Automatic System Dark & Light Theme system (`prefers-color-scheme` detection + manual toggle).

</domain>

<decisions>
## Implementation Decisions

### 1. Source Layout & Build Output Pipeline
- **D-01 (Source Isolation):** All modern TypeScript source code lives under `web/src/`, keeping frontend source files neatly contained within `web/` alongside legacy files.
- **D-02 (Build Target):** Vite compiles minified, tree-shaken static assets directly to `web/dist/` with relative asset links (`base: './'`).
- **D-03 (Dynamic Backend Resolver):** Python `mac_icon_studio.py` (`StudioHandler` / `get_resource_path`) resolves static files by prioritizing `web/dist/` if `web/dist/index.html` exists; otherwise it falls back to `web/`. This ensures seamless compatibility during dev, test suites, and PyInstaller frozen binary packaging.

### 2. State & Component Architecture
- **D-04 (Modular Atomic Stores):** Use Nanostores (`atom`, `map`) split into modular domains (`appStore.ts`, `canvasStore.ts`, `uiStore.ts`, `galleryStore.ts`) for sub-millisecond atomic reactive state synchronization.
- **D-05 (Pure Vanilla TS Components):** UI elements are implemented as pure Vanilla TypeScript components (functional/class-based renderers mounting directly to the DOM) to ensure zero virtual DOM overhead, microsecond rendering times, and complete control over canvas interactions.

### 3. Dev Proxy & Backend Health Monitoring
- **D-06 (Unified Dev Workflow):** Vite dev server runs on `http://localhost:5173` with proxy configuration forwarding `/api/*` and static JSON assets to Python backend on port `8999`.
- **D-07 (Live Backend Status Indicator):** Floating Island navigation bar features a live connection pill ("Backend Connected (8999)" vs "Backend Offline") with automatic background health checks every 3 seconds.

### 4. Styling, Theme Tokens & Theme Switching
- **D-08 (Tailwind CSS v4 & @theme):** Use `@tailwindcss/vite` (Rust Oxide engine) with native CSS `@theme` variables in `web/src/styles/theme.css` and `tokens.css`.
- **D-09 (Auto Dark & Light Theme):** Implement automatic system theme detection reacting in real-time to macOS `prefers-color-scheme`, with a reactive theme store supporting "System (Auto)", "Dark OLED (#050505)", and "Light Studio (#F8FAFC)" modes.
- **D-10 (Glass Card Visual Architecture):** Liquid Glass cards use single-layer glass with `backdrop-filter: blur(24px)`, subtle translucent borders (`border border-white/10` in dark, `border-black/5` in light), soft specular highlights, and GPU paint containment (`contain: paint`).

### Agent's Discretion
- Exact directory organization within `web/src/` (`components/`, `stores/`, `services/`, `styles/`, `types/`).
- TypeScript strict compiler flags (`noImplicitAny`, `strictNullChecks`, `exactOptionalPropertyTypes`).
- Scripts definitions in `package.json` (`dev`, `build`, `preview`, `typecheck`).

</decisions>

<canonical_refs>
## Canonical References

**Downstream agents MUST read these before planning or implementing:**

### Technical & Architecture Specs
- `.planning/PROJECT.md` — Project context, active requirements, and constraints.
- `.planning/REQUIREMENTS.md` § ENG-01..04, GLAS-01..04 — Phase 1 & 2 requirements specifications.
- `.planning/research/STACK.md` — Recommended Vite 6+, Tailwind CSS v4, Nanostores, and build configuration.
- `.planning/research/ARCHITECTURE.md` — Full component hierarchy, dual build pipeline, and state flow.
- `.planning/research/PITFALLS.md` — PyInstaller asset resolution pitfalls and GPU layer explosion avoidance.

### Python Backend Bridge
- `mac_icon_studio.py` — REST API HTTP server and static asset handler.
- `core/config.py` — Resource path resolution (`get_resource_path`) and port settings.
- `launchpad_ico.spec` — PyInstaller distribution bundle specification.

</canonical_refs>

<code_context>
## Existing Code Insights

### Reusable Assets
- `web/index.html` — Existing HTML DOM layout providing reference element IDs (`#app-list`, `#icon-canvas`, `#search-box`, `#dock-preview`).
- `web/app.js` — Existing vanilla client logic for REST API communication, Launchpad cleanups, and icon search.
- `web/playground.js` — Existing REST API tester logic.
- `web/lucide-icons.json` — 1,500+ Lucide vector glyph dataset for offline icon rendering.

### Established Patterns
- Python HTTP REST routes: `/api/apps`, `/api/icon`, `/api/inject`, `/api/restore`, `/api/clean-launchpad`, `/api/refresh-cache`, `/api/generate-icon`, `/api/health`.
- Multi-resolution `.icns` priority handling and disk cache in `~/.mac_icon_cache/`.

</code_context>

<deferred>
## Deferred Ideas

- Direct SVG Node Editor on canvas (deferred to v2.x / v3.0).
- Batch automated multi-app icon styling pipeline (deferred to v2.x / v3.0).
- Menubar floating mini-studio widget (deferred to v2.x / v3.0).

</deferred>
