# Phase 22: Contextual Hover Action Menus & Fixed Body Portals — Summary

**Phase**: 22-hover-actions-floating-portals  
**Completed**: 2026-08-20  
**Requirements Covered**: `A11Y-03`, `A11Y-04`  
**Decisions Enacted**: `D-01`, `D-02`, `D-03`, `D-04`, `D-05`, `D-06`  
**Test Status**: 40/40 test suites passing (243/243 unit tests), 0 typecheck errors.

---

## 1. Executive Summary

Phase 22 successfully eliminated hover action menu wrapping, clipping, and overflow boundary cutoffs across `AppCard` (in both Grid and List modes) and candidate replacement popovers by:
1. **Streamlining In-Card Quick Actions (`A11Y-03`, `D-01`):** Redesigning the squircle hover overlay into exactly 3 compact icon buttons ($24\text{px} \times 24\text{px}$ each with $4\text{px}$ gap, total width $\le 80\text{px}$ with `flex-nowrap`), completely eliminating button squishing, wrapping, and corner clipping inside 80px squircle containers.
2. **Fixed Body Portal Architecture (`A11Y-04`, `D-02`, `D-03`):** Implementing a zero-dependency fixed body portal manager (`#portal-root` attached to `document.body`) with dynamic `getBoundingClientRect()` collision detection and auto-flipping (top/bottom flip at 60px threshold, right-alignment at 120px threshold, coordinate viewport clamping).
3. **Reusable Portaled Glass Tooltip Engine (`D-05`):** Providing an ergonomic tooltip utility (`attachTooltip`) with 150ms hover entry delay (eliminating strobe flashing during fast mouse sweeps), instant 0ms dismissal on mouseleave/click/Escape, and Liquid Dark Glass styling.
4. **Containment Clean-Up (`A11Y-04`, `D-04`):** Removing `contain: paint layout` from interactive card elements (`AppCard.ts`, `AppGrid.ts`, `tokens.css`) to prevent clipping of focus rings, active glows, and tooltips.
5. **Batch Workbench Popover Portaling (`D-06`):** Mounting candidate icon replacement popovers and contextual tooltips into `#portal-root` with viewport boundary collision protection and Escape-key dismiss.

---

## 2. Key Changes & File Inventory

### Created Files
- `src/renderer/src/utils/portal.ts`: Fixed body portal manager (`getPortalRoot`, `mountToPortal`, `calculatePortalPosition` collision & flipping engine).
- `src/renderer/src/utils/tooltip.ts`: Reusable 150ms delayed tooltip helper with instant dismiss on mouseleave, click, scroll, and Escape.
- `tests/unit/portal.test.ts`: 11 unit tests covering `#portal-root` lifecycle, mounting/unmounting, auto-flipping math, boundary clearance, and coordinate clamping.
- `tests/unit/tooltip.test.ts`: 8 unit tests covering 150ms delay, mouseleave cancellation, click/Escape dismiss, dynamic getters, and cleanup.

### Modified Files
- `src/renderer/src/components/Explorer/AppCard.ts`: Streamlined in-card quick actions to 3 compact buttons ($24\text{px} \times 24\text{px}$, `gap-1`, $\le 80\text{px}$ width), decommissioned Studio action, removed `card.style.contain`, integrated `attachTooltip`, and cleaned up listeners in `destroy()`.
- `src/renderer/src/components/Explorer/AppGrid.ts`: Removed `gridContainer.style.contain = 'paint layout'`.
- `src/renderer/src/components/Views/BatchWorkbenchView.ts`: Mounted candidate replacement swap modal to `#portal-root` via `mountToPortal`, attached portaled tooltips to header and row action buttons, added Escape listener and full `destroy()` cleanup.
- `src/renderer/src/styles/tokens.css`: Removed `contain: paint layout` from `.doppel-card` and `.doppel-card-interactive`.
- `tests/unit/appCard.test.ts`: Updated unit test suite with tests for 3-button streamlined overlay, restore action trigger, Finder reveal, Cloud gallery navigation, and containment removal.
- `tests/unit/tokens.test.ts`: Updated containment assertion to reflect removal of `contain: paint layout` on cards.

---

## 3. Verification & Test Output

```bash
# Unit test verification
npm test
# Result: 40 test files passed (243 tests passed)

# TypeScript compilation
npm run typecheck
# Result: tsc --noEmit passed with 0 errors
```
