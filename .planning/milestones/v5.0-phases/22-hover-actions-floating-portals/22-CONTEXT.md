# Phase 22: Contextual Hover Actions & Fixed Body Portals — Context & Implementation Decisions

## Domain Boundary
Eliminate hover menu clipping, wrapping, and overflow cutoffs across `AppCard` (grid mode) and list rows by streamlining in-card quick actions to 3 compact buttons ($\le 80\text{px}$ width with `flex-nowrap`), and implementing a zero-dependency fixed body portal architecture (`#portal-root` attached to `document.body`) with dynamic `getBoundingClientRect()` collision detection and auto-flipping for all floating tooltips, popovers, and candidate replacement menus.

---

## Locked Implementation Decisions

### 1. In-Card Quick Actions (`AppCard.ts`)
- **Decision:** Streamline quick actions to 3 compact buttons ($24\text{px} \times 24\text{px}$ each, $4\text{px}$ gap, total width $\le 80\text{px}$):
  1. **Search on macOSIcons** (`lucide: cloud-download`) — Opens Cloud Gallery with instant search for this app.
  2. **Restore Factory Icon** (`lucide: rotate-ccw`) — 1-click restore to original system icon (rendered conditionally if app has custom icon).
  3. **Reveal in Finder** (`lucide: folder-search` / `external-link`) — Native IPC highlight in macOS Finder.
- **Layout:** Enforce `flex flex-row flex-nowrap shrink-0 items-center justify-center` inside the 80px squircle container to guarantee zero wrapping or corner clipping.

### 2. Floating Body Portal Architecture
- **Decision:** Render all floating tooltips, popovers, candidate icon replacement dropdowns, and context menus into a dedicated `#portal-root` attached directly to `document.body`.
- **Implementation:** Use `position: fixed` with calculated coordinates (`top`, `left`) derived from `triggerElement.getBoundingClientRect()`.
- **Rationale:** 100% immune to parent container `overflow: hidden`, `overflow-y: auto`, and CSS `contain` isolation.

### 3. Screen Boundary Collision & Auto-Flipping
- **Decision:** Auto-flip tooltip and popover placement:
  - If trigger element is within 60px of the viewport top, flip to `bottom`.
  - If within 120px of right edge, align right edge of popover with trigger.
  - Recalculate on window resize or scroll.

### 4. Card GPU Containment & Interactive Portaling
- **Decision:** Retain card GPU efficiency by rendering hover floating overlays through the body portal rather than breaking internal card structure.

### 5. List View Row Action Layout
- **Decision:** In App Explorer List View mode, render the 3 action buttons in the rightmost column as a horizontal flex group with clear tooltips and `nowrap`.

### 6. Tooltip Timing & Ergonomics
- **Decision:** 150ms hover entry delay before showing tooltip to prevent flashing during rapid mouse scrolling; instantaneous dismiss on mouse leave or button click.

---

## Canonical References
- `src/renderer/src/components/Explorer/AppCard.ts` — Grid thumbnail card
- `src/renderer/src/components/Explorer/AppRow.ts` — List view row
- `src/renderer/src/utils/portal.ts` — Body portal manager
- `src/renderer/src/utils/tooltip.ts` — Fixed tooltip helper
