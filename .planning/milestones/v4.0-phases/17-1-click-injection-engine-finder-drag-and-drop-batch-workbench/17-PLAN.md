---
phase: 17-1-click-injection-engine-finder-drag-and-drop-batch-workbench
plan: 17-PLAN
title: 1-Click Injection Engine, Finder Drag-and-Drop & Batch Workbench
status: planned
wave: 3
dependencies:
  - 14-PLAN
  - 15-PLAN
  - 16-PLAN
requirements:
  - INJC-01
  - INJC-02
  - INJC-03
decisions:
  - D-01
  - D-02
  - D-03
  - D-04
  - D-05
  - D-06
files_to_modify:
  - src/renderer/src/types/app.ts
  - src/renderer/src/stores/appStore.ts
  - src/renderer/src/components/Explorer/AppCard.ts
  - src/renderer/src/components/Studio/SquircleCanvas.ts
  - src/renderer/src/components/Studio/CanvasToolbar.ts
  - src/renderer/src/components/Inspector/AppMetaInspector.ts
  - src/renderer/src/components/Explorer/FloatingBatchBar.ts
  - src/renderer/src/components/Shell/AppContainer.ts
  - src/renderer/src/components/Views/BatchWorkbenchView.ts
files_to_create:
  - src/renderer/src/stores/injectionHistoryStore.ts
  - src/renderer/src/services/injectionService.ts
  - src/renderer/src/services/batchService.ts
  - src/renderer/src/utils/dragGuard.ts
  - tests/unit/injectionService.test.ts
  - tests/unit/batchService.test.ts
  - tests/unit/batchWorkbenchView.test.ts
---

# Phase 17 Plan: 1-Click Injection Engine, Finder Drag-and-Drop & Batch Workbench

## Objective

Deliver the central operational engine of Launchpad Icon Studio Milestone v4.0. This phase establishes:
1. **1-Click Native Injection Pipeline (`D-01`, `D-02`, `INJC-01`):** Instant, non-destructive application icon replacement via Cocoa `NSWorkspace.setIcon:forFile:` and Mach-O helper `launchpad_helper`. Includes optimistic `$apps` store updates, automatic factory backup preservation (`~/.mac_icon_backups/<bundle_id>/original_icon.icns`), in-memory session history tracking (`injectionHistoryStore`), and instant "Undo" toast rollback actions.
2. **Universal Sandboxed Drag-and-Drop Ingestion (`D-03`, `INJC-02`):** Global window navigation prevention guard (`dragGuard.ts`) preventing Chromium page navigation on file drops. Deep integration on `AppCard.ts`, `SquircleCanvas.ts`, and `BatchWorkbenchView.ts` with drag-counter tracking (eliminating child-element flicker), `.drop-highlight` double-bezel glow ring (`ring-2 ring-primary ring-offset-2 ring-offset-zinc-950 scale-[1.02]`), and native sandboxed path resolution via `webUtils.getPathForFile()`. Supports direct ingestion of `.icns`, `.png`, `.jpg`, `.svg`, and `.app` bundles.
3. **Resilient Batch Auto-Match & Queue Engine (`D-04`, `D-05`, `D-06`, `INJC-03`):** High-performance `batchService.ts` orchestrating parallel community icon lookups against macOSIcons API (chunk size 4 via `Promise.allSettled`), sequential filesystem writes with `refresh: false` (50ms throttle, 5000ms timeout per app, resilient continuation on individual app errors), `AbortController` cancellation, and exactly ONE atomic `refreshDockApi()` call on batch completion to prevent macOS Window Server crash loops (Pitfall 6).
4. **Full Interactive Batch Workbench View (`D-04`, `INJC-03`):** Rich side-by-side comparison table (Current System State vs Candidate Match Preview), live candidate thumbnails, author metadata, per-item status chips (`Matched`, `Searching...`, `Not Found`, `Injected`, `Error`, `Skipped`), swap match popover with alternative community hits, skip toggling, sticky batch control bar with real-time queue telemetry, and empty-state dropzone.
5. **Comprehensive Vitest Unit Test Suites:** 100% green test coverage for injection service, session history rollback, batch engine concurrency, cancellation, and workbench view rendering.

---

## Requirements & Implementation Decisions Covered

