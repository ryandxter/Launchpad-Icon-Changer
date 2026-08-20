# Phase 17: 1-Click Injection Engine, Finder Drag-and-Drop & Batch Workbench - Context

**Gathered:** 2026-08-20
**Status:** Ready for planning

<domain>
## Phase Boundary

Provide a rock-solid, non-destructive icon injection workflow supporting 1-click single-app injection, Finder drag-and-drop ingestion, and a batch workbench with queue telemetry and atomic single-restart Dock refresh.

</domain>

<decisions>
## Implementation Decisions

### Injection Safety & Rollback
- **D-01:** Automatic Factory Backup & 1-Click Rollback: Automatically preserve original application icon state before the first custom injection, providing a prominent 1-click "Restore Default Icon" button in card hover menus and inspector panel. — **Reversibility:** costly — Impacts file system backup directory and helper contracts.
- **D-02:** Session History & 1-Click Undo: Track recent icon modifications in an in-memory session stack and display an instant "Undo" button on success toasts. — **Reversibility:** reversible

### Universal Drag-and-Drop Dropzones
- **D-03:** Universal Sandboxed Dropzones: Accept `.app` bundles (opens in studio), `.icns`, `.png`, `.jpg`, and `.svg` files dropped directly onto app cards or canvas. Register global `window.addEventListener('dragover' | 'drop', preventDefault)` to prevent Chromium window navigation, resolving native paths securely via `webUtils.getPathForFile` in the preload bridge. — **Reversibility:** reversible

### Batch Workbench Engine
- **D-04:** Smart Community Auto-Match: Batch Workbench matches selected applications against macOSIcons.com community API, displaying a side-by-side preview grid before triggering bulk replacement. — **Reversibility:** reversible
- **D-05:** Atomic Single Dock Restart: All intermediate batch items inject with `refresh: false` to write icon attributes silently without triggering system dock restarts, followed by exactly ONE atomic `killall Dock` upon batch completion to eliminate Window Server crash loops. — **Reversibility:** one-way — Prevents macOS Dock corruption.
- **D-06:** Resilient Queue Telemetry: Sequential processing queue displaying real-time progress (`X/N completed`), continuing automatically if an individual app fails, and presenting a final batch summary toast. — **Reversibility:** reversible

### Claude's Discretion
- Batch queue concurrency (e.g. parallel downloads of community icons before sequential native injection).
- Exact timeout duration for individual app injection operations (default 5000ms).

</decisions>

<canonical_refs>
## Canonical References

**Downstream agents MUST read these before planning or implementing.**

### Injection & Safety Specifications
- `.planning/research/PITFALLS.md` §4 — Sandboxed Drag-and-Drop Navigation Swallowing
- `.planning/research/PITFALLS.md` §6 — Sequential Dock & Launchpad Cache Thrashing During Batch Injections
- `.planning/research/FEATURES.md` §Table Stakes & Differentiators (1-Click Injection & Batch Engine)
- `.planning/REQUIREMENTS.md` §Icon Injection & Batch Workbench — Requirements `INJC-01`, `INJC-02`, `INJC-03`

</canonical_refs>

<code_context>
## Existing Code Insights

### Reusable Assets
- `src/renderer/src/api/injectApi.ts`: Native Cocoa helper bridge endpoints for injection, restore, and dock refresh.
- `src/renderer/src/api/macosiconsApi.ts`: Community API client for auto-matching.
- `src/renderer/src/stores/appStore.ts`: `$selectedAppPaths`, `$batchProgress` stores.

### Integration Points
- `src/preload/index.ts`: `webUtils.getPathForFile` native path resolver.
- Python Backend / Swift Mach-O Helper: `launchpad_helper` native Cocoa icon applier.

</code_context>

<specifics>
## Specific Ideas

- Make 1-click icon injection effortless and foolproof: drop, preview, 1-click apply, or batch auto-match with 1-click restore peace of mind.

</specifics>

<deferred>
## Deferred Ideas

- None — discussion stayed within phase scope.

</deferred>

---

*Phase: 17-1-Click Injection Engine, Finder Drag-and-Drop & Batch Workbench*
*Context gathered: 2026-08-20*
