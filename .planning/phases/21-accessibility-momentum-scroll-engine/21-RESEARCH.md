# Phase 21: Desktop Accessibility & Native Momentum Scroll Engine — Targeted Research

## Executive Summary & Phase Scope

Phase 21 delivers **A11Y-01** and **A11Y-02**: eliminating global `Lenis` wheel event hijacking on `window`, establishing 100% native hardware-accelerated CSS momentum scrolling across all scrollable viewports (`#app-explorer-viewport`, `#macosicons-gallery-section`, `#batch-table-container`, `#doctor-modal-card`, sidebar `#app-nav-sidebar`, inspector `#app-right-inspector`, and modals).

In addition, Phase 21 configures macOS-style auto-hiding glass scrollbars (`.custom-scrollbar`), overscroll containment rules (`overscroll-behavior-y: contain`), strict flex `min-h-0` bounding along all flex parent-child chains, strict isolation of `-webkit-app-region: drag` to header background whitespace, keyboard scroll navigation (`tabindex="0"`, `:focus-visible`, `ArrowUp/Down`, `PageUp/Down`, `Home/End`), and a floating Scroll-to-Top helper for long viewports.

---

## 1. Root Cause Analysis: Why Mouse Wheel Scrolling Locked Up in Prior Versions

### 1.1 Fixed Viewport vs. Window Scroll Paradigm
In standard web applications, the browser `window` has scrollable height (`document.body.scrollHeight > window.innerHeight`), and libraries like `lenis` or `locomotive-scroll` attach a non-passive `wheel` event listener to `window` with `event.preventDefault()` to interpolate virtual scroll positions via continuous `requestAnimationFrame` loops.

In contrast, desktop Electron applications use a **fixed frameless shell architecture**:
- `html`, `body`, `#app`, and `#mac-shell-root` are locked at `100vw` and `100vh` with `overflow: hidden`.
- `window.scrollY` and `document.documentElement.scrollHeight` always equal `0` and `window.innerHeight`.
- The actual scrollable content lives inside deeply nested DOM sub-panes: `#app-explorer-viewport`, `#gallery-results-grid`, `#batch-table-container`, `#doctor-modal-card`, `#app-nav-sidebar`, `#app-right-inspector`.

### 1.2 The Event Hijacking Trap
When `motionEngine.init()` executed:
```typescript
this.lenis = new Lenis({
  duration: 1.1,
  easing: (t: number) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
  smoothWheel: true,
  wheelMultiplier: 0.95,
  touchMultiplier: 1.2,
});
```
1. `Lenis` attached a global non-passive `wheel` event listener to `window`.
2. Every time the user spun the physical mouse wheel or flicked a trackpad over an application card, gallery thumbnail, or modal list, Lenis intercepted the event and executed `e.preventDefault()`.
3. Lenis then attempted to mutate `window.scrollTo()`, which had `0` scrollable distance.
4. Because `e.preventDefault()` was called, the browser's native event propagation pipeline was severed before inner scroll containers (`#app-explorer-viewport`, etc.) could receive the default wheel dispatch.
5. **Result:** The UI appeared completely frozen/locked to mouse wheel input. Users could only scroll by clicking and dragging scrollbars or pressing keyboard arrow keys.

### 1.3 The Solution: Native Compositor-Thread Momentum Scrolling
Modern Chromium (bundled in Electron 39+) has built-in, hardware-accelerated momentum scrolling running directly on the GPU compositor thread. By removing Lenis and eliminating all JavaScript `wheel` listeners that invoke `preventDefault()`, Chromium handles trackpad inertia, momentum flicks, and discrete mouse wheel notches with **0ms input latency** and native 120Hz ProMotion fluid physics.

---

## 2. MotionEngine Service Decommissioning & Refactoring

### 2.1 Refactoring `src/renderer/src/services/motionEngine.ts`
The `MotionEngine` service must be stripped of `lenis` dependencies and converted into a lightweight, zero-dependency native scrolling and accessibility helper.

