# Phase 22: Contextual Hover Actions & Fixed Body Portals — Targeted Research

## Executive Summary & Phase Scope

Phase 22 delivers **A11Y-03** and **A11Y-04**: resolving hover action menu wrapping, clipping, and overflow truncation across `AppCard` (in both Grid and List modes), eliminating boundary cutoffs by removing `contain: paint layout` from interactive card elements, and implementing a zero-dependency fixed body portal architecture (`#portal-root` on `document.body`) with dynamic `getBoundingClientRect()` collision detection and auto-flipping for all floating tooltips, popovers, and candidate replacement menus.

---

## 1. Current State Analysis & Root Causes

### 1.1 AppCard Quick Action Wrapping & Clipping
In `src/renderer/src/components/Explorer/AppCard.ts`:
- The Grid mode squircle container is sized at `w-20 h-20` ($80\text{px} \times 80\text{px}$) with `rounded-[22.5%]` and `overflow-hidden`.
- The existing hover action overlay rendered **4 buttons** (`Studio`, `Cloud Search`, `Restore Factory`, `Finder Reveal`), each styled with `w-7 h-7` ($28\text{px} \times 28\text{px}$), `gap-1.5` ($6\text{px}$), and `p-1.5` ($6\text{px}$ padding).
- **Geometric Mismatch:**
  $$\text{Total Width} = (4 \times 28\text{px}) + (3 \times 6\text{px}) = 112\text{px} + 18\text{px} = 130\text{px} \gg 80\text{px}$$
  Even with 3 buttons:
  $$\text{Width} = (3 \times 28\text{px}) + (2 \times 6\text{px}) = 84\text{px} + 12\text{px} = 96\text{px} > 80\text{px}$$
- **Result:** The flex container was forced to wrap onto multiple lines or overflow into the squircle's rounded corners, causing extreme button clipping, distorted hit targets, and truncated icons.

### 1.2 CSS `contain: paint layout` Trapping Fixed/Absolute Overlays
In `AppCard.ts` (line 47) and `src/renderer/src/styles/tokens.css` (`.doppel-card-interactive`):
- `card.style.contain = 'paint layout';` was applied to cards.
- **CSS Specification Rule:** `contain: paint` establishes a strict bounding clipping box and a new containing block for *all* descendants, including elements styled with `position: fixed` or `position: absolute`.
- **Result:** Any nested tooltip, popover, or floating candidate menu inside the card was clipped at the card's rectangular perimeter and positioned relative to the card rather than the viewport.

### 1.3 Tooltip Usability & Flashing
- The existing implementation relied on browser native `title="..."` attributes, which suffer from a 1000ms–2000ms delay, lack dark glass styling, and render asynchronously with OS window glitches.
- Previous inline floating overlays suffered from "strobe flashing" when sweeping the cursor rapidly across adjacent grid cards.

---

## 2. AppCard Quick Actions Streamlining (A11Y-03)

### 2.1 3-Button Action Catalog
Per Milestone v5.0 decommissioning of the Canvas Studio subsystem, in-card actions are streamlined to **3 core actions**:

| Action | Icon (`lucide`) | Purpose | Behavior | Visibility |
|---|---|---|---|---|
| **1. Cloud Search** | `Icons.Download` (`cloud-download` / `download`) | Search macOSIcons | Focuses/opens Cloud Gallery view with active app selected | Always visible |
| **2. Restore Factory** | `Icons.RotateCcw` (`rotate-ccw`) | 1-Click System Rollback | Restores original native icon via `InjectionService.restoreIcon` | Rendered only if `app.has_custom_icon === true` |
| **3. Reveal in Finder** | `Icons.Folder` / `Icons.ExternalLink` (`folder` / `external-link`) | Native Finder Reveal | Triggers `window.electronAPI.showItemInFolder(app.path)` | Always visible |

