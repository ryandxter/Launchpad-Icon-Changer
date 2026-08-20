# Stack Research

**Domain:** macOS Desktop Application Frontend / Liquid Dark Glassmorphism / Vanilla TypeScript & Tailwind CSS v4  
**Researched:** 2026-08-20  
**Confidence:** HIGH  

---

## Executive Summary

Milestone v4.0 overhauls the **Launchpad Icon Studio** user interface to match the modern **macOS Sequoia Human Interface Guidelines (HIG)** and the Figma design reference. The architectural goal is to deliver an agency-grade, high-performance desktop studio featuring:
- A collapsible **macOS Sequoia Sidebar Navigation Shell** with integrated window controls clearance.
- A revamped **Interactive Squircle Customizer Studio** with continuous superellipse ($n=4.5$) high-DPI rendering, real-time multi-stop gradient track editing, and specular glass sheen.
- An offline-first **Vector Icon Palette** (1,500+ Lucide & Phosphor glyphs).
- Streamlined **1-Click & Batch Icon Changer** drop zones with live feedback toasts.
- **macOSIcons Cloud Gallery** and **AGY AI Generator** drawers.

To preserve 60fps frame rates, minimize memory footprint, and maintain zero virtual DOM runtime overhead, the application remains strictly built with **Vanilla TypeScript + Tailwind CSS v4 + Nanostores**. This research identifies the exact supporting libraries, CSS utilities, and layout helpers needed for the overhaul without introducing framework bloat.

---

## Recommended Stack

### Core Technologies

| Technology | Version | Purpose | Why Recommended |
|------------|---------|---------|-----------------|
| **Electron** | `^39.2.6` | Desktop runtime wrapper for macOS | Delivers Chromium 134+ rendering engine, V8 13.4, Node 22+, and native Cocoa window vibrancy (`under-window`), frameless styling (`titleBarStyle: 'hiddenInset'`), and typed IPC. |
| **electron-vite** | `^4.0.1` | Unified TypeScript build & HMR tool | Fast multi-bundle build pipeline specifically optimized for Electron (Main, Preload, Renderer) with instant Hot Module Replacement during development. |
| **Vite** | `^6.1.0` | Frontend bundler & dev server | Provides lightning-fast ES module transforms, Rollup production bundling, static asset inlining, and seamless integration with Tailwind CSS v4. |
| **TypeScript** | `^5.7.3` / `^5.8.0` | Type safety and domain modeling | Provides strict compile-time typing for state stores, canvas compositing math, IPC message contracts, and REST API payloads. |
| **Tailwind CSS v4** | `^4.0.6` | CSS-first utility design system | Next-generation engine with zero config file (`@theme` in CSS), native CSS variables, dynamic `color-mix()`, OKLCH palette support, and sub-millisecond build performance. |
| **Nanostores** | `^0.11.4` | Framework-agnostic state management | Ultra-lightweight (~1KB) atomic reactive store with fine-grained subscription listeners (`$canvasState`, `$apps`, `$selectedAppPaths`, `$activeTab`, `$themeMode`, `$batchProgress`). |
| **HTML5 Canvas 2D** | Native Web API | 1024×1024 Retina icon compositing | High-precision continuous superellipse rasterization, drop shadows, gradient shaders, and specular reflection filters with zero library overhead. |
| **Python 3.11+ Sidecar** | Standalone Binary | Cocoa bridge & Launchpad DB engine | Headless local backend handling Swift `NSWorkspace` icon injection, SQLite Launchpad database cleanup, `quicklook` thumbnail generation, and AGY AI synthesis. |

---

### Supporting Libraries