#### Requirements for Refactored `MotionEngine`:
1. **Zero External Dependencies**: Delete `import Lenis from 'lenis';`.
2. **Zero Wheel Event Listeners**: Never attach non-passive `wheel` listeners or call `preventDefault()`.
3. **Accessibility Compliance (`prefers-reduced-motion`)**:
   - Check `window.matchMedia('(prefers-reduced-motion: reduce)')`.
   - When reduced motion is preferred, configure `document.documentElement.style.scrollBehavior = 'auto'`.
   - When smooth motion is allowed, configure `document.documentElement.style.scrollBehavior = 'smooth'`.
4. **Safe Native `scrollTo` Implementation**:
   - `scrollTo(target: string | HTMLElement | number, options?: { offset?: number; behavior?: ScrollBehavior })`:
     - If `target` is a `number`: uses `window.scrollTo({ top: target + offset, behavior })`.
     - If `target` is a `string` (CSS selector): finds element via `document.querySelector` and calls `el.scrollIntoView({ behavior, block: 'start' })`.
     - If `target` is an `HTMLElement`: calls `target.scrollIntoView({ behavior, block: 'start' })`.
     - Automatically falls back to `behavior: 'auto'` if `isReducedMotion()` is true.
5. **Clean Lifecycle**:
   - `init()`: Safe idempotency guard (`isInitialized`), configures root CSS scroll behavior.
   - `destroy()`: Resets initialization flag without leaking RAF handles.

#### Implementation Contract for `MotionEngine.ts`:
```typescript
/**
 * MotionEngine Service
 * Lightweight native momentum scrolling and prefers-reduced-motion accessibility helper.
 * Decommissions Lenis in favor of native Chromium compositor-thread momentum physics.
 */
export class MotionEngine {
  private static instance: MotionEngine | null = null;
  private isInitialized = false;

  public static getInstance(): MotionEngine {
    if (!MotionEngine.instance) {
      MotionEngine.instance = new MotionEngine();
    }
    return MotionEngine.instance;
  }

  public isReducedMotion(): boolean {
    if (typeof window === 'undefined' || !window.matchMedia) {
      return false;
    }
    return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  }

  public init(): void {
    if (this.isInitialized || typeof window === 'undefined') return;

    if (this.isReducedMotion()) {
      if (typeof document !== 'undefined' && document.documentElement) {
        document.documentElement.style.scrollBehavior = 'auto';
      }
    } else {
      if (typeof document !== 'undefined' && document.documentElement) {
        document.documentElement.style.scrollBehavior = 'smooth';
      }
    }

    this.isInitialized = true;
  }

  public scrollTo(
    target: string | HTMLElement | number,
    options?: { offset?: number; behavior?: ScrollBehavior }
  ): void {
    if (typeof window === 'undefined') return;

    const behavior: ScrollBehavior = this.isReducedMotion()
      ? 'auto'
      : (options?.behavior ?? 'smooth');

    if (typeof target === 'number') {
      window.scrollTo({
        top: target + (options?.offset || 0),
        behavior,
      });
    } else if (typeof target === 'string') {
      const el = document.querySelector(target);
      if (el) {
        el.scrollIntoView({
          behavior,
          block: 'start',
        });
      }
    } else if (target instanceof HTMLElement) {
      target.scrollIntoView({
        behavior,
        block: 'start',
      });
    }
  }

  public destroy(): void {
    this.isInitialized = false;
  }
}

export const motionEngine = MotionEngine.getInstance();
```

---

## 3. CSS Scrollbar Tokens & Auto-Hide Glass Styling

### 3.1 Scrollbar Aesthetics Specification
In `src/renderer/src/styles/tokens.css` and `src/renderer/src/styles/theme.css`:
- Primary scroll containers should not use `.no-scrollbar` (which completely hides the scrollbar thumb and prevents visual feedback of scroll position).
- Instead, all primary scrollable containers use `.custom-scrollbar`, styled with macOS-inspired glass aesthetics:
  - **Width & Height:** $6\text{px}$ track width and height.
  - **Track:** Transparent (`background: transparent`).
  - **Thumb (Dark Mode):** Subtle semi-transparent zinc-white glass (`rgba(255, 255, 255, 0.16)`), with rounded pill corners (`border-radius: 9999px`).
  - **Thumb Hover (Dark Mode):** Higher-opacity white glass (`rgba(255, 255, 255, 0.35)`).
  - **Thumb (Light Mode):** Semi-transparent zinc-black (`rgba(0, 0, 0, 0.15)`), hovering to `rgba(0, 0, 0, 0.35)`.
  - **Standard CSS Properties:**
    - `scrollbar-width: thin;`
    - `scrollbar-color: rgba(255, 255, 255, 0.18) transparent;` (Dark) / `rgba(0, 0, 0, 0.18) transparent;` (Light).