### 2.2 Exact Dimension Budget ($\le 80\text{px}$)
- **Squircle Bounds:** $80\text{px} \times 80\text{px}$ (`w-20 h-20`, `rounded-[22.5%]`).
- **Button Size:** $24\text{px} \times 24\text{px}$ (`w-6 h-6`).
- **Button Gap:** $4\text{px}$ (`gap-1`).
- **Padding:** `p-0` (or `px-0.5` horizontal).
- **Flex Layout:** `flex flex-row flex-nowrap shrink-0 items-center justify-center`.
- **Dimension Validation:**
  - **With Custom Icon (3 buttons):**
    $$\text{Width} = (3 \times 24\text{px}) + (2 \times 4\text{px}) = 72\text{px} + 8\text{px} = 80\text{px} \le 80\text{px}$$
  - **With Native Icon (2 buttons, Restore hidden):**
    $$\text{Width} = (2 \times 24\text{px}) + (1 \times 4\text{px}) = 48\text{px} + 4\text{px} = 52\text{px} \le 80\text{px}$$
- **Icon Sizing:** Lucide SVG rendered at `size: 13` or `size: 14` with `strokeWidth: 2`, centered perfectly within the $24\text{px}$ rounded button box (`rounded-md bg-white/15 hover:bg-white text-white hover:text-black transition-all`).

### 2.3 List View Row Actions
In List View mode (or `AppRow.ts` / `AppCard.ts` list mode):
- Actions are placed in the rightmost column as a horizontal flex group (`flex items-center gap-1 shrink-0 flex-nowrap`).
- Buttons use the same 3 actions with $26\text{px} \times 26\text{px}$ or $24\text{px} \times 24\text{px}$ sizing and attached portaled tooltips.

---

## 3. Fixed Body Portal Architecture (`portal.ts`) (A11Y-04)

### 3.1 Portal Singleton (`#portal-root`)
To guarantee complete isolation from container `overflow: hidden`, `overflow-y: auto`, and `contain: paint`, all floating overlays (tooltips, popovers, candidate replacement dropdowns) mount to a dedicated singleton portal container attached directly to `document.body`.

```
document.body
├── div#app (MacShell, Router, Viewports, Cards)
└── div#portal-root (Fixed viewport overlay, z-index: 9999, pointer-events: none)
    ├── div.tooltip (pointer-events: none, position: fixed)
    └── div.popover (pointer-events: auto, position: fixed)
```

### 3.2 Portal Utility API Contract (`src/renderer/src/utils/portal.ts`)

```typescript
export interface PortalOptions {
  id?: string;
  zIndex?: number;
}

export interface PositionOptions {
  placement?: 'top' | 'bottom' | 'left' | 'right';
  align?: 'start' | 'center' | 'end';
  offset?: number;
  flipThresholdTop?: number;
  flipThresholdRight?: number;
  margin?: number;
}

export interface CalculatedPosition {
  top: number;
  left: number;
  placement: 'top' | 'bottom' | 'left' | 'right';
}

/**
 * Returns or lazily creates the #portal-root singleton attached to document.body.
 */
export function getPortalRoot(): HTMLElement;

/**
 * Mounts an element to #portal-root and returns an unmount cleanup function.
 */
export function mountToPortal(element: HTMLElement): () => void;

/**
 * Calculates fixed viewport coordinates with boundary collision detection and auto-flipping.
 */
export function calculatePortalPosition(
  triggerRect: DOMRect,
  elementWidth: number,
  elementHeight: number,
  options?: PositionOptions
): CalculatedPosition;
```

---

## 4. Boundary Collision Detection & Auto-Flipping Engine

### 4.1 Collision & Flipping Rules

```mermaid
flowchart TD
    A["Trigger getBoundingClientRect()"] --> B["Compute Desired Placement (default: top)"]
    B --> C{"triggerRect.top - height - offset < topThreshold (60px)?"}
    C -- Yes --> D["Flip to 'bottom':<br/>top = triggerRect.bottom + offset"]
    C -- No --> E["Keep 'top':<br/>top = triggerRect.top - height - offset"]
    D --> F{"left + width > window.innerWidth - margin (8px)<br/>OR within rightThreshold (120px)?"}
    E --> F
    F -- Yes --> G["Align Right Edge / Clamp:<br/>left = triggerRect.right - width"]
    F -- No --> H["Center Align:<br/>left = triggerRect.left + (triggerRect.width - width)/2"]
    G --> I["Clamp left & top to Viewport Bounds [8px, window.innerWidth - width - 8px]"]
    H --> I
    I --> J["Apply fixed coordinates { top, left, placement }"]
```

