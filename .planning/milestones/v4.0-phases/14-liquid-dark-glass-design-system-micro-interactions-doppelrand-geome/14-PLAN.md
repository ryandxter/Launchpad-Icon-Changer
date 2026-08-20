---
phase: 14-liquid-dark-glass-design-system-micro-interactions-doppelrand-geome
plan: 14-PLAN
title: Liquid Dark Glass Design System, Micro-Interactions & Doppelrand Geometry
status: planned
wave: 1
dependencies:
  - 13-PLAN
requirements:
  - TOKN-01
  - TOKN-02
  - TOKN-03
decisions:
  - D-01
  - D-02
  - D-03
  - D-04
  - D-05
  - D-06
files_to_modify:
  - src/renderer/src/styles/tokens.css
  - src/renderer/src/styles/theme.css
  - src/renderer/src/styles/animations.css
  - src/renderer/src/components/Shell/AmbientBackdrop.ts
  - src/renderer/index.html
  - src/renderer/src/services/motionEngine.ts
  - src/renderer/src/utils/magnetic.ts
  - src/renderer/src/stores/toastStore.ts
  - src/renderer/src/components/Feedback/ToastSystem.ts
  - tests/unit/motionEngine.test.ts
  - tests/unit/toastStore.test.ts
files_to_create:
  - tests/unit/tokens.test.ts
  - tests/unit/ambientBackdrop.test.ts
  - tests/unit/toastSystem.test.ts
---

# Phase 14 Plan: Liquid Dark Glass Design System, Micro-Interactions & Doppelrand Geometry

## Objective

Establish the **Pure Monochrome Minimal (Apple Pro Display XDR style)** visual design system and kinetic micro-interaction architecture for Launchpad Icon Studio. This introduces:
1. **Monochrome Design Tokens & Doppelrand Geometry (`D-01`, `D-02`, `TOKN-01`):** Deep obsidian black base (`#09090b`), neutral zinc accents (`#f4f4f5`, `#a1a1aa`), specular inner highlights (`inset 0 1px 1px 0 rgba(255, 255, 255, 0.15)`), and 1px hairline outer borders (`.doppel-card`, `.doppel-card-interactive`, `.doppel-pill`, `.doppel-input`).
2. **GPU-Safe Hybrid Blur & Ambient Mesh Backdrop (`D-03`, `D-04`, `TOKN-02`):** Top chrome liquid glass blur (`32px`) paired with solid translucent viewport items (`rgba(24, 24, 27, 0.75)`) and `contain: paint layout`. Refactored `AmbientBackdrop` component extending `BaseComponent` with `@keyframes pulse-glow` radial breathing and zero startup window flash in `index.html`.
3. **Kinetic Physics Engine (`D-05`, `TOKN-03`):** Full `lenis` (`^1.1.20`) smooth momentum scrolling inside `motionEngine.ts`, magnetic button hover attraction math in `magnetic.ts`, and Apple spring transition curves (`cubic-bezier(0.16, 1, 0.3, 1)`).
4. **Top-Right Floating Island Toast System (`D-06`):** Centralized glass capsule toast portal (`fixed top-5 right-5 z-50`) with auto-dismiss progress bar countdown, status badges, and contextual action buttons (Rollback, Reveal in Finder).
5. **Comprehensive Vitest Suite (`TOKN-01`–`TOKN-03`):** 100% test coverage across tokens, ambient lighting lifecycle, motion engine, magnetic math, and toast portals.

---

## Requirements & Implementation Decisions Covered