### 3.2 Overscroll Containment Utility Rules
When scrolling inside a modal list or a viewport reaching the top or bottom boundary, standard browsers "chain" the wheel scroll to outer ancestor containers, causing background jarring.
Applying `overscroll-behavior: contain` (and `overscroll-behavior-y: contain`) isolates the scroll chain to the active container.

#### Additions to `src/renderer/src/styles/tokens.css` / `theme.css`:
```css
/* Overscroll Containment Utility */
.overscroll-contain {
  overscroll-behavior: contain;
  overscroll-behavior-y: contain;
}

/* Custom macOS Glass Scrollbar */
.custom-scrollbar {
  scrollbar-width: thin;
  scrollbar-color: rgba(255, 255, 255, 0.18) transparent;
}

html.light .custom-scrollbar {
  scrollbar-color: rgba(0, 0, 0, 0.18) transparent;
}

.custom-scrollbar::-webkit-scrollbar {
  width: 6px;
  height: 6px;
}

.custom-scrollbar::-webkit-scrollbar-track {
  background: transparent;
}

.custom-scrollbar::-webkit-scrollbar-thumb {
  background: rgba(255, 255, 255, 0.16);
  border-radius: 9999px;
  transition: background-color 0.2s ease;
}

.custom-scrollbar::-webkit-scrollbar-thumb:hover {
  background: rgba(255, 255, 255, 0.35);
}

html.light .custom-scrollbar::-webkit-scrollbar-thumb {
  background: rgba(0, 0, 0, 0.15);
}

html.light .custom-scrollbar::-webkit-scrollbar-thumb:hover {
  background: rgba(0, 0, 0, 0.35);
}
```

---

## 4. Strict Flex Height Bounding (`min-h-0`) Across All Containers

### 4.1 The Flex `min-height: auto` Bug
In CSS Flexbox specification, the default value for `min-height` on a flex item is `auto` (not `0`).
If a flex container (`flex flex-col`) contains a child that is also a flex container or an `overflow-y: auto` scroll area:
- Without `min-h-0`, the flex child's minimum height is computed from its contents rather than its parent's bounded height.
- This causes the child to expand infinitely to accommodate its contents, defeating `overflow-y: auto` and breaking the scroll container.

### 4.2 Comprehensive Layout Chain Audit

Every intermediate container in the hierarchy from the application root to the leaf scroll container must have explicit `min-h-0` bounding:

```mermaid
graph TD
    A["#mac-shell-root<br/>(w-screen h-screen flex flex-col overflow-hidden)"] --> B["#app-header-bar<br/>(h-[52px] shrink-0)"]
    A --> C["#mac-shell-viewport<br/>(w-full h-[calc(100vh-52px)] flex flex-row min-h-0 overflow-hidden)"]
    C --> D["#app-nav-sidebar<br/>(h-full overflow-y-auto min-h-0 custom-scrollbar overscroll-contain)"]
    C --> E["#main-viewport-router<br/>(flex-1 flex flex-col min-w-0 min-h-0 h-full overflow-hidden)"]
    C --> F["#app-right-inspector<br/>(h-full overflow-y-auto min-h-0 custom-scrollbar overscroll-contain)"]
    
    E --> G["#view-app-explorer<br/>(w-full h-full flex flex-col min-h-0 min-w-0 overflow-hidden)"]
    G --> H["#explorer-toolbar<br/>(h-14 shrink-0)"]
    G --> I["#app-explorer-viewport<br/>(flex-1 overflow-y-auto min-h-0 custom-scrollbar overscroll-contain)"]
    
    E --> J["#view-cloud-gallery<br/>(w-full h-full flex flex-col min-h-0 min-w-0 overflow-hidden)"]
    J --> K["#macosicons-gallery-section<br/>(w-full h-full flex flex-col min-h-0 flex-1 overflow-y-auto custom-scrollbar overscroll-contain)"]
    
    E --> L["#view-batch-workbench<br/>(w-full h-full flex flex-col min-h-0 min-w-0 overflow-hidden)"]
    L --> M["#batch-table-container<br/>(w-full flex-1 overflow-y-auto min-h-0 custom-scrollbar overscroll-contain)"]
```