### 4.2 Mathematical Calculation Model

1. **Vertical Placement Calculation (Default: `'top'`):**
   ```typescript
   const topThreshold = options?.flipThresholdTop ?? 60; // 60px safe clearance from top
   const offset = options?.offset ?? 6;
   const margin = options?.margin ?? 8;

   let placement = options?.placement ?? 'top';
   let top = 0;

   if (placement === 'top') {
     const spaceAbove = triggerRect.top - offset;
     if (spaceAbove - elementHeight < topThreshold) {
       // Flip to bottom if colliding with top viewport boundary
       placement = 'bottom';
       top = triggerRect.bottom + offset;
     } else {
       top = triggerRect.top - elementHeight - offset;
     }
   } else if (placement === 'bottom') {
     const spaceBelow = window.innerHeight - triggerRect.bottom - offset;
     if (spaceBelow - elementHeight < margin) {
       // Flip to top if colliding with bottom viewport boundary
       placement = 'top';
       top = triggerRect.top - elementHeight - offset;
     } else {
       top = triggerRect.bottom + offset;
     }
   }
   ```

2. **Horizontal Alignment & Right-Edge Collision:**
   ```typescript
   let left = 0;
   const align = options?.align ?? 'center';
   const rightThreshold = options?.flipThresholdRight ?? 120; // 120px safe clearance from right

   if (align === 'center') {
     left = triggerRect.left + (triggerRect.width - elementWidth) / 2;
   } else if (align === 'start') {
     left = triggerRect.left;
   } else if (align === 'end') {
     left = triggerRect.right - elementWidth;
   }

   // Collision check for right boundary
   if (window.innerWidth - triggerRect.right < rightThreshold || left + elementWidth > window.innerWidth - margin) {
     left = Math.min(left, triggerRect.right - elementWidth);
   }

   // Clamp within viewport margins [margin, window.innerWidth - elementWidth - margin]
   left = Math.max(margin, Math.min(left, window.innerWidth - elementWidth - margin));
   top = Math.max(margin, Math.min(top, window.innerHeight - elementHeight - margin));
   ```

3. **Dynamic Viewport Tracking:**
   - Popovers and open tooltips listen for `window.addEventListener('resize', ...)` and `scroll` (with `{ capture: true, passive: true }`) to automatically dismiss or update coordinates if the trigger moves.

---

## 5. Reusable Tooltip Utility (`tooltip.ts`)

### 5.1 Ergonomic Timing Contract
- **150ms Hover Entry Delay:** When hovering over an action button, a 150ms timer is started before mounting the tooltip into `#portal-root`. This eliminates flickering strobe effects when rapidly scrolling or moving the mouse across grid cards.
- **0ms Instantaneous Dismiss:** Moving the mouse off the trigger (`mouseleave`), clicking any button (`mousedown` / `click`), or pressing `Escape` immediately cancels the timer and unmounts the active tooltip from `#portal-root` with zero lag.

### 5.2 Tooltip API Contract (`src/renderer/src/utils/tooltip.ts`)

```typescript
export interface TooltipOptions {
  placement?: 'top' | 'bottom' | 'left' | 'right';
  delay?: number; // default: 150ms
  offset?: number; // default: 6px
  className?: string;
}

/**
 * Attaches a portaled glass tooltip to a trigger element.
 * Returns an unbind cleanup function.
 */
export function attachTooltip(
  trigger: HTMLElement,
  textOrGetter: string | (() => string),
  options?: TooltipOptions
): () => void;
```

### 5.3 Liquid Dark Glass Styling
Tooltips rendered into `#portal-root` use the unified Liquid Dark Glass design system:
```css
.portal-tooltip {
  position: fixed;
  z-index: 9999;
  pointer-events: none;
  padding: 3px 8px;
  border-radius: 6px;
  font-size: 11px;
  font-weight: 500;
  line-height: 1.3;
  color: #f4f4f5; /* zinc-100 */
  background: rgba(24, 24, 27, 0.95); /* zinc-900 / 95 */
  backdrop-filter: blur(12px);
  -webkit-backdrop-filter: blur(12px);
  border: 1px solid rgba(255, 255, 255, 0.15);
  box-shadow: 0 4px 14px rgba(0, 0, 0, 0.4), inset 0 1px 0 rgba(255, 255, 255, 0.1);
  white-space: nowrap;
  animation: fadeIn 0.12s ease-out;
}
```