| Library | Version | Purpose | When to Use |
|---------|---------|---------|-------------|
| **colord** | `^2.9.3` | Color manipulation & gradient math | Color conversions (HEXA, RGBA, HSLA, OKLCH), alpha blending, WCAG contrast ratio calculations for dynamic text readability, and multi-stop gradient interpolation. |
| **@floating-ui/dom** | `^1.8.0` | Floating element positioning engine | Position popover color pickers, tooltip hints, context menus, and dropdown menus with automatic boundary collision detection, flipping, and shift offsets. |
| **lenis** | `^1.1.20` | Inertial smooth scrolling engine | Delivers silky macOS momentum scrolling across long application grids and gallery lists without interfering with native touchpads. |
| **lucide** | `^0.475.0` | Vector icon registry & SVG definitions | 1,500+ clean 24×24 vector glyphs with uniform 2px stroke width, loaded locally for offline studio glyph customization. |
| **@phosphor-icons/core** | `^2.1.1` | Native UI system iconography | Geometric SF-style UI glyphs for sidebar tabs, window actions, status indicators, and toolbar buttons. |
| **fuse.js** | `^7.1.0` | Bitap fuzzy search engine | Instant sub-millisecond fuzzy filtering across 500+ installed macOS applications and 10,000+ macOSIcons cloud assets. |
| **canvas-confetti** | `^1.9.4` | Particle celebration physics | Tactile micro-celebration animation when batch icon injection or database ghost cleanup completes successfully. |
| **@nanostores/persistent**| `^0.10.2` | LocalStorage state persistence | Automatic synchronization of theme preferences, canvas presets, and user settings to local storage. |
| **tinykeys** | `^3.0.0` / `^4.0.0` | Minimal hotkey & keyboard dispatcher | Binding native macOS shortcuts (`Cmd+K` command palette, `Cmd+B` batch auto-fetch, `Cmd+R` reload apps, `Esc` dismiss modal). |
| **@fontsource/geist-sans** | `^5.1.0` | High-density studio typography | Crisp modern UI typography designed for high-resolution displays. |
| **@fontsource/geist-mono** | `^5.1.0` | Hex codes & memory telemetry | Monospace display for color hex inputs, port numbers, coordinates, and diagnostic logs. |

---

### Development Tools

| Tool | Purpose | Notes |
|------|---------|-------|
| **vitest** (`^3.0.5`) | Unit & component test runner | High-speed testing of canvas math, color algorithms, store reactivity, and API client adapters. |
| **happy-dom** (`^17.1.0`) | Lightweight DOM simulation | Fast headless DOM environment for testing Vanilla TS UI components. |
| **electron-builder** (`^26.15.3`) | Packaging & DMG distribution | Packages `.app` bundles, DMG installers, and handles code signing. |
| **npm-run-all** (`^4.1.5`) | Parallel & sequential build orchestration | Runs Swift compilation, PyInstaller sidecar bundling, and Vite asset pipeline concurrently. |
| **rimraf** (`^6.1.2`) | Cross-platform build artifact cleanup | Cleans dev cache and build directories before distribution runs. |

---

## Installation

```bash
# Core & Supporting Dependencies
npm install colord @floating-ui/dom tinykeys lenis lucide @phosphor-icons/core nanostores @nanostores/persistent fuse.js canvas-confetti @fontsource/geist-sans @fontsource/geist-mono @fontsource/plus-jakarta-sans electron-window-state

# Dev Dependencies
npm install -D electron@^39.2.6 electron-builder@^26.15.3 electron-vite@^4.0.1 vite@^6.1.0 @tailwindcss/vite@^4.0.6 tailwindcss@^4.0.6 typescript@^5.7.3 vitest@^3.0.5 happy-dom@^17.1.0 @types/node@^22.13.4 @types/canvas-confetti@^1.9.0 cross-env@^10.1.0 npm-run-all@^4.1.5 rimraf@^6.1.2 tsx@^4.21.0 vite-tsconfig-paths@^5.1.4
```

---

## Visual & Component Architecture (AAS UI-UX Pro Max)