### 4.3 Target Container Class Refactoring List

| Target Container | File | Existing Classes | Required Updated Classes |
|---|---|---|---|
| Explorer Viewport | `AppExplorerView.ts` | `flex-1 overflow-y-auto min-h-0 relative p-4 md:p-6 no-scrollbar` | `flex-1 overflow-y-auto min-h-0 relative p-4 md:p-6 custom-scrollbar overscroll-contain focus:outline-none focus-visible:ring-1 focus-visible:ring-primary/30` |
| Cloud Gallery Section | `MacosiconsGallery.ts` | `w-full h-full flex flex-col gap-4 overflow-y-auto overflow-x-hidden select-none min-h-0 flex-1 p-1` | `w-full h-full flex flex-col gap-4 overflow-y-auto overflow-x-hidden select-none min-h-0 flex-1 p-1 custom-scrollbar overscroll-contain focus:outline-none focus-visible:ring-1 focus-visible:ring-primary/30` |
| Batch Table Container | `BatchWorkbenchView.ts` | `w-full flex-1 overflow-y-auto overflow-x-hidden min-h-0 flex flex-col gap-2 no-scrollbar pr-1` | `w-full flex-1 overflow-y-auto overflow-x-hidden min-h-0 flex flex-col gap-2 custom-scrollbar overscroll-contain pr-1 focus:outline-none focus-visible:ring-1 focus-visible:ring-primary/30` |
| Batch Swap Popover List | `BatchWorkbenchView.ts` | `swap-hits-list flex flex-col gap-2 max-h-72 overflow-y-auto pr-1 no-scrollbar` | `swap-hits-list flex flex-col gap-2 max-h-72 overflow-y-auto pr-1 custom-scrollbar overscroll-contain` |
| Nav Sidebar | `NavSidebar.ts` | `... shrink-0 overflow-y-auto overflow-x-hidden no-scrollbar w-[240px]` | `... shrink-0 overflow-y-auto overflow-x-hidden min-h-0 custom-scrollbar overscroll-contain w-[240px]` |
| Right Inspector | `RightInspector.ts` | `... shrink-0 overflow-y-auto overflow-x-hidden no-scrollbar select-none ...` | `... shrink-0 overflow-y-auto overflow-x-hidden min-h-0 custom-scrollbar overscroll-contain select-none ...` |
| Doctor Modal Card | `DoctorModal.ts` | `w-full max-w-4xl max-h-[92vh] overflow-y-auto no-scrollbar p-6 ...` | `w-full max-w-4xl max-h-[92vh] overflow-y-auto min-h-0 custom-scrollbar overscroll-contain p-6 ...` |
| Doctor Anomaly List | `DoctorModal.ts` | `flex flex-col gap-2 max-h-56 overflow-y-auto pr-1 no-scrollbar` | `flex flex-col gap-2 max-h-56 overflow-y-auto pr-1 custom-scrollbar overscroll-contain` |
| Icon Preview Modal Card | `IconPreviewModal.ts` | `w-full max-w-4xl max-h-[92vh] overflow-y-auto no-scrollbar p-6 ...` | `w-full max-w-4xl max-h-[92vh] overflow-y-auto min-h-0 custom-scrollbar overscroll-contain p-6 ...` |

---

## 5. Window Drag Region Isolation (A11Y-02)