| ID | Type | Description | File Targets |
|---|---|---|---|
| **`TOKN-01`** | Req | Liquid Dark Glass design token system featuring Doppelrand double-bezel geometry (`inset 0 1px 1px 0 rgba(255,255,255,0.15)` + `1px border`), OLED obsidian backdrop (`#09090b` / `#000000`), and clean zinc accent palette. | [`tokens.css`](file:///Users/chiio/VSCode/launchpad-ico/src/renderer/src/styles/tokens.css)<br>[`theme.css`](file:///Users/chiio/VSCode/launchpad-ico/src/renderer/src/styles/theme.css) |
| **`TOKN-02`** | Req | Ambient radial mesh lighting backdrop with subtle GPU-accelerated pulse animation, automatic dark/light theme synchronization, and zero window flash on startup. | [`AmbientBackdrop.ts`](file:///Users/chiio/VSCode/launchpad-ico/src/renderer/src/components/Shell/AmbientBackdrop.ts)<br>[`animations.css`](file:///Users/chiio/VSCode/launchpad-ico/src/renderer/src/styles/animations.css)<br>[`index.html`](file:///Users/chiio/VSCode/launchpad-ico/src/renderer/index.html) |
| **`TOKN-03`** | Req | Kinetic physics including Lenis smooth scrolling, magnetic button hover interactions, and GPU containment (`contain: paint`) to eliminate multi-pass backdrop-filter GPU thrashing. | [`motionEngine.ts`](file:///Users/chiio/VSCode/launchpad-ico/src/renderer/src/services/motionEngine.ts)<br>[`magnetic.ts`](file:///Users/chiio/VSCode/launchpad-ico/src/renderer/src/utils/magnetic.ts)<br>[`theme.css`](file:///Users/chiio/VSCode/launchpad-ico/src/renderer/src/styles/theme.css) |
| **`D-01`** | Dec | Pure Monochrome Minimal Palette (Apple Pro Display XDR style) with neutral silver/zinc accents and deep obsidian canvas. | [`tokens.css`](file:///Users/chiio/VSCode/launchpad-ico/src/renderer/src/styles/tokens.css)<br>[`theme.css`](file:///Users/chiio/VSCode/launchpad-ico/src/renderer/src/styles/theme.css) |
| **`D-02`** | Dec | Doppelrand Double-Bezel Geometry (`.doppel-card`, `.doppel-card-interactive`, `.doppel-pill`, `.doppel-input`). | [`tokens.css`](file:///Users/chiio/VSCode/launchpad-ico/src/renderer/src/styles/tokens.css) |
| **`D-03`** | Dec | GPU-Safe Hybrid Blur Architecture: Blur strictly on top chrome; solid translucent + `contain: paint` on cards. | [`tokens.css`](file:///Users/chiio/VSCode/launchpad-ico/src/renderer/src/styles/tokens.css)<br>[`theme.css`](file:///Users/chiio/VSCode/launchpad-ico/src/renderer/src/styles/theme.css) |
| **`D-04`** | Dec | Pulsing Ambient Mesh Backdrop with zero launch flash (`index.html` inline `<head>` style `#09090b`). | [`AmbientBackdrop.ts`](file:///Users/chiio/VSCode/launchpad-ico/src/renderer/src/components/Shell/AmbientBackdrop.ts)<br>[`index.html`](file:///Users/chiio/VSCode/launchpad-ico/src/renderer/index.html) |
| **`D-05`** | Dec | Ultra-Smooth Kinetic Physics (Lenis + Magnetic Buttons + Spring Timing `cubic-bezier(0.16, 1, 0.3, 1)`). | [`motionEngine.ts`](file:///Users/chiio/VSCode/launchpad-ico/src/renderer/src/services/motionEngine.ts)<br>[`magnetic.ts`](file:///Users/chiio/VSCode/launchpad-ico/src/renderer/src/utils/magnetic.ts) |
| **`D-06`** | Dec | Top-Right Floating Island Toast System with auto-dismiss countdown progress bar and action buttons. | [`ToastSystem.ts`](file:///Users/chiio/VSCode/launchpad-ico/src/renderer/src/components/Feedback/ToastSystem.ts)<br>[`toastStore.ts`](file:///Users/chiio/VSCode/launchpad-ico/src/renderer/src/stores/toastStore.ts) |

---

## Waves & Task Breakdown

```mermaid
graph TD
  subgraph Wave1["Wave 1: Design Tokens, Palette & Doppelrand Geometry"]
    T1["Task 1: tokens.css, theme.css, animations.css Pure Monochrome Update"]
  end

  subgraph Wave2["Wave 2: Kinetic Motion & Ambient Lighting Backdrop"]
    T2["Task 2: AmbientBackdrop BaseComponent & index.html Zero-Flash"]
    T3["Task 3: motionEngine.ts Lenis Integration & magnetic.ts Spring Math"]
  end

  subgraph Wave3["Wave 3: Floating Island Toast Portal & Vitest Verification"]
    T4["Task 4: ToastSystem.ts Top-Right Island Capsule & toastStore Extensions"]
    T5["Task 5: Vitest Suites (tokens, ambientBackdrop, toastSystem, motionEngine)"]
  end

  T1 --> T2
  T1 --> T3
  T1 --> T4
  T2 --> T5
  T3 --> T5
  T4 --> T5
```

---

## Detailed Tasks

### Wave 1: Design Tokens, Palette & Doppelrand Geometry

#### Task 1: Update `tokens.css`, `theme.css`, and `animations.css` with Pure Monochrome Minimal Palette & Doppelrand Geometry
- **Files to Modify**:
  - [`src/renderer/src/styles/tokens.css`](file:///Users/chiio/VSCode/launchpad-ico/src/renderer/src/styles/tokens.css)
  - [`src/renderer/src/styles/theme.css`](file:///Users/chiio/VSCode/launchpad-ico/src/renderer/src/styles/theme.css)
  - [`src/renderer/src/styles/animations.css`](file:///Users/chiio/VSCode/launchpad-ico/src/renderer/src/styles/animations.css)
- **Target Requirements & Decisions**: `TOKN-01`, `D-01`, `D-02`, `D-03`
- **Implementation Details**:
  1. **`tokens.css`**:
     - Replace existing matcha earth green tokens with the **Pure Monochrome Minimal palette (Apple Pro Display XDR style)**:
       - **Dark Mode (`:root, html.dark`)**:
         - `--bg-app`: `#09090b` (Deep obsidian pitch canvas)
         - `--bg-surface`: `#121215` (HeaderBar & Sidebar frosted glass base)
         - `--bg-surface-elevated`: `#18181b` (Inspector & modal dialogs)
         - `--bg-card`: `rgba(24, 24, 27, 0.75)` (Translucent zinc-900 card fill)
         - `--bg-card-hover`: `rgba(39, 39, 42, 0.85)`
         - `--bg-card-active`: `#27272a`
         - `--bg-glass-overlay`: `rgba(9, 9, 11, 0.80)`
         - `--border-hairline`: `rgba(255, 255, 255, 0.08)`
         - `--border-glass`: `rgba(255, 255, 255, 0.12)`
         - `--border-glass-hover`: `rgba(255, 255, 255, 0.24)`
         - `--border-focus`: `rgba(255, 255, 255, 0.40)`
         - `--text-primary`: `#f4f4f5`
         - `--text-secondary`: `#a1a1aa`
         - `--text-muted`: `#71717a`
         - `--text-disabled`: `#3f3f46`
         - `--color-primary`: `#ffffff`
         - `--color-on-primary`: `#09090b`
         - `--color-primary-container`: `#27272a`
         - `--color-on-primary-container`: `#f4f4f5`
         - `--color-success`: `#34d399`
         - `--color-error`: `#f87171`
         - `--color-warning`: `#fbbf24`
         - `--color-info`: `#38bdf8`
         - `--ambient-orb-primary`: `rgba(255, 255, 255, 0.05)`
         - `--ambient-orb-secondary`: `rgba(228, 228, 231, 0.04)`
         - `--ambient-orb-tertiary`: `rgba(161, 161, 170, 0.03)`
         - `--shadow-inset-sheen`: `inset 0 1px 1px 0 rgba(255, 255, 255, 0.15)`
         - `--shadow-glass`: `0 8px 32px rgba(0, 0, 0, 0.50)`
         - `--shadow-dock`: `0 20px 50px rgba(0, 0, 0, 0.70)`
         - `--shadow-toast`: `0 16px 40px -8px rgba(0, 0, 0, 0.65)`
       - **Light Mode (`html.light`)**:
         - `--bg-app`: `#f8f9fa` (High-contrast clean silver-gray canvas)
         - `--bg-surface`: `#ffffff`
         - `--bg-surface-elevated`: `#f4f4f5`
         - `--bg-card`: `rgba(255, 255, 255, 0.85)`
         - `--bg-card-hover`: `rgba(255, 255, 255, 0.98)`
         - `--bg-card-active`: `#e4e4e7`
         - `--bg-glass-overlay`: `rgba(248, 249, 250, 0.85)`
         - `--border-hairline`: `rgba(0, 0, 0, 0.06)`
         - `--border-glass`: `rgba(0, 0, 0, 0.10)`
         - `--border-glass-hover`: `rgba(0, 0, 0, 0.18)`
         - `--border-focus`: `rgba(0, 0, 0, 0.35)`
         - `--text-primary`: `#09090b`
         - `--text-secondary`: `#52525b`
         - `--text-muted`: `#71717a`
         - `--text-disabled`: `#a1a1aa`
         - `--color-primary`: `#09090b`
         - `--color-on-primary`: `#ffffff`
         - `--color-primary-container`: `#e4e4e7`
         - `--color-on-primary-container`: `#09090b`
         - `--color-success`: `#059669`
         - `--color-error`: `#dc2626`
         - `--color-warning`: `#d97706`
         - `--color-info`: `#0284c7`
         - `--ambient-orb-primary`: `rgba(0, 0, 0, 0.03)`
         - `--ambient-orb-secondary`: `rgba(0, 0, 0, 0.02)`
         - `--ambient-orb-tertiary`: `rgba(0, 0, 0, 0.015)`
         - `--shadow-inset-sheen`: `inset 0 1px 1px 0 rgba(255, 255, 255, 0.90)`
         - `--shadow-glass`: `0 8px 30px rgba(0, 0, 0, 0.05)`
         - `--shadow-dock`: `0 20px 50px rgba(0, 0, 0, 0.12)`
         - `--shadow-toast`: `0 16px 36px -6px rgba(0, 0, 0, 0.10)`
     - **Doppelrand Utility Classes**:
       - `.doppel-card`: Base container with `background-color: var(--bg-card); border: 1px solid var(--border-glass); box-shadow: var(--shadow-inset-sheen), var(--shadow-glass); border-radius: 12px; contain: paint layout; transition: all 0.2s cubic-bezier(0.16, 1, 0.3, 1);`
       - `.doppel-card-interactive`: Interactive card with hover/active states, sheen elevation, and `scale(0.985)` press physics.
       - `.doppel-pill`: Rounded-full pill button with hairline border and inner specular sheen.
       - `.doppel-input`: Form input with subtle inner shadow and focus ring.
     - macOS Frameless Drag Regions (`.app-drag-region`, `.app-no-drag`, `.traffic-light-clearance`).
  2. **`theme.css`**:
     - Update `@theme` block with monochrome palette tokens and spring curves (`--ease-spring: cubic-bezier(0.32, 0.72, 0, 1)`, `--ease-spring-snappy: cubic-bezier(0.16, 1, 0.3, 1)`, `--ease-spring-bounce: cubic-bezier(0.34, 1.56, 0.64, 1)`).
     - Update Range Slider (`input[type="range"]`) styling: neutral monochrome track and thumb with hover scale.
     - Update Scrollbars (`::-webkit-scrollbar-thumb`) to subtle translucent zinc (`rgba(255, 255, 255, 0.18)` in dark, `rgba(0, 0, 0, 0.15)` in light).
     - Update Color Picker styling to crisp glass swatches.
  3. **`animations.css`**:
     - Add `@keyframes pulse-glow` for hardware-accelerated breathing (0%, 100%: opacity 0.55, scale 1; 50%: opacity 0.85, scale 1.03 translateZ(0)).
     - Add `.animate-pulse-glow` with `animation: pulse-glow 10s ease-in-out infinite; will-change: opacity, transform;`.
     - Add `@keyframes toast-slide-in`, `@keyframes toast-slide-out`, and `@keyframes progress-countdown`.
     - Add `.animate-toast-enter`, `.animate-toast-exit`.
     - Add spring transition classes (`.transition-spring`, `.transition-spring-snappy`, `.transition-transform-spring`).
     - Add `@media (prefers-reduced-motion: reduce)` rules disabling pulse-glow and simplifying transitions.
- **Verification**:
  - Run CSS syntax check via Vite build (`npm run compile:app`).
  - Verify all CSS custom properties and Doppelrand utility classes are exported.

---

### Wave 2: Kinetic Motion & Ambient Lighting Backdrop

#### Task 2: Refactor `AmbientBackdrop.ts` into `BaseComponent` with GPU-Accelerated Pulsing Radial Mesh & Zero Launch Flash
- **Files to Modify**:
  - [`src/renderer/src/components/Shell/AmbientBackdrop.ts`](file:///Users/chiio/VSCode/launchpad-ico/src/renderer/src/components/Shell/AmbientBackdrop.ts)
  - [`src/renderer/index.html`](file:///Users/chiio/VSCode/launchpad-ico/src/renderer/index.html)
- **Target Requirements & Decisions**: `TOKN-02`, `D-04`, `D-03`
- **Implementation Details**:
  1. **`AmbientBackdrop.ts`**:
     - Inherit from `BaseComponent` (`export class AmbientBackdrop extends BaseComponent`).
     - In `render()`:
       - Construct fixed container: `id="ambient-backdrop"`, `class="fixed inset-0 pointer-events-none overflow-hidden z-[-1] select-none"`, `aria-hidden="true"`.
       - Base Canvas Layer: `absolute inset-0 bg-[#09090b] dark:bg-[#09090b] light:bg-[#f8f9fa] transition-colors duration-500`.
       - Pulsing Radial Orbs Layer: `absolute inset-0 animate-pulse-glow` with GPU-composited radial gradients:
         - Orb A (Top Left): `radial-gradient(circle at 15% 15%, var(--ambient-orb-primary) 0%, transparent 45%)`
         - Orb B (Center Right): `radial-gradient(circle at 85% 45%, var(--ambient-orb-secondary) 0%, transparent 50%)`
         - Orb C (Bottom Center): `radial-gradient(circle at 50% 90%, var(--ambient-orb-tertiary) 0%, transparent 40%)`
       - Anti-Posterization Micro-Noise Dither Layer: SVG fractal noise (`opacity-[0.018] mix-blend-overlay noise-layer`).
       - Subscribe to `$resolvedTheme` to handle reactive theme transitions cleanly.
       - Store rendered root in `this.container`.
     - Implement `destroy()` adhering to `BaseComponent` contract.
  2. **`index.html` Zero Launch Flash**:
     - Inline `<style>` block in `<head>`:
       ```html
       <style>
         html, body {
           background-color: #09090b;
           color: #f4f4f5;
           margin: 0;
           padding: 0;
           overflow: hidden;
           color-scheme: dark;
           -webkit-font-smoothing: antialiased;
           text-rendering: optimizeLegibility;
         }
       </style>
       ```
     - Guarantees immediate pitch obsidian `#09090b` render on the initial Cocoa frame before Vite bundle evaluation completes (Pitfall 8).
- **Verification**:
  - Verify zero console errors upon DOM instantiation.
  - Verify background DOM hierarchy and opacity pulse classes.

---

#### Task 3: Refactor `motionEngine.ts` and `magnetic.ts` with Lenis Smooth Kinetic Physics & Spring Math
- **Files to Modify**:
  - [`src/renderer/src/services/motionEngine.ts`](file:///Users/chiio/VSCode/launchpad-ico/src/renderer/src/services/motionEngine.ts)
  - [`src/renderer/src/utils/magnetic.ts`](file:///Users/chiio/VSCode/launchpad-ico/src/renderer/src/utils/magnetic.ts)
- **Target Requirements & Decisions**: `TOKN-03`, `D-05`
- **Implementation Details**:
  1. **`motionEngine.ts`**:
     - Import `Lenis` from `'lenis'`.
     - `MotionEngine` Singleton class:
       - `private lenis: Lenis | null = null;`
       - `private rafId: number | null = null;`
       - `private isInitialized = false;`
       - `isReducedMotion(): boolean`: checks `window.matchMedia('(prefers-reduced-motion: reduce)').matches`.
       - `init(): void`:
         - If `isReducedMotion()`, skips Lenis, sets `document.documentElement.style.scrollBehavior = 'auto'`, and logs reduced motion status.
         - Otherwise instantiates `new Lenis({ duration: 1.1, easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)), smoothWheel: true, wheelMultiplier: 0.95, touchMultiplier: 1.2 })`.
         - Drives `requestAnimationFrame(raf)` loop updating `this.lenis?.raf(time)`.
       - `scrollTo(target: string | HTMLElement | number, options?: { offset?: number; duration?: number }): void`:
         - If `lenis` is active and motion is not reduced, delegates to `this.lenis.scrollTo(target, { offset: options?.offset ?? 0, duration: options?.duration ?? 1.1 })`.
         - If reduced motion or headless, falls back to native `window.scrollTo` or `scrollIntoView`.
       - `destroy(): void`: cancels RAF loop, calls `this.lenis?.destroy()`, nullifies instance, resets `isInitialized = false`.
  2. **`magnetic.ts`**:
     - `calculateMagneticOffset(clientX: number, clientY: number, rect: DOMRect | { left: number; top: number; width: number; height: number }, strength = 0.20, maxDist = 6): { x: number; y: number }`:
       - Calculates displacement from element center `(clientX - centerX) * strength`.
       - Clamps displacement between `-maxDist` and `+maxDist`.
     - `initMagneticElement(el: HTMLElement, options?: MagneticOptions): () => void`:
       - Attaches `mousemove` listener applying `translate3d(${x}px, ${y}px, 0)`.
       - Attaches `mouseleave` listener resetting transform to `translate3d(0px, 0px, 0)`.
       - Returns cleanup function removing listeners and clearing inline transform.
     - `initAllMagneticElements(container?: HTMLElement | Document, selector?: string): () => void`:
       - Attaches magnetic effect to matching elements and returns composite cleanup function.
- **Verification**:
  - Run unit tests in `tests/unit/motionEngine.test.ts` to verify math clamping, event attachment, and reduced motion fallback.

---

### Wave 3: Floating Island Toast Portal & Vitest Verification

#### Task 4: Refactor `ToastSystem.ts` and `toastStore.ts` into Top-Right Floating Island Glass Capsule
- **Files to Modify**:
  - [`src/renderer/src/stores/toastStore.ts`](file:///Users/chiio/VSCode/launchpad-ico/src/renderer/src/stores/toastStore.ts)
  - [`src/renderer/src/components/Feedback/ToastSystem.ts`](file:///Users/chiio/VSCode/launchpad-ico/src/renderer/src/components/Feedback/ToastSystem.ts)
- **Target Requirements & Decisions**: `D-06`, `TOKN-01`
- **Implementation Details**:
  1. **`toastStore.ts`**:
     - Extend `ToastItem` interface:
       ```typescript
       export type ToastType = 'info' | 'success' | 'warning' | 'error';
       export interface ToastItem {
         id: string;
         type: ToastType;
         message: string;
         title?: string;
         durationMs?: number;
         timestamp: number;
         actionLabel?: string;
         onAction?: () => void;
         secondaryActionLabel?: string;
         onSecondaryAction?: () => void;
       }
       ```
     - Support `showToast(options)` with optional action triggers and deterministic duration timers.
     - Provide `dismissToast(id: string)` and `clearAllToasts()`.
  2. **`ToastSystem.ts`**:
     - Inherit from `BaseComponent` (`export class ToastSystem extends BaseComponent`).
     - Render portal: `id="toast-portal"`, `class="fixed top-5 right-5 z-50 flex flex-col gap-2.5 max-w-sm w-[calc(100%-2.5rem)] pointer-events-none select-none"`, `aria-live="polite"`.
     - Subscribes to `$toasts` via `this.subscribe($toasts, (toasts) => this.updateToasts(toasts))`.
     - `updateToasts(toasts)`:
       - Renders glass capsule cards:
         - Class: `pointer-events-auto relative overflow-hidden rounded-xl backdrop-blur-2xl bg-zinc-900/90 dark:bg-zinc-900/90 light:bg-white/95 border border-white/10 dark:border-white/10 light:border-black/10 shadow-2xl p-3.5 flex flex-col gap-2 animate-toast-enter select-none`
         - Doppelrand box-shadow: `box-shadow: inset 0 1px 1px 0 rgba(255, 255, 255, 0.15), 0 16px 40px -8px rgba(0, 0, 0, 0.65)`
       - Header Row:
         - Status badge: Emerald check for success, Red error for error, Amber alert for warning, Zinc/Sky info for info.
         - Title (`text-xs font-semibold text-zinc-100 dark:text-zinc-100 light:text-zinc-900 truncate`).
         - Message (`text-xs text-zinc-400 dark:text-zinc-400 light:text-zinc-600 break-words leading-relaxed`).
         - Close Button (`toast-close-btn` text-zinc-500 hover:text-zinc-200 cursor-pointer).
       - Action Buttons Toolbar (if `actionLabel` / `onAction` or `secondaryActionLabel` / `onSecondaryAction` present):
         - Primary action button (`toast-action-btn`: `px-2.5 py-1 text-xs font-semibold rounded-md bg-zinc-800 hover:bg-zinc-700 text-zinc-200 border border-white/5 cursor-pointer`).
       - Auto-Dismiss Progress Bar:
         - Bottom hairline bar: `absolute bottom-0 left-0 right-0 h-0.5 bg-white/20 dark:bg-white/20 light:bg-black/15`.
         - Countdown animation dynamically timed to `durationMs` (e.g. `animation: progress-countdown ${durationMs}ms linear forwards`).
       - Dismiss handler: adds `.animate-toast-exit` before invoking `dismissToast(id)`.
- **Verification**:
  - Verify toast creation, action button triggering, progress bar countdown, and dismiss behavior.

---

#### Task 5: Implement Comprehensive Unit Test Suite & Verify 100% Green
- **Files to Create**:
  - [`tests/unit/tokens.test.ts`](file:///Users/chiio/VSCode/launchpad-ico/tests/unit/tokens.test.ts)
  - [`tests/unit/ambientBackdrop.test.ts`](file:///Users/chiio/VSCode/launchpad-ico/tests/unit/ambientBackdrop.test.ts)
  - [`tests/unit/toastSystem.test.ts`](file:///Users/chiio/VSCode/launchpad-ico/tests/unit/toastSystem.test.ts)
- **Files to Modify**:
  - [`tests/unit/motionEngine.test.ts`](file:///Users/chiio/VSCode/launchpad-ico/tests/unit/motionEngine.test.ts)
  - [`tests/unit/toastStore.test.ts`](file:///Users/chiio/VSCode/launchpad-ico/tests/unit/toastStore.test.ts)
- **Target Requirements & Decisions**: `TOKN-01`, `TOKN-02`, `TOKN-03`, `D-01`–`D-06`
- **Implementation Details**:
  1. **`tests/unit/tokens.test.ts`**:
     - Reads `tokens.css` and `theme.css` to verify:
       - Presence of Pure Monochrome Dark tokens (`--bg-app: #09090b`, `--color-primary: #ffffff`, `--bg-card`, `--shadow-inset-sheen`).
       - Presence of Light tokens (`--bg-app: #f8f9fa`, `--color-primary: #09090b`).
       - Presence of Doppelrand utility classes (`.doppel-card`, `.doppel-card-interactive`, `.doppel-pill`, `.doppel-input`).
       - Presence of Spring easing curves (`--ease-spring`, `--ease-spring-snappy`, `--ease-spring-bounce`).
  2. **`tests/unit/ambientBackdrop.test.ts`**:
     - Verifies `AmbientBackdrop` inherits from `BaseComponent`.
     - Verifies DOM construction: `#ambient-backdrop`, `.animate-pulse-glow` layer, micro-noise layer.
     - Verifies mount, theme change reactivity, and clean `destroy()` unmounting.
  3. **`tests/unit/toastSystem.test.ts`**:
     - Verifies `ToastSystem` inherits from `BaseComponent`.
     - Verifies portal DOM element `#toast-portal` with top-right positioning (`fixed top-5 right-5`).
     - Verifies toast card rendering when `$toasts` updates.
     - Verifies progress bar rendering and contextual action button clicks executing callbacks.
     - Verifies close button invoking `dismissToast()`.
     - Verifies component cleanup on `destroy()`.
  4. **`tests/unit/motionEngine.test.ts`**:
     - Verifies `MotionEngine.getInstance()` singleton behavior.
     - Verifies `isReducedMotion()` logic and graceful fallback.
     - Verifies `calculateMagneticOffset()` math and `maxDist` clamping.
     - Verifies `initMagneticElement()` event attachment, transform updates, and cleanup.
  5. **`tests/unit/toastStore.test.ts`**:
     - Verifies `showToast()` with action triggers, custom durations, and categories (`success`, `error`, `warning`, `info`).
     - Verifies `dismissToast()` and `clearAllToasts()`.
  6. **Run Full Test Suite**:
     - Run `npm test` via Vitest and ensure all test files pass (100% green).
- **Verification**:
  - Vitest output reports all unit test suites passing with zero failures.

---

## Test & Quality Assurance Strategy

```
┌─────────────────────────────────────────────────────────────────────────────┐
│  Phase 14 Test Verification Matrix                                          │
├──────────────────────────┬──────────────────────────────────────────────────┤
│ tokens.test.ts           │ Pure Monochrome tokens & Doppelrand classes      │
│ ambientBackdrop.test.ts  │ BaseComponent lifecycle & radial mesh structure  │
│ toastSystem.test.ts      │ Top-right floating island & action callbacks     │
│ motionEngine.test.ts     │ Lenis scroll engine & magnetic hover math        │
│ toastStore.test.ts       │ Toast queueing, dismissal & timer dispatch       │
│ themeStore.test.ts       │ Dark/Light/System theme switching reactivity     │
│ full test suite          │ npm test (all 26+ test files green)              │
└──────────────────────────┴──────────────────────────────────────────────────┘
```

---

## Pitfall Prevention Checklist

- [x] **No Nested `backdrop-filter` in Viewport Items (Pitfall 1):** Repeating cards (`AppCard`, gallery cards) strictly use solid translucent tokens (`rgba(24, 24, 27, 0.75)`) and `contain: paint layout`. Only fixed chrome (HeaderBar, NavSidebar, ToastSystem) uses backdrop blur.
- [x] **Zero Startup Launch Flash (Pitfall 8):** Inlined `<head>` styling in `index.html` sets `background-color: #09090b` immediately on window creation.
- [x] **Respect Reduced Motion:** When `prefers-reduced-motion: reduce` is active, `motionEngine` disables Lenis inertia and CSS keyframes minimize animations.
- [x] **Prevent Posterization on HDR/Retina Panels:** Micro-noise SVG dither overlay prevents banding on low-opacity dark gradients.
- [x] **BaseComponent Lifecycle Standard:** All new/refactored components inherit from `BaseComponent` for automatic unsubscription and teardown.