### 1. Liquid Dark Glass & Doppelrand Double-Bezel Tokens
The UI adopts the **Liquid Dark Glass** design system inspired by macOS Sequoia vibrancy and high-end studio apps:
- **Doppelrand Geometry**: Layered dual-stroke borders composed of an inner 1px specular highlight (`inset 0 1px 1px 0 rgba(255, 255, 255, 0.15)`) and an outer hairline border (`1px solid rgba(255, 255, 255, 0.08)`).
- **OLED Surface Hierarchy**:
  - App Canvas Base: `#080f0a` (Deep Obsidian Matcha)
  - Sidebar / Surface: `#0c140e` with `backdrop-filter: blur(40px) saturate(180%)`
  - Elevated Cards: `#16241b` with `rgba(22, 36, 27, 0.75)` translucency
  - Active / Hover States: `#263a2d` with `box-shadow: 0 0 20px rgba(104, 166, 121, 0.2)`
- **Ambient Mesh Glow**: Three radial lighting orbs with subtle breathing keyframe animations (`pulse-glow` 8s ease-in-out) providing depth behind glass panels.

### 2. Collapsible macOS Sequoia Sidebar Navigation
- Native traffic-light clearance: `padding-top: 28px` / `padding-left: 84px` for seamless integration with macOS frameless controls.
- Sidebar view switching with active indicator pill, badge counters (e.g., total installed apps, selected items count), and system status telemetry.
- Seamless responsive collapse to an icon rail on smaller window viewports.

### 3. High-Precision Squircle Customizer & Gradient Studio
- **Superellipse Math**: Parametric curve equation $|x/a|^n + |y/b|^n = 1$ with $n=4.5$ (Apple continuous curvature) rendered directly on HTML5 Canvas.
- **Real-Time Gradient Builder**: Interactive gradient track with draggable color stops, angle dial (0°–360°), linear/radial/glass modes, and preset palette.
- **Color Manipulation**: Powered by `colord` for real-time hex, alpha channel, and RGB synchronization.
- **Glass Specular Sheen**: Configurable top highlight intensity with quadratic falloff gradient.
- **Vector Glyph Layering**: Direct rendering of Lucide/Phosphor `Path2D` SVG paths with customizable stroke width, scale ratio (20%–90%), and color.

---

## Alternatives Considered

| Recommended | Alternative | When to Use Alternative |
|-------------|-------------|-------------------------|
| **colord** (`^2.9.3`) | `chroma-js` / `tinycolor2` | Use `chroma-js` only if complex color scale clustering or color map palettes are required. `colord` is 3x smaller (~1.7KB), strictly typed, and faster for real-time slider interpolation. |
| **@floating-ui/dom** (`^1.8.0`) | `tippy.js` / Popper.js | Use `tippy.js` if pre-packaged tooltip templates with DOM wrappers are preferred. `@floating-ui/dom` is pure vanilla JS/TS, zero-dependency, and lighter (~3.5KB). |
| **tinykeys** (`^3.0.0`) | `mousetrap` / `hotkeys-js` | Use `hotkeys-js` if recording dynamic user-defined macro combinations. `tinykeys` is only ~400 bytes and natively handles macOS `Meta` / `Ctrl` key mappings. |
| **Lucide Local JSON** | Google Material Symbols CDN | Google Fonts CDN requires active internet access, causing missing icons in offline desktop environments. Bundling local Lucide SVG paths ensures 100% offline reliability. |
| **Vanilla TS Components** | React 19 / Vue 3 / Svelte 5 | Use React/Vue only if building multi-page web applications with massive dynamic component trees. In this Electron desktop studio, Vanilla TS + Nanostores guarantees instant startup, zero virtual DOM diffing latency, and ultra-low RAM usage. |

---

## What NOT to Use