---

## 6. CSS Containment & Layout Refactoring

### 6.1 Containment Clean-Up
1. **`AppCard.ts`:**
   - Remove `card.style.contain = 'paint layout';`.
   - Cards remain GPU-accelerated and smooth via standard Tailwind transforms (`transition-all duration-200 hover:-translate-y-0.5`).
2. **`tokens.css` (`.doppel-card-interactive`):**
   - Remove `contain: paint layout;` so cards do not trap or distort child bounding coordinates.
3. **`AppGrid.ts` / `AppExplorerView.ts`:**
   - Outer scrollable viewports retain `contain: layout` or overflow momentum properties without clipping portaled tooltips, since tooltips live in `#portal-root` attached to `document.body`.

---

## 7. File Inventory & Modification Scope

| File Path | Action | Description |
|---|---|---|
| `src/renderer/src/utils/portal.ts` | **Create** | Zero-dependency fixed body portal manager, `#portal-root` mounting, collision detection, and coordinate calculation. |
| `src/renderer/src/utils/tooltip.ts` | **Create** | Reusable 150ms delayed tooltip helper mounting to `#portal-root`. |
| `src/renderer/src/components/Explorer/AppCard.ts` | **Modify** | Streamline quick actions to 3 compact buttons ($24\text{px} \times 24\text{px}$, `gap-1`, total $\le 80\text{px}$), remove Studio button, integrate `attachTooltip`, remove `card.style.contain`. |
| `src/renderer/src/styles/tokens.css` | **Modify** | Remove `contain: paint layout` from `.doppel-card-interactive` and `.doppel-card`. |
| `tests/unit/portal.test.ts` | **Create** | Unit tests for `#portal-root` singleton creation, mounting/unmounting, coordinate math, boundary collision flipping, and clamping. |
| `tests/unit/tooltip.test.ts` | **Create** | Unit tests for 150ms delay timing, instantaneous dismiss on mouseleave/click, dynamic content getters, and cleanup. |
| `tests/unit/appCard.test.ts` | **Modify** | Update unit tests to verify 3 compact buttons ($\le 80\text{px}$ bounds), Finder reveal, Cloud search navigation, and conditional restore button visibility. |

---

## 8. Vitest Test Verification Strategy

### 8.1 Unit Test Coverage Areas
1. **`portal.test.ts`:**
   - Verifies that `getPortalRoot()` creates `<div id="portal-root">` with `position: fixed`, `pointer-events: none`, `z-index: 9999`.
   - Verifies `mountToPortal(el)` appends `el` to `#portal-root` and returned unmount function removes it.
   - Verifies `calculatePortalPosition()`:
     - Flips from `top` to `bottom` when `triggerRect.top < 60px`.
     - Flips from `bottom` to `top` when `triggerRect.bottom + height > window.innerHeight - 8px`.
     - Right-aligns when `window.innerWidth - triggerRect.right < 120px`.
     - Clamps coordinates to `[8px, max]`.
2. **`tooltip.test.ts`:**
   - Uses `vi.useFakeTimers()` to verify that the tooltip is **not** rendered at 100ms, but appears at 150ms.
   - Verifies immediate dismiss on `mouseleave` or `mousedown` before or after 150ms.
   - Verifies tooltip element is removed from DOM when trigger is unmounted / cleanup is invoked.
3. **`appCard.test.ts`:**
   - Verifies hover overlay contains exactly 3 action buttons when `has_custom_icon === true` (Search, Restore, Finder) and 2 buttons when `has_custom_icon === false` (Search, Finder).
   - Verifies button dimensions are `w-6 h-6` ($24\text{px} \times 24\text{px}$) with `gap-1` ($4\text{px}$) inside `rounded-[22.5%]`.
   - Verifies clicking Finder reveal triggers `window.electronAPI.showItemInFolder`.
   - Verifies clicking Cloud search navigates to `gallery` view and selects the app.
