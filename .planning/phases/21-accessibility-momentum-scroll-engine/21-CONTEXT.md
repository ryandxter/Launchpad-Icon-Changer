# Phase 21: Accessibility & Native Momentum Scroll Engine — Context & Implementation Decisions

## Domain Boundary
Eliminate global `Lenis` wheel event hijacking on `window`, establishing 100% native hardware-accelerated CSS momentum scrolling across all scrollable viewports (`#app-explorer-viewport`, `#gallery-results-grid`, `#batch-workbench-table`, `#doctor-modal-card`, sidebar, inspector). Configure macOS-style auto-hiding glass scrollbars, enforce strict flex `min-h-0` bounding, restrict `-webkit-app-region: drag` strictly to header whitespace, and provide keyboard scroll navigation (`ArrowUp/Down`, `PageUp/Down`, `Home/End`) with a floating Scroll-to-Top helper.

---

## Locked Implementation Decisions

### 1. Scroll Engine Architecture
- **Decision:** Completely decommission `lenis` and any JavaScript `wheel` event listeners that call `preventDefault()`.
- **Implementation:** Use Chromium's native compositor-thread CSS momentum scrolling:
  - `overflow-y: auto`
  - `overscroll-behavior-y: contain` (prevents wheel chaining/bouncing to outer window)
  - `min-h-0` on all intermediate flex column wrappers to prevent height collapse.
  - `-webkit-overflow-scrolling: touch`

### 2. Scrollbar Aesthetics & Auto-Hide Behavior
- **Decision:** Auto-hiding macOS-style scrollbar (`.custom-scrollbar`):
  - Transparent thumb when idle.
  - Smoothly fades in (semi-transparent glass thumb) during active scrolling or hover.
  - Disappears cleanly when scrolling stops.

### 3. Window Drag Region Isolation
- **Decision:**
  - `-webkit-app-region: drag` is strictly limited to the non-interactive whitespace of `#app-header-bar`.
  - All interactive elements (search inputs, buttons, filter pills, tabs, cards, scroll panes) have `-webkit-app-region: no-drag` (`.app-no-drag`).
  - Guarantees mouse wheel events are never intercepted by macOS window-drag handlers.

### 4. Overscroll Containment
- **Decision:** Apply `overscroll-behavior: contain` across App Explorer viewport, Cloud Gallery results, Doctor Modal card, and Batch Workbench.

### 5. Keyboard Scroll Accessibility
- **Decision:**
  - All primary viewports receive `tabindex="0"` and outline styling on `:focus-visible`.
  - Full keyboard scrolling support for `ArrowUp`, `ArrowDown`, `PageUp`, `PageDown`, `Home`, `End`.

### 6. Floating Scroll-to-Top Helper
- **Decision:** Provide a sleek floating pill button (`lucide: arrow-up`) that smoothly animates in when scroll offset exceeds 400px in App Explorer and Cloud Gallery, scrolling smoothly back to top on click.

---

## Canonical References
- `src/renderer/src/styles/tokens.css` — Scrollbar classes & overscroll utilities
- `src/renderer/src/components/Views/AppExplorerView.ts` — Explorer scroll container
- `src/renderer/src/components/Views/MacosiconsGallery.ts` — Gallery scroll container
- `src/renderer/src/components/Modals/DoctorModal.ts` — Doctor modal scroll container
- `src/renderer/src/components/Shell/HeaderBar.ts` — Window drag regions