### 5.1 The Chromium `-webkit-app-region` Mechanism
In frameless Electron windows, `-webkit-app-region: drag` enables window dragging on macOS.
However, any area with `-webkit-app-region: drag`:
- Causes Chromium to route OS mouse events directly to the macOS window manager for window movement.
- Completely blocks mouse wheel scrolling, cursor hover states, clicks, and text selection for all content beneath it.

### 5.2 Isolation Rules:
1. `-webkit-app-region: drag` (`.app-drag-region`) must be applied **only** to the non-interactive header background (`#app-header-bar`).
2. All child components inside the header bar must have `-webkit-app-region: no-drag` (`.app-no-drag`):
   - Sidebar toggle button (`#btn-toggle-sidebar`)
   - Dynamic breadcrumb text & root link
   - Search pill button (`#header-search-pill`)
   - Health/backend status badge (`#header-backend-status`)
   - Theme toggle button (`#header-theme-toggle`)
   - Refresh dock button (`#header-refresh-dock`)
   - Inspector toggle button (`#btn-toggle-inspector`)
3. **Zero Drag Regions in Viewports:** No element inside `#main-viewport-router`, `#app-explorer-viewport`, `#view-batch-workbench`, `#view-cloud-gallery`, `#app-nav-sidebar`, `#app-right-inspector`, or any modal dialog may contain `.app-drag-region`.

---

## 6. Keyboard Scroll Navigation & Accessibility Focus Rings

### 6.1 WCAG 2.1 AA Keyboard Accessibility Contract
To ensure power users and keyboard-only users can navigate long lists without a mouse:
1. Primary scroll viewports (`#app-explorer-viewport`, `#macosicons-gallery-section`, `#batch-table-container`, `#doctor-modal-card`) receive `tabindex="0"`.
2. Viewports receive accessible `:focus-visible` styling (`focus:outline-none focus-visible:ring-1 focus-visible:ring-primary/40 focus-visible:ring-offset-1 focus-visible:ring-offset-bg-app`), preventing jarring focus outlines during mouse clicks while providing clear indicator rings during keyboard `Tab` navigation.
3. Native Chromium handles standard keyboard navigation when a scrollable container with `tabindex="0"` has focus:
   - `ArrowUp` / `ArrowDown`: Scrolls by small increment ($\sim 40\text{px}$).
   - `PageUp` / `PageDown`: Scrolls by full viewport page height ($\sim 80\%$).
   - `Home` / `End`: Scrolls immediately to the top or bottom of the container.
   - `Space` / `Shift+Space`: Page down / page up.

---

## 7. Floating Scroll-to-Top Helper Engine

### 7.1 Architecture & Positioning
In large catalogs (100+ installed apps or 10,000+ cloud icons), users who scroll deeply need a 1-click shortcut to return to the top without manual scrollbar dragging.

```
┌────────────────────────────────────────────────────────┐
│  #app-explorer-viewport / #macosicons-gallery-section  │
│                                                        │
│  [ Card 1 ]   [ Card 2 ]   [ Card 3 ]                  │
│  [ Card 4 ]   [ Card 5 ]   [ Card 6 ]                  │
│                                                        │
│  (scrolled > 400px)                                    │
│                                  ┌──────────────────┐  │
│                                  │  ▲ Scroll to Top │  │
│                                  │  (Floating Pill) │  │
│                                  └──────────────────┘  │
└────────────────────────────────────────────────────────┘
```

### 7.2 Component Specification: `ScrollToTopButton`
- **Trigger Condition:** Mounts a throttled scroll listener on the container. Appears when `container.scrollTop > 400`.
- **Styling:**
  - `w-9 h-9 rounded-full bg-zinc-900/90 hover:bg-zinc-800 text-zinc-300 hover:text-white border border-white/15 backdrop-blur-xl shadow-lg flex items-center justify-center transition-all duration-200 cursor-pointer`
  - Position: `fixed bottom-6 right-8 z-30` (or absolute within viewport container).
  - Animation: `transition-all duration-200` with `opacity-0 scale-90 pointer-events-none` when inactive, and `opacity-100 scale-100 pointer-events-auto` when active.
- **Click Action:** Invokes `container.scrollTo({ top: 0, behavior: 'smooth' })`.
- **Keyboard Access:** `tabindex="0"`, `aria-label="Scroll to top of view"`.

