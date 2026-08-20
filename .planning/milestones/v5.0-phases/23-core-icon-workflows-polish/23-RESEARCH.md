# Phase 23: Core Icon Workflows & Community Integration Polish — Technical Research & Implementation Blueprint

**Phase Directory:** `/Users/chiio/VSCode/launchpad-ico/.planning/phases/23-core-icon-workflows-polish`  
**Execution Context:** Milestone v5.0 (Streamlined Icon Manager & Desktop Accessibility Overhaul)  
**Requirements Addressed:** `CORE-01`, `CORE-02`, `CORE-03`, `CORE-04`

---

## 1. Executive Summary & Domain Scope

Phase 23 polishes and hardens the primary value drivers of the application following the subsystem purge and shell routing streamlining:

```mermaid
flowchart TD
    subgraph CoreWorkflows["Core Value Delivery Workflows"]
        E["1. App Explorer (CORE-01)<br/>• 1-Click Injection<br/>• 5s Undo Toast<br/>• 150ms Fuse.js Search<br/>• Finder Drag & Drop"]
        B["2. Batch Workbench (CORE-02)<br/>• Multi-App Selection<br/>• Parallel Auto-Matching<br/>• Candidate Swapping<br/>• Single Atomic Dock Restart"]
        G["3. macOSIcons Gallery (CORE-03)<br/>• 10,000+ Icon Catalog<br/>• 3 Tabs: All / Popular / Recent<br/>• Multi-DPI .ICNS Pipeline<br/>• LRU & Disk Caching"]
        D["4. Launchpad Doctor (CORE-04)<br/>• SQLite Diagnostic Scorecard<br/>• Cache Purge<br/>• Ghost & Orphan Cleanup<br/>• Grid Layout Reset"]
    end

    E -->|Optimistic Update + Rollback| Bridge["Cocoa Swift Helper & Bridge API"]
    B -->|Batch Queue (refresh=false)| Bridge
    B -->|Final Step| DockRestart["Atomic Dock Cache Flush"]
    G -->|Direct Inject or App Picker| Bridge
    D -->|Transactional SQLite| DB["~/com.apple.dock.launchpad/db/db"]
    D -->|Purge & Killall| DockRestart
```

### Key Deliverables:
1. **App Explorer (`CORE-01`)**: 1-Click single-app icon replacement without blocking confirmation dialogs, instant 5-second undo toast with transactional rollback, 150ms debounced Fuse.js instant search with 0ms clear, category filter chips, and native Finder drag-and-drop ingestion.
2. **Batch Workbench (`CORE-02`)**: Multi-app selection management (`Set<string>`), automated parallel community candidate matching from macosicons.com (chunk size = 4), side-by-side comparison cards, candidate swapping popovers, skip toggles, real-time queue telemetry, and a single atomic Dock restart on queue completion.
3. **macOSIcons Cloud Gallery (`CORE-03`)**: 10,000+ community icon discovery engine featuring 3 primary tabs (**All**, **Popular**, **Recent**), multi-DPI `.icns` priority downloading (up to 1024×1024 Retina / 512×512 @2x), bounded LRU memory thumbnail caching, local disk caching in `~/.mac_icon_cache`, and 1-Click direct injection.
4. **Launchpad SQLite Doctor (`CORE-04`)**: Interactive diagnostic scorecard displaying System Integrity, SQLite App Rows, and Detected Anomalies (Orphans, Duplicates, Ghosts) with 3 dedicated fix actions (**Purge Icon Cache**, **Clean Ghost Records**, **Reset Launchpad Layout**) plus a 1-Click Complete Repair action.

---

## 2. Domain 1: App Explorer & 1-Click Injection Pipeline (`CORE-01`)

### 2.1 Architecture & Component Composition

