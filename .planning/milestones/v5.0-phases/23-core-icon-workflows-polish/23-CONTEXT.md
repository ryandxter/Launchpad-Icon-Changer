# Phase 23: Core Icon Workflows & Community Polish — Context & Implementation Decisions

## Domain Boundary
Polish and harden the primary value drivers of the application:
1. **App Explorer**: 1-Click single-app icon replacement, Finder drag-and-drop, instant 5-second undo toast, 150ms debounced Fuse.js fuzzy search, and status filter pills.
2. **Batch Workbench**: Multi-app selection (`Set<string>`), parallel community auto-matching from macosicons.com, candidate replacement preview rows, row swapping popovers, skip toggles, and single atomic Dock restart on completion.
3. **macOSIcons Cloud Gallery**: 10,000+ community icon catalog with 3 tabs (All, Popular, Recent), high-DPI `.icns` priority downloading, and LRU disk cache.
4. **Launchpad SQLite Doctor**: Interactive diagnostic scorecard with targeted actions (Purge Icon Cache, Clean Ghost Records, Reset Launchpad Layout).

---

## Locked Implementation Decisions

### 1. 1-Click Icon Injection & Undo Flow
- **Decision:** Execute icon injection immediately without blocking confirmation modals. Present a sleek floating toast with an instant "Undo" button (5-second timeout) for frictionless rollback.

### 2. Batch Workbench Auto-Matching
- **Decision:** When multiple apps are selected and sent to the Workbench, immediately run parallel background queries to macosicons.com for best matching icons. Display preview cards with confidence scores and allow 1-click candidate replacement or row skipping.

### 3. Atomic Dock Restart for Batch Runs
- **Decision:** During batch execution, suppress per-icon Dock restarts and execute a single atomic `killall Dock` / `touch /Applications` at the completion of the entire batch queue. Prevents visual flickering and preserves desktop stability.

### 4. High-DPI ICNS Asset Pipeline & Local Disk Cache
- **Decision:** Download full multi-DPI `.icns` packages (supporting 512×512 @2x / 1024×1024 Retina) from macosicons.com. Store temporary assets in `~/.cache/launchpad-ico/` with an exit hook that purges old session binaries.

### 5. Cloud Gallery Discovery & Filtering
- **Decision:** Provide 3 primary filter tabs:
  - **All Icons**
  - **Popular** (sorted by download count and community upvotes)
  - **Recent** (newest uploads)
  With hardware-accelerated infinite scrolling.

### 6. Launchpad Doctor Diagnostic Scorecard
- **Decision:** Render an interactive health scorecard showing:
  - Orphaned / Ghost Launchpad SQLite records
  - System QuickLook & IconServices cache size
  - Launchpad database schema status
  With 3 dedicated fix buttons:
  1. **Purge Icon Cache**
  2. **Clean Ghost Records**
  3. **Reset Launchpad Layout**

---

## Canonical References
- `src/renderer/src/components/Views/AppExplorerView.ts` — Single-app workflow
- `src/renderer/src/components/Views/BatchWorkbenchView.ts` — Batch workflow
- `src/renderer/src/components/Views/MacosiconsGallery.ts` — Cloud gallery
- `src/renderer/src/components/Modals/DoctorModal.ts` — SQLite doctor
- `src/renderer/src/stores/toastStore.ts` — Undo toast manager
- `core/mac_utils.py` & `core/bridge.py` — Native Cocoa and Launchpad APIs