| ID | Type | Description | File Targets |
|---|---|---|---|
| **`INJC-01`** | Req | 1-Click icon injection engine targeting individual applications with instant system icon cache refresh and 1-click original factory icon rollback. | [`injectionService.ts`](file:///Users/chiio/VSCode/launchpad-ico/src/renderer/src/services/injectionService.ts)<br>[`injectionHistoryStore.ts`](file:///Users/chiio/VSCode/launchpad-ico/src/renderer/src/stores/injectionHistoryStore.ts)<br>[`injectApi.ts`](file:///Users/chiio/VSCode/launchpad-ico/src/renderer/src/api/injectApi.ts) |
| **`INJC-02`** | Req | Sandboxed Finder drag-and-drop ingestion with global navigation prevention, supporting direct drop of `.icns`, `.png`, `.jpg`, `.svg`, and `.app` bundles via `webUtils.getPathForFile`. | [`dragGuard.ts`](file:///Users/chiio/VSCode/launchpad-ico/src/renderer/src/utils/dragGuard.ts)<br>[`AppCard.ts`](file:///Users/chiio/VSCode/launchpad-ico/src/renderer/src/components/Explorer/AppCard.ts)<br>[`SquircleCanvas.ts`](file:///Users/chiio/VSCode/launchpad-ico/src/renderer/src/components/Studio/SquircleCanvas.ts) |
| **`INJC-03`** | Req | Batch Workbench supporting multi-app selection, automatic community icon matching, bulk injection queue with progress telemetry, and single atomic Dock restart to prevent Window Server thrashing. | [`batchService.ts`](file:///Users/chiio/VSCode/launchpad-ico/src/renderer/src/services/batchService.ts)<br>[`BatchWorkbenchView.ts`](file:///Users/chiio/VSCode/launchpad-ico/src/renderer/src/components/Views/BatchWorkbenchView.ts)<br>[`FloatingBatchBar.ts`](file:///Users/chiio/VSCode/launchpad-ico/src/renderer/src/components/Explorer/FloatingBatchBar.ts) |
| **`D-01`** | Dec | Automatic Factory Backup & 1-Click Rollback: Preserve original app icon state before first custom injection; provide prominent 1-click "Restore Default Icon" button in card hover menus and inspector panel. | [`injectionService.ts`](file:///Users/chiio/VSCode/launchpad-ico/src/renderer/src/services/injectionService.ts)<br>[`AppCard.ts`](file:///Users/chiio/VSCode/launchpad-ico/src/renderer/src/components/Explorer/AppCard.ts)<br>[`AppMetaInspector.ts`](file:///Users/chiio/VSCode/launchpad-ico/src/renderer/src/components/Inspector/AppMetaInspector.ts) |
| **`D-02`** | Dec | Session History & 1-Click Undo: Track recent icon modifications in an in-memory session stack and display an instant "Undo" button on success toasts. | [`injectionHistoryStore.ts`](file:///Users/chiio/VSCode/launchpad-ico/src/renderer/src/stores/injectionHistoryStore.ts)<br>[`ToastSystem.ts`](file:///Users/chiio/VSCode/launchpad-ico/src/renderer/src/components/Feedback/ToastSystem.ts) |
| **`D-03`** | Dec | Universal Sandboxed Dropzones: Accept `.app` bundles, `.icns`, `.png`, `.jpg`, and `.svg` files directly on app cards or canvas. Register global `dragover`/`drop` preventDefault, resolving native paths securely via `webUtils.getPathForFile`. | [`dragGuard.ts`](file:///Users/chiio/VSCode/launchpad-ico/src/renderer/src/utils/dragGuard.ts)<br>[`AppCard.ts`](file:///Users/chiio/VSCode/launchpad-ico/src/renderer/src/components/Explorer/AppCard.ts)<br>[`SquircleCanvas.ts`](file:///Users/chiio/VSCode/launchpad-ico/src/renderer/src/components/Studio/SquircleCanvas.ts) |
| **`D-04`** | Dec | Smart Community Auto-Match: Batch Workbench matches selected applications against macOSIcons.com community API, displaying a side-by-side preview grid before triggering bulk replacement. | [`batchService.ts`](file:///Users/chiio/VSCode/launchpad-ico/src/renderer/src/services/batchService.ts)<br>[`BatchWorkbenchView.ts`](file:///Users/chiio/VSCode/launchpad-ico/src/renderer/src/components/Views/BatchWorkbenchView.ts) |
| **`D-05`** | Dec | Atomic Single Dock Restart: All intermediate batch items inject with `refresh: false` silently, followed by exactly ONE atomic `refreshDockApi()` upon batch completion to eliminate Window Server crash loops. | [`batchService.ts`](file:///Users/chiio/VSCode/launchpad-ico/src/renderer/src/services/batchService.ts) |
| **`D-06`** | Dec | Resilient Queue Telemetry: Sequential processing queue displaying real-time progress (`X/N completed`, percentage), continuing automatically if an individual app fails (5000ms timeout), and presenting final summary toast. | [`batchService.ts`](file:///Users/chiio/VSCode/launchpad-ico/src/renderer/src/services/batchService.ts)<br>[`appStore.ts`](file:///Users/chiio/VSCode/launchpad-ico/src/renderer/src/stores/appStore.ts) |

---

## Waves & Task Breakdown

```mermaid
graph TD
  subgraph Wave1["Wave 1: Foundation — 1-Click Injection Pipeline & Universal Dropzones"]
    T1["Task 1: Build injectionHistoryStore.ts & injectionService.ts (INJC-01, D-01, D-02)"]
    T2["Task 2: Build dragGuard.ts & Implement Finder Dropzones on AppCard & Canvas (INJC-02, D-03)"]
  end

  subgraph Wave2["Wave 2: Batch Engine & Community Auto-Matching"]
    T3["Task 3: Implement batchService.ts with Chunked Auto-Match & Atomic Dock Restart (INJC-03, D-04, D-05, D-06)"]
    T4["Task 4: Build BatchWorkbenchView.ts Multi-App Comparison Table & Controls (INJC-03, D-04)"]
    T5["Task 5: Connect FloatingBatchBar.ts, CanvasToolbar.ts & AppMetaInspector.ts to Injection Engine"]
  end

  subgraph Wave3["Wave 3: Test Suites & Verification"]
    T6["Task 6: Write Vitest Unit Tests (injectionService, batchService, batchWorkbenchView) & Verify 100% Green"]
  end

  T1 --> T2
  T1 --> T3
  T2 --> T3
  T3 --> T4
  T3 --> T5
  T4 --> T5
  T4 --> T6
  T5 --> T6
```

---

## Detailed Tasks

### Wave 1: Foundation — 1-Click Injection Pipeline & Universal Dropzones

#### Task 1: Build `injectionHistoryStore.ts` and `injectionService.ts` for 1-Click Native Injection Pipeline (`INJC-01`, `D-01`, `D-02`)
- **Files to Create**:
  - [`src/renderer/src/stores/injectionHistoryStore.ts`](file:///Users/chiio/VSCode/launchpad-ico/src/renderer/src/stores/injectionHistoryStore.ts)
  - [`src/renderer/src/services/injectionService.ts`](file:///Users/chiio/VSCode/launchpad-ico/src/renderer/src/services/injectionService.ts)
- **Files to Modify**:
  - [`src/renderer/src/types/app.ts`](file:///Users/chiio/VSCode/launchpad-ico/src/renderer/src/types/app.ts)
- **Target Requirements & Decisions**: `INJC-01`, `D-01`, `D-02`
- **Implementation Details**:
  1. **`app.ts` Type Extensions**:
     ```typescript
     export interface InjectionHistoryEntry {
       id: string;
       appPath: string;
       appName: string;
       bundleId: string;
       previousHasCustomIcon: boolean;
       injectedAt: number;
       source: 'studio' | 'drag-drop' | 'cloud' | 'batch';
     }

     export interface InjectTargetOptions {
       appPath: string;
       appName: string;
       bundleId?: string;
     }

     export interface InjectSourceOptions {
       iconB64?: string;
       iconPath?: string;
       iconUrl?: string;
     }
     ```
  2. **`injectionHistoryStore.ts` (Session History Stack & 1-Click Undo)**:
     - Atom `$injectionHistory = atom<InjectionHistoryEntry[]>([])`.
     - `recordInjection(entry: Omit<InjectionHistoryEntry, 'id' | 'injectedAt'>): void`: Inserts entry at start, capped to 50 items (`slice(0, 50)`).
     - `clearInjectionHistory(): void`: Resets history atom.
     - `undoInjection(appPath: string): Promise<boolean>`:
       - Calls `restoreIconApi(appPath, true)`.
       - On success: Optimistically sets `has_custom_icon: false` on matching `$apps` entries via `setApps()`. Dispatches info toast: "Restored original icon".
       - On failure: Dispatches error toast with backend error message.
  3. **`injectionService.ts` (1-Click Injection Orchestrator & Safety Engine)**:
     - `InjectionService.injectIcon(target: InjectTargetOptions, source: InjectSourceOptions, options?: { refresh?: boolean; sourceName?: 'studio' | 'drag-drop' | 'cloud' | 'batch' }): Promise<{ success: boolean; error?: string }>`:
       - SIP Protection Check: If `target.appPath.startsWith('/System/')` or target category is `'system'`, returns warning `{ success: false, error: 'System Protected Application: macOS System Integrity Protection (SIP) prevents modifying system app icons.' }` and shows warning toast.
       - Optimistic Store Update: Finds target app in `$apps.get()`, records `previousHasCustomIcon = targetApp.has_custom_icon`, and immediately updates `$apps` with `has_custom_icon: true`.
       - Native Bridge Execution: Calls `injectIconApi({ app_path: target.appPath, app_name: target.appName, icon_b64: source.iconB64, icon_path: source.iconPath, icon_url: source.iconUrl, refresh: options?.refresh ?? true })`.
       - On Success:
         - Records history entry via `recordInjection({ appPath: target.appPath, appName: target.appName, bundleId: target.bundleId || '', previousHasCustomIcon, source: options?.sourceName || 'studio' })`.
         - Dispatches success toast with `actionLabel: 'Undo'` and `onAction: () => undoInjection(target.appPath)`.
       - On Failure / Error:
         - Reverts optimistic store state to `previousHasCustomIcon`.
         - Dispatches error toast with failure explanation.
     - `InjectionService.restoreIcon(appPath: string, appName?: string, refresh: boolean = true): Promise<{ success: boolean; error?: string }>`:
       - Calls `restoreIconApi(appPath, refresh)`.
       - Optimistically updates `$apps` setting `has_custom_icon: false`.
       - Dispatches success toast: `Restored ${appName || 'application'} to factory default icon.`
- **Verification**:
  - Verify optimistic updates instantly toggle Custom badge on card and inspector.
  - Verify toast notification displays working `[Undo]` button that calls `restoreIconApi`.
  - Verify SIP system paths are safeguarded from erroneous write attempts.

---

#### Task 2: Build `dragGuard.ts` & Implement Universal Sandboxed Finder Dropzones on `AppCard.ts` and `SquircleCanvas.ts` (`INJC-02`, `D-03`)
- **Files to Create**:
  - [`src/renderer/src/utils/dragGuard.ts`](file:///Users/chiio/VSCode/launchpad-ico/src/renderer/src/utils/dragGuard.ts)
- **Files to Modify**:
  - [`src/renderer/src/components/Explorer/AppCard.ts`](file:///Users/chiio/VSCode/launchpad-ico/src/renderer/src/components/Explorer/AppCard.ts)
  - [`src/renderer/src/components/Studio/SquircleCanvas.ts`](file:///Users/chiio/VSCode/launchpad-ico/src/renderer/src/components/Studio/SquircleCanvas.ts)
  - [`src/renderer/src/components/Shell/AppContainer.ts`](file:///Users/chiio/VSCode/launchpad-ico/src/renderer/src/components/Shell/AppContainer.ts)
- **Target Requirements & Decisions**: `INJC-02`, `D-03`
- **Implementation Details**:
  1. **`dragGuard.ts` (Global Navigation Guard & Dropzone Controller)**:
     - `initGlobalDragGuard(): () => void`: Registers `window.addEventListener('dragover', preventDefault)` and `window.addEventListener('drop', preventDefault)` to eliminate Chromium page navigation (Pitfall 4).
     - `class DropzoneController`: Implements drag counter tracking (`dragEnterCount`) to eliminate hover flickering on nested child elements.
       - Methods: `attach(element: HTMLElement, onDrop: (file: File, nativePath: string) => void, onHighlightChange?: (isHighlighted: boolean) => void): () => void`.
       - Handles `dragenter`, `dragleave`, `dragover` (`dropEffect = 'copy'`), and `drop`.
       - Resolves native path securely via `window.electronAPI?.getPathForFile(file) || ''`.
  2. **`AppCard.ts` Direct Dropzone Integration**:
     - Attach `DropzoneController` to `this.cardElement`.
     - Visual State on Drag: Adds `.drop-highlight` class (`ring-2 ring-primary ring-offset-2 ring-offset-zinc-950 scale-[1.02] shadow-2xl transition-all duration-150`).
     - Drop Handling:
       - File type validation: Supports `.png`, `.jpg`, `.jpeg`, `.svg`, `.icns`, and `.app` bundles.
       - If image file (`.png`, `.jpg`, `.svg`, `.icns`):
         - Reads file as Data URL via `FileReader`.
         - Calls `InjectionService.injectIcon({ appPath: this.app.path, appName: this.app.name, bundleId: this.app.bundle_id }, { iconB64: dataUrl, iconPath: nativePath }, { refresh: true, sourceName: 'drag-drop' })`.
       - If `.app` bundle: Selects application card or switches to App Explorer selection.
  3. **`SquircleCanvas.ts` Universal Drop Handling**:
     - Update drop handler to use `window.electronAPI?.getPathForFile(file)` for native path resolution.
     - Supports `.png`, `.jpg`, `.svg`, `.icns`, and `.app` bundles:
       - If `.app` bundle: queries `/api/icon?path=${encodeURIComponent(nativePath)}` to extract current icon into studio canvas.
       - If image / `.icns`: reads Data URL and calls `setCustomImage(dataUrl, img)`.
  4. **`AppContainer.ts` Lifecycle Hook**:
     - Invokes `initGlobalDragGuard()` during shell initialization and cleans up on `destroy()`.
- **Verification**:
  - Test dragging image file over `AppCard` adds `.drop-highlight` without child element flicker.
  - Test dropping image file directly onto `AppCard` triggers 1-click injection and displays Undo toast.
  - Test dropping file on empty window space does NOT navigate Chromium away from the application.

---

### Wave 2: Batch Engine & Community Auto-Matching

#### Task 3: Implement `batchService.ts` with Parallel Auto-Matching, Queue Telemetry, Timeout Safeguards, and Atomic Single Dock Restart (`INJC-03`, `D-04`, `D-05`, `D-06`)
- **Files to Create**:
  - [`src/renderer/src/services/batchService.ts`](file:///Users/chiio/VSCode/launchpad-ico/src/renderer/src/services/batchService.ts)
- **Files to Modify**:
  - [`src/renderer/src/types/app.ts`](file:///Users/chiio/VSCode/launchpad-ico/src/renderer/src/types/app.ts)
  - [`src/renderer/src/stores/appStore.ts`](file:///Users/chiio/VSCode/launchpad-ico/src/renderer/src/stores/appStore.ts)
- **Target Requirements & Decisions**: `INJC-03`, `D-04`, `D-05`, `D-06`
- **Implementation Details**:
  1. **`app.ts` Type Extensions**:
     ```typescript
     export type BatchItemStatus = 'idle' | 'searching' | 'matched' | 'not_found' | 'injected' | 'error' | 'skipped';

     export interface BatchCandidateRow {
       app: MacApp;
       matchStatus: BatchItemStatus;
       matchedHit: MacosiconHit | null;
       customIconDataUrl?: string;
       errorMessage?: string;
       isSkipped: boolean;
     }
     ```
  2. **`batchService.ts` Engine Architecture**:
     - `public static isRunning(): boolean`: Returns active status of batch operation.
     - `public static cancel(): void`: Invokes `this.abortController?.abort()`, resets controller, and notifies store.
     - `public static async autoMatchApps(apps: MacApp[], onProgress?: (index: number, total: number, row: BatchCandidateRow) => void): Promise<BatchCandidateRow[]>`:
       - Initializes candidate rows with `matchStatus: 'idle'`, `isSkipped: false`.
       - Processes apps in parallel chunks of 4 (`CHUNK_SIZE = 4`) using `searchMacosiconsApi(app.name)`.
       - On match found: sets `row.matchedHit = hits[0]`, `row.matchStatus = 'matched'`.
       - On no match / failure: sets `row.matchStatus = 'not_found'`.
       - Emits `onProgress(current, total, row)`.
     - `public static async executeBatch(items: BatchCandidateRow[], options?: { studioDataUrl?: string }): Promise<{ successCount: number; failedCount: number }>`:
       - Instantiates `AbortController`.
       - Filters eligible active rows: `!item.isSkipped && (item.matchedHit || options?.studioDataUrl || item.customIconDataUrl)`.
       - Dispatches `updateBatchProgress({ total: activeItems.length, current: 0, successCount: 0, failedCount: 0, isProcessing: true, currentAppName: 'Starting batch queue...' })`.
       - Sequential Queue Execution Loop:
         - Checks `signal.aborted`.
         - Updates telemetry: `current: i + 1, currentAppName: item.app.name`.
         - Dispatches injection payload with `refresh: false` (CRITICAL: silent write without dock restart!).
         - Wraps `injectIconApi()` in a 5000ms timeout via `Promise.race([injectIconApi(payload), timeoutPromise(5000)])`.
         - On success: marks `item.matchStatus = 'injected'`, increments `success`.
         - On timeout or error: marks `item.matchStatus = 'error'`, records `item.errorMessage`, increments `failed`.
         - Updates batch progress counts and awaits a 50ms settling delay between apps.
       - Atomic Dock Restart Step (`D-05`):
         - If `success > 0`: updates progress label to "Finalizing Dock & Launchpad caches..." and executes exactly ONE call to `refreshDockApi()`.
       - Teardown:
         - Resets `abortController = null`.
         - Updates `$batchProgress` with `isProcessing: false`.
         - Refreshes app list via `loadApps()`.
         - Dispatches final summary toast: `Updated ${success} apps (${failed} failed).`
     - `public static async executeBatchRestore(apps: MacApp[]): Promise<{ successCount: number; failedCount: number }>`:
       - Sequentially restores selected apps with `refresh: false` and triggers 1 atomic `refreshDockApi()` upon completion.
- **Verification**:
  - Verify chunked parallel matching completes across 10 apps in under 2 seconds.
  - Verify intermediate injections pass `refresh: false`.
  - Verify exactly 1 call to `refreshDockApi()` executes after batch completion.
  - Verify clicking cancel stops queue execution cleanly.

---

#### Task 4: Build Full `BatchWorkbenchView.ts` Multi-App Comparison Table & Interactive Batch Controls (`INJC-03`, `D-04`)
- **Files to Modify**:
  - [`src/renderer/src/components/Views/BatchWorkbenchView.ts`](file:///Users/chiio/VSCode/launchpad-ico/src/renderer/src/components/Views/BatchWorkbenchView.ts)
- **Target Requirements & Decisions**: `INJC-03`, `D-04`, `D-05`, `D-06`
- **Implementation Details**:
  1. **Component Shell & Container**:
     - Extend `BaseComponent`.
     - Container `#view-batch-workbench`: `w-full h-full flex flex-col min-h-0 min-w-0 p-3 md:p-5 overflow-hidden select-none`.
     - Inner card: `bg-glass-bg backdrop-blur-[40px] border border-glass-border rounded-xl h-full flex flex-col p-4 md:p-6 overflow-hidden`.
  2. **Sticky Header Toolbar**:
     - Title area with `layers` icon in primary matcha green, "Batch Workbench", subtitle, and selection count pill badge.
     - Action Strip:
       - `Deselect All` (`btn-secondary`): calls `deselectAll()`.
       - `Auto-Match Community` (`btn-primary`): triggers `this.handleAutoMatch()`.
       - `Apply Studio Artwork` (`btn-secondary`): takes current studio canvas PNG and applies to candidate previews.
       - `Inject All Matched` (`btn-accent`): executes `BatchService.executeBatch()`.
  3. **Queue Telemetry Progress Banner (`#batch-view-progress`)**:
     - Top row: Animated pulse dot, status text ("Injecting 4/12: Slack.app...", "Restarting macOS Dock..."), percentage indicator, and `[Cancel Batch]` button.
     - Progress track and glowing matcha progress bar (`shadow-[0_0_12px_rgba(34,197,94,0.5)]`).
     - Reactively syncs with `$batchProgress` store.
  4. **Side-by-Side Comparison Multi-App Table (`#batch-table`)**:
     - Headers: `Target App` (left) | `Transfer` (center) | `Candidate Match` (right) | `Status` | `Actions`.
     - Rows (`.batch-row`):
       - Target App: 40px squircle preview, app name, bundle ID, Custom/Native badge.
       - Center indicator: `arrow_forward` in primary green.
       - Candidate Match: 40px squircle preview of matched community icon or studio artwork, title, author / dimensions ("by ryandxter • 1024×1024").
       - Status Pill:
         - `Matched` (`bg-emerald-500/15 text-emerald-400 border-emerald-500/25`).
         - `Searching...` (`bg-sky-500/15 text-sky-400 border-sky-500/25 animate-pulse`).
         - `Not Found` (`bg-amber-500/15 text-amber-400 border-amber-500/25`).
         - `Injected` (`bg-emerald-400/20 text-emerald-300 ring-1 ring-emerald-500/40`).
         - `Error` (`bg-red-500/15 text-red-400 border-red-500/25`).
         - `Skipped` (`bg-zinc-800 text-zinc-500 border-white/5 opacity-50`).
       - Action Tools:
         - `Swap Match` (`swap_horiz`): Opens popover allowing user to pick alternative community hits for this app.
         - `Skip / Include` (`visibility_off` / `visibility`): Toggles `row.isSkipped` state.
         - `Remove` (`close`): Calls `toggleAppSelection(appPath)`.
  5. **Empty State & Universal Dropzone**:
     - When `$selectedCount === 0`: displays empty state with dashed double-bezel dropzone and "Browse App Explorer (⌘1)" action.
     - Drag-and-drop support: Dropping `.app` bundles onto the Workbench adds them to `$selectedAppPaths` and auto-matches candidates.
- **Verification**:
  - Test selecting 5 apps and entering Batch Workbench shows 5 comparison rows.
  - Test clicking "Auto-Match Community" updates rows to `searching` then `matched` with high-res thumbnails.
  - Test toggling "Skip" dims the row and excludes it from the batch queue.
  - Test clicking "Inject All Matched" runs queue with active progress bar and single dock restart.

---

#### Task 5: Connect `FloatingBatchBar.ts`, `CanvasToolbar.ts`, and `AppMetaInspector.ts` to Injection Engine
- **Files to Modify**:
  - [`src/renderer/src/components/Explorer/FloatingBatchBar.ts`](file:///Users/chiio/VSCode/launchpad-ico/src/renderer/src/components/Explorer/FloatingBatchBar.ts)
  - [`src/renderer/src/components/Studio/CanvasToolbar.ts`](file:///Users/chiio/VSCode/launchpad-ico/src/renderer/src/components/Studio/CanvasToolbar.ts)
  - [`src/renderer/src/components/Inspector/AppMetaInspector.ts`](file:///Users/chiio/VSCode/launchpad-ico/src/renderer/src/components/Inspector/AppMetaInspector.ts)
- **Target Requirements & Decisions**: `INJC-01`, `INJC-03`, `D-01`, `D-05`
- **Implementation Details**:
  1. **`FloatingBatchBar.ts`**:
     - Update "Auto-Match" button to route directly to `BatchService.executeBatch` or transition to `BatchWorkbenchView`.
     - Update "Restore" button to use `BatchService.executeBatchRestore` with atomic dock restart.
     - Update "Workbench" button to call `setActiveView('batch')`.
  2. **`CanvasToolbar.ts`**:
     - Update "Inject to App" button to use `InjectionService.injectIcon({ appPath: selectedApp.path, appName: selectedApp.name, bundleId: selectedApp.bundle_id }, { iconB64: canvasDataUrl }, { refresh: true, sourceName: 'studio' })`.
     - Retain zero-lag optimistic UI update and instant Undo toast.
  3. **`AppMetaInspector.ts`**:
     - Update "Restore Original Icon" button to call `InjectionService.restoreIcon(selectedApp.path, selectedApp.name, true)`.
- **Verification**:
  - Test CanvasToolbar "Inject to App" updates card and displays Undo toast.
  - Test AppMetaInspector "Restore Original Icon" reverts custom icon state.
  - Test FloatingBatchBar batch actions execute smoothly.

---

### Wave 3: Test Suites & Verification

#### Task 6: Write Vitest Unit Tests (`tests/unit/injectionService.test.ts`, `tests/unit/batchService.test.ts`, `tests/unit/batchWorkbenchView.test.ts`) & Verify 100% Green
- **Files to Create**:
  - [`tests/unit/injectionService.test.ts`](file:///Users/chiio/VSCode/launchpad-ico/tests/unit/injectionService.test.ts)
  - [`tests/unit/batchService.test.ts`](file:///Users/chiio/VSCode/launchpad-ico/tests/unit/batchService.test.ts)
  - [`tests/unit/batchWorkbenchView.test.ts`](file:///Users/chiio/VSCode/launchpad-ico/tests/unit/batchWorkbenchView.test.ts)
- **Target Requirements & Decisions**: `INJC-01`–`INJC-03`, `D-01`–`D-06`
- **Implementation Details**:
  1. **`tests/unit/injectionService.test.ts`**:
     - Test 1-click icon injection with optimistic store mutation (`has_custom_icon: true`).
     - Test session history recording in `$injectionHistory` store (verifying entry metadata and 50-item cap).
     - Test undo injection rollback: calls `restoreIconApi`, reverts `$apps` store state to `has_custom_icon: false`.
     - Test SIP protection guard: blocks `/System/Applications` paths and issues clear warning toast without calling native helper.
     - Test error rollback: reverts optimistic store update when API returns an error.
  2. **`tests/unit/batchService.test.ts`**:
     - Test `autoMatchApps`: verifies chunked parallel macOSIcons lookup (chunk size 4) and candidate row generation.
     - Test `executeBatch`: verifies all intermediate injections call `injectIconApi` with `refresh: false`.
     - Test atomic Dock restart: verifies exactly ONE call to `refreshDockApi()` occurs after batch completion.
     - Test timeout resilience: verifies 5000ms timeout flags individual app as error without stopping queue execution.
     - Test cancellation: verifies `BatchService.cancel()` triggers `AbortController.abort()` and halts remaining queue items.
     - Test `executeBatchRestore`: verifies sequential restore with single atomic dock restart.
  3. **`tests/unit/batchWorkbenchView.test.ts`**:
     - Test `BatchWorkbenchView` inherits from `BaseComponent`.
     - Test comparison table rendering for selected applications (showing left target app, center arrow, right candidate match).
     - Test empty state dropzone when `$selectedAppPaths` is empty.
     - Test progress bar and telemetry synchronization with `$batchProgress`.
     - Test row skip toggling and candidate swap actions.
     - Test clean unmounting and subscription cleanup on `destroy()`.
  4. **Run Full Test Suite**:
     - Execute `npm test -- --run` and verify 100% pass across all 40+ test files (0 failures).
- **Verification**:
  - All unit tests pass with zero console errors or uncaught rejections.

---

## Test & Quality Assurance Strategy

```
┌─────────────────────────────────────────────────────────────────────────────┐
│  Phase 17 Test Verification Matrix                                          │
├──────────────────────────┬──────────────────────────────────────────────────┤
│ injectionService.test.ts │ 1-Click injection, session history, undo & SIP   │
│ batchService.test.ts     │ Parallel auto-matching, queue & atomic Dock flush│
│ batchWorkbenchView.test  │ Comparison table, candidate preview & telemetry  │
│ appCard.test.ts          │ Drag-and-drop ingestion & .drop-highlight glow   │
│ full test suite          │ npm test (all 40+ unit test files green)         │
└──────────────────────────┴──────────────────────────────────────────────────┘
```

---

## Pitfall Prevention Checklist

- [x] **No Sandboxed Drag-and-Drop Page Navigation (Pitfall 4):** Global `dragover`/`drop` preventDefault in `dragGuard.ts` prevents Electron from replacing UI with raw file.
- [x] **Sandboxed Path Resolution (Pitfall 4):** `window.electronAPI.getPathForFile(file)` resolves native filesystem paths for backend injection.
- [x] **No Sequential Dock Crash Loops (Pitfall 6):** Intermediate batch items pass `refresh: false`; exactly ONE atomic `refreshDockApi()` executes on batch completion.
- [x] **No Base64 Floods during Batch Queue (Pitfall 7):** Studio canvas Data URL generated once and distributed to selected apps rather than serialized per tick.
- [x] **No Zombie Event Subscriptions (Pitfall 5):** `BatchWorkbenchView` and all components inherit from `BaseComponent` and unregister Nanostores subscriptions on `destroy()`.
- [x] **SIP System Integrity Safeguards:** System app paths are checked to prevent permission crashes or system corruption.