The single-app workflow is powered by:
- [`AppExplorerView.ts`](file:///Users/chiio/VSCode/launchpad-ico/src/renderer/src/components/Views/AppExplorerView.ts): Main container, search toolbar, layout segmented buttons, filter chips, and empty state.
- [`AppCard.ts`](file:///Users/chiio/VSCode/launchpad-ico/src/renderer/src/components/Explorer/AppCard.ts): Per-app rendering (Grid 80px squircle / List 48px row), hover quick-actions, and drag-and-drop controller.
- [`InjectionService.ts`](file:///Users/chiio/VSCode/launchpad-ico/src/renderer/src/services/injectionService.ts): Central business coordinator for icon injection, optimistic UI updates, error handling, and undo dispatching.
- [`injectionHistoryStore.ts`](file:///Users/chiio/VSCode/launchpad-ico/src/renderer/src/stores/injectionHistoryStore.ts): FIFO stack of recent injections (50-item cap) enabling immediate rollback.
- [`toastStore.ts`](file:///Users/chiio/VSCode/launchpad-ico/src/renderer/src/stores/toastStore.ts): Floating toast engine with action triggers (`actionLabel`, `onAction`).

```mermaid
sequenceDiagram
    autonumber
    actor User
    participant Card as AppCard / Dropzone
    participant Service as InjectionService
    participant Store as appStore ($apps)
    participant Toast as ToastSystem
    participant Backend as Python Backend (/api/inject)
    participant Swift as Swift Helper (NSWorkspace)

    User->>Card: Drop Image or 1-Click Inject
    Card->>Service: injectIcon(target, source, options)
    Service->>Store: Optimistic Update ($apps has_custom_icon = true)
    Service->>Backend: POST /api/inject (refresh = true)
    Backend->>Swift: set_app_icon(appPath, iconPath)
    Swift-->>Backend: SUCCESS
    Backend-->>Service: { success: true }
    Service->>Toast: showToast({ title: "Icon Injected", durationMs: 5000, actionLabel: "Undo", onAction })
    
    opt User clicks "Undo" within 5 seconds
        User->>Toast: Click "Undo"
        Toast->>Service: undoInjection(appPath)
        Service->>Backend: POST /api/restore (appPath, refresh=true)
        Backend->>Swift: restore_app_icon(appPath)
        Swift-->>Backend: SUCCESS
        Service->>Store: Revert ($apps has_custom_icon = false)
        Service->>Toast: showToast({ title: "Undo Successful", type: "info" })
    end
```

### 2.2 1-Click Injection & 5-Second Undo Toast Specification

1. **Non-Blocking Execution**: Icon injection starts immediately on trigger (no modal confirmation popups).
2. **Optimistic Store Mutation**:
   ```typescript
   // Optimistic Store Mutation in InjectionService.ts
   const currentApps = $apps.get();
   const targetApp = currentApps.find(
     (a) => a.path === target.appPath || a.app_path === target.appPath
   );
   const previousHasCustomIcon = targetApp ? targetApp.has_custom_icon : false;

   const optimisticApps = currentApps.map((a) =>
     a.path === target.appPath || a.app_path === target.appPath
       ? { ...a, has_custom_icon: true }
       : a
   );
   setApps(optimisticApps);
   ```
3. **5-Second Toast with Action Button**:
   ```typescript
   showToast({
     title: 'Icon Injected',
     message: `Icon successfully updated for ${target.appName}!`,
     type: 'success',
     durationMs: 5000, // Exactly 5000ms (5 seconds) per specification
     actionLabel: 'Undo',
     onAction: () => {
       undoInjection(target.appPath);
     },
   });
   ```
4. **Failure Rollback**: If the API responds with an error or throws an exception, `$apps` reverts to `previousHasCustomIcon` immediately and displays an error toast.
5. **System App Protection**:
   ```typescript
   const isSystemProtected =
     target.appPath.startsWith('/System/') ||
     target.category?.toLowerCase() === 'system' ||
     $apps.get().find((a) => a.path === target.appPath)?.category?.toLowerCase() === 'system';

   if (isSystemProtected) {
     showToast({
       title: 'System Protected App',
       message: 'macOS System Integrity Protection (SIP) prevents modifying system app icons.',
       type: 'warning',
       durationMs: 5000,
     });
     return { success: false, error: 'System Protected Application' };
   }
   ```

### 2.3 Instant Search & Filtering Engine

- **150ms Debouncing**: Search input uses a 150ms timer (`searchDebounceTimer`) to avoid recomputing search on rapid keystrokes.
- **Fuse.js Sub-5ms Fuzzy Indexing**:
  ```typescript
  this.fuse = new Fuse(apps, {
    keys: [
      { name: 'name', weight: 0.6 },
      { name: 'bundle_id', weight: 0.25 },
      { name: 'path', weight: 0.15 },
    ],
    threshold: 0.35,
    ignoreLocation: true,
    minMatchCharLength: 1,
  });
  ```
- **Instant Clear Badge (0ms)**: Clear `close` button resets `$appSearch` to `''` with 0ms latency.
- **Keyboard Shortcuts**:
  - `⌘K` / `Ctrl+K`: Instantly focus and select search input from any view.
  - `⌘A` / `Ctrl+A`: Select all filtered applications (when search input is not focused).
  - `Escape`: Clear search input if focused; otherwise deselect all applications.
- **5 Filter Status Chips**:
  - `All`: Full application inventory.
  - `Custom Icons`: Apps with `has_custom_icon === true`.
  - `Default Icons`: Apps with `has_custom_icon === false`.
  - `Running`: Apps with `is_running === true`.
  - `System Apps`: Apps matching `/System/` or `category === 'System'`.

### 2.4 Native Drag-and-Drop Ingestion

- **Integrated [`DropzoneController`](file:///Users/chiio/VSCode/launchpad-ico/src/renderer/src/utils/dragGuard.ts)**:
  - Dragging an image file (`.png`, `.jpg`, `.jpeg`, `.svg`, `.icns`, `.webp`) over an `AppCard` directly triggers `InjectionService.injectIcon` with Base64 data URL and native path.
  - Dragging a `.app` bundle onto the view selects/toggles that application.
  - Native drag hover visual: 70% opacity sheen and highlight ring.

---

## 3. Domain 2: Batch Workbench & Community Auto-Matching (`CORE-02`)

### 3.1 Architecture & Telemetry Pipeline

- [`BatchWorkbenchView.ts`](file:///Users/chiio/VSCode/launchpad-ico/src/renderer/src/components/Views/BatchWorkbenchView.ts): Comparison table view with side-by-side Target vs. Candidate columns.
- [`BatchService.ts`](file:///Users/chiio/VSCode/launchpad-ico/src/renderer/src/services/batchService.ts): Background queue orchestrator supporting cancellation, chunked concurrency, and single atomic Dock refresh.
- [`$batchProgress`](file:///Users/chiio/VSCode/launchpad-ico/src/renderer/src/stores/appStore.ts): Reactive progress telemetry atom (`{ total, current, successCount, failedCount, currentAppName, isProcessing }`).

```mermaid
flowchart LR
    subgraph Selection["1. Multi-App Selection"]
        Apps["$selectedAppPaths (Set)"]
    end

    subgraph Matching["2. Parallel Auto-Matching"]
        Chunk["Chunk Size: 4"]
        Query["searchMacosiconsApi(app.name)"]
        Match["Status: searching -> matched / not_found"]
    end

    subgraph Review["3. User Review & Override"]
        Table["Side-by-Side Comparison Rows"]
        Swap["Swap Popover / Modal"]
        Skip["Skip Toggle (isSkipped)"]
    end

    subgraph BatchExec["4. Batch Execution (Atomic)"]
        Seq["Sequential Injection (refresh=false, 50ms delay)"]
        Dock["1x Atomic refreshDockApi() on Complete"]
    end

    Selection --> Matching --> Review --> BatchExec
```

### 3.2 Automated Parallel Community Matching

When the user clicks **Auto-Match Community**, `BatchService.autoMatchApps` executes queries with chunked concurrency:
1. Filters active non-skipped rows.
2. Dispatches `searchMacosiconsApi(app.name)` in chunks of 4 parallel requests to prevent network saturation.
3. Updates row status (`idle` $\to$ `searching` $\to$ `matched` or `not_found`).
4. Extracts top candidate:
   ```typescript
   targetRow.matchedHit = hits[0]; // Highest download count / relevance
   targetRow.matchStatus = 'matched';
   ```
5. Dynamically updates individual row DOM elements during search progress.

### 3.3 Candidate Replacement Popover & Skip Controls

1. **Candidate Swapping (`openSwapPopover`)**:
   - Opens a dedicated modal querying `searchMacosiconsApi(row.app.name)`.
   - Displays all matching community icons with thumbnail preview, author, and download count.
   - Selecting a candidate overrides `row.matchedHit`, marks `row.matchStatus = 'matched'`, and updates the row preview.
2. **Skip Toggle**:
   - Clicking visibility toggle flips `row.isSkipped = !row.isSkipped`.
   - Skipped rows are styled with `grayscale opacity-40 border-dashed` and bypassed during batch execution.
3. **Remove from Selection**:
   - `close` button removes the app from `$selectedAppPaths`.

### 3.4 Single Atomic Dock Restart Architecture

During batch operations across multiple applications, executing `killall Dock` per app causes severe visual flashing and desktop freezes.

**Batch Execution Protocol:**
1. Each application injection payload sets `refresh: false`:
   ```typescript
   const payload = {
     app_path: appPath,
     app_name: item.app.name,
     icon_url: item.matchedHit?.icnsUrl || item.matchedHit?.previewUrl,
     refresh: false, // CRITICAL: Suppress intermediate Dock restarts
   };
   await injectIconApi(payload);
   ```
2. A 50ms settling pause is observed between applications to allow Cocoa file attributes to commit.
3. At the end of the entire batch queue, a single atomic Dock cache flush is triggered:
   ```typescript
   if (success > 0) {
     updateBatchProgress({ currentAppName: 'Finalizing Dock & Launchpad caches...' });
     try {
       await refreshDockApi(); // 1x atomic killall Dock / defaults write
     } catch (err) {
       console.warn('Dock refresh error:', err);
     }
   }
   ```
4. Full application inventory is reloaded via `await loadApps()` to sync updated custom icon states.

---

## 4. Domain 3: macOSIcons Cloud Gallery & High-DPI ICNS Pipeline (`CORE-03`)

### 4.1 Community Catalog Discovery & 3-Tab Architecture

[`MacosiconsGallery.ts`](file:///Users/chiio/VSCode/launchpad-ico/src/renderer/src/components/Gallery/MacosiconsGallery.ts) interfaces with the official macosicons.com catalog (10,000+ community icons):

| Tab | Query / Sort Strategy | Description |
|---|---|---|
| **All Icons** | Default catalog search with category chips | Full community catalog across all tags |
| **Popular** | Sorted descending by `downloads` & community upvotes | Top community favorites (VS Code, Figma, Slack, Arc, Spotify) |
| **Recent** | Sorted descending by upload `id` / `timestamp` | Newly contributed squircle community icons |

### 4.2 Multi-DPI ICNS Asset Pipeline

1. **High-DPI Target Hierarchy**:
   - Primary: `.icns` binary containing multi-resolution bitmap representations (16×16, 32×32, 64×64, 128×128, 256×256, 512×512, 512×512@2x, 1024×1024 Retina).
   - Fallback: Multi-DPI PNG (1024×1024).
2. **Backend Fetch & Cache Engine (`core/api_client.py` & `mac_icon_studio.py`)**:
   ```python
   def get_cached_icon_path(url: str) -> Optional[str]:
       if not url:
           return None
       url_hash = hashlib.md5(url.encode("utf-8")).hexdigest()
       cache_dir = os.path.expanduser("~/.mac_icon_cache")
       cached_file = os.path.join(cache_dir, f"icon_{url_hash}.icns")
       if os.path.exists(cached_file) and os.path.getsize(cached_file) > 0:
           return cached_file
       return None
   ```
3. **Direct Injection vs. Target App Selection**:
   - If an application is currently selected in `$selectedAppPaths`, clicking **Inject** applies the icon directly to that app.
   - If no app is selected, the gallery automatically presents the **Target Application Picker Modal** (`showAppPickerModal`) displaying all installed applications with instant 1-click injection buttons.

### 4.3 Dual-Tier Caching Pipeline

```mermaid
flowchart TD
    Req["Cloud Icon Request (previewUrl / icnsUrl)"]
    MemCache{"In Memory LRU Cache?<br/>(LruCacheService)"}
    DiskCache{"On Disk Cache?<br/>(~/.mac_icon_cache/icon_<hash>.icns)"}
    Net["Fetch macosicons.com API (.icns priority)"]

    Req --> MemCache
    MemCache -- Yes --> Render["Instant Fast Re-render"]
    MemCache -- No --> DiskCache
    DiskCache -- Yes --> LoadDisk["Read Cached Disk Binary"]
    DiskCache -- No --> Net
    Net --> SaveDisk["Save ~/.mac_icon_cache/"]
    SaveDisk --> SaveMem["Store in LRU Memory Cache"]
    LoadDisk --> SaveMem
    SaveMem --> Render
```

---

## 5. Domain 4: Launchpad SQLite Doctor & Diagnostic Scorecard (`CORE-04`)

### 5.1 SQLite Architecture & Diagnostic Health Metrics

macOS Launchpad stores icon arrangements in an SQLite database located at `~/Library/Application Support/Dock/*.db` or `$(getconf DARWIN_USER_DIR)/com.apple.dock.launchpad/db/db`.

[`DoctorService.ts`](file:///Users/chiio/VSCode/launchpad-ico/src/renderer/src/services/doctorService.ts) and [`core/mac_utils.py`](file:///Users/chiio/VSCode/launchpad-ico/core/mac_utils.py) provide real-time health telemetry:

```mermaid
classDiagram
    class DiagnosticScanReport {
        +number timestamp
        +boolean isHealthy
        +string dbStatus ("ok" | "degraded" | "corrupted")
        +number totalScanned
        +number orphanedCount
        +number ghostCount
        +number emptyGroupsCount
        +number duplicateCount
        +DatabaseAnomaly[] anomalies
    }

    class DatabaseAnomaly {
        +string id
        +string type ("orphan" | "ghost" | "empty_group" | "duplicate")
        +string severity ("low" | "medium" | "high")
        +string title
        +string details
        +string suggestedAction
    }

    DiagnosticScanReport *-- DatabaseAnomaly
```

### 5.2 Interactive Scorecard Display

[`DoctorModal.ts`](file:///Users/chiio/VSCode/launchpad-ico/src/renderer/src/components/Modals/DoctorModal.ts) renders 3 diagnostic metric cards:
1. **System Integrity**: Status badge with animated pulse (`Healthy` [Emerald], `Degraded` [Amber], `Corrupted` [Red]).
2. **Database Size & Rows**: Total active SQLite application rows (`totalScanned`) and path location.
3. **Anomalies Detected**: Breakdown of detected issues (`orphanedCount` Orphans, `duplicateCount` Duplicates, `ghostCount` Ghost records).

### 5.3 Dedicated Scorecard Action Buttons

```mermaid
flowchart TD
    subgraph ScorecardActions["Launchpad Doctor Action Suite"]
        Action1["1. Purge Icon Cache<br/>(flushIconCacheAndRestart)"]
        Action2["2. Clean Ghost Records<br/>(purgeOrphansOnly)"]
        Action3["3. Reset Grid Layout<br/>(resetLaunchpadLayout)"]
        ActionMain["Primary: Run Complete Repair & Deep Cache Purge<br/>(executeFullRepair)"]
    end

    Action1 -->|rm -rf icon cache + killall Dock Finder| SystemCache["System Cache Flush"]
    Action2 -->|DELETE FROM apps, items, view_items WHERE orphaned| SQLiteDB["SQLite DB Cleanup"]
    Action3 -->|defaults write ResetLaunchPad true + Dock Restart| LayoutReset["Grid Reset"]
    ActionMain --> SQLiteDB
    ActionMain --> SystemCache
    ActionMain --> LayoutReset
```

1. **Purge Icon Cache (`flushIconCacheAndRestart`)**:
   - Purges `~/Library/Caches/com.apple.iconservices.store` and `~/Library/Caches/com.apple.dock.iconcache`.
   - Restarts `Dock` and `Finder` daemons.
2. **Clean Ghost Records (`purgeOrphansOnly`)**:
   - Queries `apps` table in SQLite Launchpad DB.
   - Compares registered paths against local filesystem existence (`os.path.exists(path)`).
   - Deletes dead records across `apps`, `items`, `view_items`, and purges empty folder groups (`type = 2`).
3. **Reset Grid Layout (`resetLaunchpadLayout`)**:
   - Sets `defaults write com.apple.dock ResetLaunchPad -bool true`.
   - Triggers `killall Dock` to regenerate the macOS system default alphabetical grid order.
4. **Run Complete Repair & Deep Cache Purge (`executeFullRepair`)**:
   - Executes transactional SQLite cleanup, resets ghost entries, purges icon caches, and restarts Dock in one atomic pass.

### 5.4 SQLite Transaction Safety & Cross-macOS Compatibility

In [`core/mac_utils.py`](file:///Users/chiio/VSCode/launchpad-ico/core/mac_utils.py):
- **Busy Timeout**: Sets `PRAGMA busy_timeout = 5000;` and connection `timeout=5.0` to prevent database locks from crashing Dock services.
- **Dynamic Column Introspection**: Uses `_get_table_columns(cursor, table_name)` to adapt across macOS Monterey, Ventura, Sonoma, and Sequoia schema differences (`bundleid` vs `bundle_id`, `item_id` vs `rowid`, `path` vs `title`).
- **Atomic Transactions**: All mutations wrapped in `BEGIN IMMEDIATE` ... `conn.commit()` / `conn.rollback()`.
- **Parameterized SQL**: 100% parameterized queries (`WHERE bundle = ?`, `WHERE id IN (?, ?)`), preventing any SQL injection risks.

---

## 6. Implementation Discrepancies & Refactoring Plan

During research across existing codebase components, the following adjustments were identified for Phase 23 implementation:

| File | Current State | Required Target State |
|---|---|---|
| [`InjectionService.ts`](file:///Users/chiio/VSCode/launchpad-ico/src/renderer/src/services/injectionService.ts) | `durationMs: 4500` on Undo toast; residual `'studio'` sourceName fallback | Set `durationMs: 5000` (5-second timeout per spec); clean sourceName types to `'cloud' \| 'drag-drop' \| 'batch' \| 'manual'` |
| [`BatchWorkbenchView.ts`](file:///Users/chiio/VSCode/launchpad-ico/src/renderer/src/components/Views/BatchWorkbenchView.ts) | Residual `applyStudioBtn` and `canvasGetter` properties | Remove Studio references cleanly; focus actions on Auto-Match, Inject All, Deselect All |
| [`MacosiconsGallery.ts`](file:///Users/chiio/VSCode/launchpad-ico/src/renderer/src/components/Gallery/MacosiconsGallery.ts) | Flat category chips list with residual `handleLoadToCanvas` action | Add 3 top-level tabs (**All Icons**, **Popular**, **Recent**) alongside category filters; remove Studio canvas loading action |
| [`DoctorModal.ts`](file:///Users/chiio/VSCode/launchpad-ico/src/renderer/src/components/Modals/DoctorModal.ts) | Functional scorecard with 3 secondary fix buttons and primary repair | Ensure all 3 fix buttons and primary repair hook into `DoctorService` with 5000ms success toasts and error boundaries |

---

## 7. Verification & Quality Checklist

- [ ] **App Explorer (CORE-01)**:
  - [ ] 1-Click icon injection updates `$apps` optimistically.
  - [ ] 5-second toast displays with "Undo" button and reverts icon when clicked.
  - [ ] 150ms debounced search filters apps with sub-5ms Fuse.js query time.
  - [ ] 0ms clear button immediately resets search input and results.
  - [ ] 5 filter category chips filter applications accurately.
  - [ ] Drag-and-drop of `.png`/`.icns` on app card injects icon immediately.
- [ ] **Batch Workbench (CORE-02)**:
  - [ ] Multi-app selection properly populates candidate comparison rows.
  - [ ] Auto-Match queries community icons in chunks of 4.
  - [ ] Swap popover displays alternative hits and replaces candidate hit on selection.
  - [ ] Skip toggle excludes rows from batch injection.
  - [ ] Batch execution passes `refresh: false` per app and executes exactly 1 `refreshDockApi()` at completion.
- [ ] **macOSIcons Cloud Gallery (CORE-03)**:
  - [ ] 3 filter tabs (All, Popular, Recent) sort catalog appropriately.
  - [ ] LRU cache retains thumbnail URLs for instant re-scroll.
  - [ ] Direct injection applies to selected app or triggers App Picker Modal.
  - [ ] Multi-DPI `.icns` priority download downloads clean high-resolution assets.
- [ ] **Launchpad SQLite Doctor (CORE-04)**:
  - [ ] Diagnostic scan populates scorecard with status, total rows, and anomaly counts.
  - [ ] "Purge Icon Cache" flushes system caches and restarts Dock.
  - [ ] "Clean Ghost Records" removes dead bundle records without affecting healthy apps.
  - [ ] "Reset Grid Layout" triggers factory default grid rebuild.
  - [ ] Primary "Run Complete Repair" executes all fixes atomically.