| Avoid | Why | Use Instead |
|-------|-----|-------------|
| **Heavy UI Frameworks (React, Vue, Angular)** | Adds 40KB–150KB runtime bundle overhead, hydration overhead, and React VDOM diffing latency on 60fps canvas dragging. | **Vanilla TypeScript + Nanostores** |
| **External CDN Fonts / Icons (Google Fonts CDN)** | Violates desktop app offline capability, causes layout shifts (FOUT), and risks CSP blocking in restricted environments. | **@fontsource packages & Local bundled Lucide SVG JSON** |
| **Heavy Canvas Libraries (Fabric.js, Konva.js)** | Adds 250KB+ bundle size, complex scene graph overhead, and slower superellipse clipping performance. | **Native HTML5 Canvas 2D + Path2D + `squircleMath.ts`** |
| **CSS Component Frameworks (DaisyUI, MUI, Bootstrap)** | Pollutes CSS with bloated class systems and conflicts with macOS Sequoia Liquid Glass styling. | **Tailwind CSS v4 `@theme` tokens + custom glass utilities** |
| **Moment.js / Lodash** | Deprecated / bloated monolithic libraries. | **Native ES2024 Date/Intl APIs & Vanilla TS helper utilities** |
| **Direct Color String Concatenation** | Prone to malformed hex/rgb strings and invalid alpha channel parsing. | **`colord` type-safe color wrapper** |

---

## Stack Patterns by Variant

**If Building Custom Gradient Stops Slider:**
- Use `colord` to parse and format hex/rgba strings.
- Use native Pointer Events (`pointerdown`, `pointermove`, `pointerup`) with `setPointerCapture` for draggable stop thumbs on an interactive canvas/div track.
- Because Pointer Events provide high-precision sub-pixel dragging without mouse/touch event divergence.

**If Positioning Popover Pickers & Tooltips:**
- Use `@floating-ui/dom` with `autoUpdate`, `flip()`, `shift({ padding: 8 })`, and `offset(6)`.
- Because it prevents popovers from clipping outside the Electron window boundaries or overlapping the dock preview.

**If Handling Global Keyboard Shortcuts:**
- Use `tinykeys` with `$mod` modifier (`$mod+k`, `$mod+b`, `$mod+r`, `Escape`).
- Because `$mod` automatically resolves to `Cmd` on macOS and `Ctrl` on Linux/Windows.

---

## Version Compatibility

| Package A | Compatible With | Notes |
|-----------|-----------------|-------|
| `tailwindcss@^4.0.6` | `@tailwindcss/vite@^4.0.6`, `vite@^6.1.0` | Tailwind CSS v4 integrates as a direct Vite plugin; do not install `@tailwindcss/postcss` or `postcss.config.js`. |
| `colord@^2.9.3` | `typescript@^5.7.3`, `vite@^6.1.0` | Zero-dependency ES module with built-in `.d.ts` type declarations. |
| `@floating-ui/dom@^1.8.0` | `typescript@^5.7.3`, `electron@^39.2.6` | Pure DOM implementation, compatible with standard DOM and shadow DOM. |
| `nanostores@^0.11.4` | `@nanostores/persistent@^0.10.2` | Atomic store reactivity with cross-tab and LocalStorage event synchronization. |
| `lenis@^1.1.20` | Native Chromium Scroll | Works smoothly with standard CSS overflow containers (`overflow-y-auto`). |

---

## Sources

- [macOS Human Interface Guidelines](https://developer.apple.com/design/human-interface-guidelines/) — macOS Sequoia window framing, traffic lights, and app icon squircle curvature standards.
- [Tailwind CSS v4 Documentation](https://tailwindcss.com/docs/v4-upgrade) — `@theme` directive, CSS custom properties, and `@tailwindcss/vite` integration verified.
- [Floating UI Documentation](https://floating-ui.com/docs/getting-started) — Floating UI DOM positioning engine and middleware verified.
- [Colord GitHub & NPM](https://github.com/omgovich/colord) — TypeScript color manipulation, WCAG contrast, and performance benchmarks verified.
- [Lucide Icons Directory](https://lucide.dev/icons/) — 1,500+ vector glyph catalog and path specifications verified.

---
*Stack research for: Launchpad Icon Studio (Milestone v4.0 Modern Desktop UI Overhaul & Liquid Studio Experience)*  
*Researched: 2026-08-20*