---

## 8. File Inventory & Planned Modifications

| File Path | Action | Description |
|---|---|---|
| `src/renderer/src/services/motionEngine.ts` | **Modify** | Decommission Lenis; convert to native zero-dependency momentum scroll & accessibility helper. |
| `src/renderer/src/styles/tokens.css` | **Modify** | Add `.overscroll-contain` and confirm `.app-drag-region` / `.app-no-drag` definitions. |
| `src/renderer/src/styles/theme.css` | **Modify** | Update `.custom-scrollbar` with macOS glass styling, track transparency, and light/dark theme support. |
| `src/renderer/src/components/Views/AppExplorerView.ts` | **Modify** | Replace `.no-scrollbar` with `.custom-scrollbar .overscroll-contain`, add `tabindex="0"` and focus-visible ring, integrate floating Scroll-to-Top helper. |
| `src/renderer/src/components/Gallery/MacosiconsGallery.ts` | **Modify** | Add `.custom-scrollbar .overscroll-contain`, `tabindex="0"`, and floating Scroll-to-Top helper. |
| `src/renderer/src/components/Views/BatchWorkbenchView.ts` | **Modify** | Add `.custom-scrollbar .overscroll-contain` and `tabindex="0"` to `#batch-table-container` and swap popover list. |
| `src/renderer/src/components/Modals/DoctorModal.ts` | **Modify** | Add `.custom-scrollbar .overscroll-contain`, `min-h-0`, and `tabindex="0"` to modal card and anomaly list. |
| `src/renderer/src/components/Modals/IconPreviewModal.ts` | **Modify** | Add `.custom-scrollbar .overscroll-contain` and `min-h-0` to modal card and candidate app list. |
| `src/renderer/src/components/Sidebar/NavSidebar.ts` | **Modify** | Add `.custom-scrollbar .overscroll-contain min-h-0` to sidebar aside. |
| `src/renderer/src/components/Inspector/RightInspector.ts` | **Modify** | Add `.custom-scrollbar .overscroll-contain min-h-0` to right inspector aside. |
| `src/renderer/src/components/Shell/HeaderBar.ts` | **Verify** | Confirm `-webkit-app-region: drag` is strictly limited to header whitespace with all interactive children having `.app-no-drag`. |
| `src/renderer/src/components/Common/ScrollToTopButton.ts` | **Create** | Reusable floating scroll-to-top helper component. |
| `tests/unit/motionEngine.test.ts` | **Modify** | Verify native MotionEngine singleton, reduced motion compliance, and `scrollTo()` operations without Lenis. |
| `tests/unit/scrollErgonomics.test.ts` | **Create** | Comprehensive unit tests verifying scrollbar classes, overscroll containment, tabindex, drag region isolation, and scroll-to-top behavior across all views. |

---

## 9. Verification & Test Strategy

### 9.1 Vitest Unit Test Assertions
1. **`motionEngine.test.ts`**:
   - Verify `motionEngine.init()` does not import Lenis or crash in headless/happy-dom environments.
   - Verify `motionEngine.isReducedMotion()` returns a boolean from `matchMedia`.
   - Verify `motionEngine.scrollTo(target)` handles numbers, CSS string selectors, and HTMLElements safely.
2. **`tokens.test.ts` / `scrollErgonomics.test.ts`**:
   - Verify `tokens.css` and `theme.css` define `.custom-scrollbar`, `.overscroll-contain`, `.app-drag-region`, and `.app-no-drag`.
   - Verify `#app-explorer-viewport`, `#macosicons-gallery-section`, `#batch-table-container`, and `#doctor-modal-card` include `.custom-scrollbar` and `.overscroll-contain`.
   - Verify `tabindex="0"` is present on all primary scroll containers.
   - Verify `#app-header-bar` has `.app-drag-region` while its interactive children have `.app-no-drag`.
   - Verify `ScrollToTopButton` toggles visibility based on scroll position and triggers smooth scroll to top on click.

---

*Phase 21 Research for: Launchpad Icon Studio & Changer (Milestone v5.0)*  
*Completed: 2026-08-20*
