# Phase 17: 1-Click Injection Engine, Finder Drag-and-Drop & Batch Workbench - Research

**Domain:** macOS Electron Desktop UI / Cocoa `NSWorkspace` Bridge / Sandboxed Drag-and-Drop / Batch Auto-Matching  
**Researched:** 2026-08-20  
**Phase:** 17 (Wave 3: Injection Engine & Batch Operations)  
**Requirements Covered:** `INJC-01`, `INJC-02`, `INJC-03`  
**Decisions Covered:** `D-01`, `D-02`, `D-03`, `D-04`, `D-05`, `D-06`  
**Confidence:** HIGH  

---

## Executive Summary

Phase 17 establishes the core operational engine of Launchpad Icon Studio: delivering a seamless, non-destructive, and resilient icon injection workflow. This phase transitions the application from a design studio into an active system customizer capable of modifying single apps with 1 click, ingesting arbitrary asset formats directly from macOS Finder via sandboxed drag-and-drop, and orchestrating bulk community icon replacements across dozens of applications in a batch workbench without freezing the macOS Window Server or crashing the Dock.

```mermaid
graph TD
    subgraph Inputs ["Universal Ingestion (INJC-02)"]
        F1["Finder .app Drop"]
        F2["Finder .icns / .png / .svg Drop"]
        C1["Canvas Studio Artwork"]
        G1["macOSIcons Cloud Asset"]
    end

    subgraph CoreEngine ["Injection Engine & Batch Pipeline"]
        PR["Preload Bridge: webUtils.getPathForFile"]
        IH["In-Memory Session History Stack"]
        FB["Factory Backup Engine (~/.mac_icon_backups)"]
        BS["Batch Service & Community Auto-Matcher"]
        BR["Cocoa Mach-O Helper (launchpad_helper)"]
    end

    subgraph Targets ["System Execution & Rollback (INJC-01, INJC-03)"]
        S1["Single App Target (Immediate refresh: true)"]
        S2["Batch Queue Target (Sequential refresh: false)"]
        DK["Atomic Single killall Dock"]
        UN["1-Click Undo Toast / Rollback"]
    end

    Inputs --> PR
    PR --> CoreEngine
    CoreEngine --> IH
    CoreEngine --> FB
    CoreEngine --> BS
    BS --> BR
    BR --> S1
    BR --> S2
    S2 --> DK
    S1 --> UN
```

---

## 1. Requirement & Decision Matrix

| Requirement / Decision | Focus Area | Technical Mechanism | Key Safety Safeguard |
|---|---|---|---|
| **`INJC-01` / `D-01`, `D-02`** | 1-Click Single Injection & Rollback | Cocoa `NSWorkspace.setIcon:forFile:` + `setAttributes` touch via `launchpad_helper`; in-memory session stack `injectionHistoryStore` | Automatic factory backup (`~/.mac_icon_backups/<bundle_id>/original_icon.icns`) before write; instant "Undo" toast trigger |
| **`INJC-02` / `D-03`** | Finder Drag-and-Drop Ingestion | Global window event interception (`dragover`, `drop` preventDefault); `window.electronAPI.getPathForFile(file)` | Drag-counter tracking (`dragEnterCount`) to prevent hover flicker; `.drop-highlight` double-bezel glow ring |
| **`INJC-03` / `D-04`, `D-05`, `D-06`** | Batch Workbench & Auto-Match | `batchService.ts` parallel macOSIcons API lookup; multi-app comparison table; sequential queue with `refresh: false` | Exactly ONE atomic `refreshDockApi()` call on queue completion to eliminate Window Server crash loops; cancelable `AbortController` |

---

## 2. Technical Deep-Dive: 1-Click Native Injection Pipeline (`INJC-01`)

### 2.1 Native Execution Architecture

The injection engine operates through a high-performance multi-tier pipeline:
1. **Renderer Layer:** Dispatches `injectIconApi(payload)` with optimistic store update on `$apps` (marking `has_custom_icon: true`, updating preview URL with timestamp cache buster).
2. **Python Sidecar Bridge:** `mac_icon_studio.py` (`POST /api/inject`) parses payload:
   - For Base64 input: decodes PNG bytes to `/tmp/mac_icon_cache/inject_b64_<hash>.png`.
   - For Cloud URL: checks local cache `~/.mac_icon_cache/icon_<hash>.icns`; downloads if missing.
   - For Disk Path: validates existence with `os.path.exists()`.
3. **Factory Backup Phase:** Invokes `backup_app_icon(app_path, bundle_id)`:
   - Creates directory `~/.mac_icon_backups/<bundle_id>/`.
   - If `original_icon.icns` does not exist, copies the bundle's current icon from `Contents/Resources/<CFBundleIconFile>.icns`.
   - Records `backup_manifest.json` with timestamp and original path.
4. **Mach-O Binary Helper:** Executes precompiled binary `dist/bin/launchpad_helper set <app_path> <icon_path>`:
   - Calls `NSWorkspace.shared.setIcon(image, forFile: appPath, options: [])`.
   - Updates file modification timestamp via `FileManager.default.setAttributes([.modificationDate: now], ofItemAtPath: appPath)` to invalidate Finder and Launchpad metadata caches.
   - Fallback: If Mach-O binary is missing or non-executable, executes `swift core/swift/launchpad_helper.swift set <app_path> <icon_path>`.
5. **Session History Stack & Rollback (`D-02`):**
   - Dispatches toast notification with action button: `actionLabel: 'Undo'`.
   - Clicking "Undo" calls `restoreIconApi(appPath, true)` and reverts store state.
   - App card and right inspector expose 1-click "Restore Default Icon" buttons when `has_custom_icon === true`.

### 2.2 System Integrity Protection (SIP) Safeguards

macOS strictly protects `/System/Applications`, `/System/Library`, and `/System/Volumes/Data/System` under System Integrity Protection (SIP).
- Bridge function `is_system_protected_path(app_path)` returns `True` for system directories.
- `ensure_app_writable(app_path)` verifies write access without executing hazardous `sudo` commands.
- If an app is SIP-protected, the injection endpoint immediately returns `{ success: false, error: "System Protected Application: macOS System Integrity Protection (SIP) prevents modifying system app icons." }`.
- The renderer catches this error and presents a dedicated warning toast explaining SIP restrictions.

---

## 3. Technical Deep-Dive: Finder Drag-and-Drop Ingestion (`INJC-02`)

### 3.1 Sandboxed Path Resolution & Global Guard

In Electron 39+ with `sandbox: true` and `contextIsolation: true`, standard Chromium security wipes `File.path` on renderer file drops (returning `""` or `undefined`). Furthermore, unhandled drag-over events cause Chromium to navigate the entire window to the dropped file URL (`file:///Users/...`), completely tearing down the web application.

```typescript
// 1. Global Navigation Guard (Main Shell Lifecycle)
export function initGlobalDragGuard(): () => void {
  const preventNav = (e: DragEvent): void => {
    e.preventDefault();
  };
  window.addEventListener('dragover', preventNav, false);
  window.addEventListener('drop', preventNav, false);
  return () => {
    window.removeEventListener('dragover', preventNav);
    window.removeEventListener('drop', preventNav);
  };
}

// 2. Preload Bridge Resolver (src/preload/index.ts)
getPathForFile: (file: File): string => {
  try {
    return webUtils.getPathForFile(file);
  } catch {
    return (file as unknown as { path?: string }).path || '';
  }
}
```

### 3.2 Dropzone Interactions & Component Integration

| Drop Target | Accepted File Types | Action Performed | Visual State |
|---|---|---|---|
| **`AppCard`** | `.icns`, `.png`, `.jpg`, `.svg` | Instantly injects custom icon into targeted `.app` bundle with optimistic preview and Undo toast | `.drop-highlight` double-bezel glow ring (`ring-2 ring-primary ring-offset-2 ring-offset-zinc-950 scale-[1.02]`) |
| **`AppCard`** | `.app` bundle | Selects the application card or reveals in Inspector | Active card selection highlight |
| **`SquircleCanvas`** | `.png`, `.jpg`, `.svg`, `.icns` | Loads image as custom canvas layer (`setCustomImage`), fitting Apple superellipse mask | Centered frosted glass drag overlay badge (`opacity-100 scale-100`) |
| **`SquircleCanvas`** | `.app` bundle | Extracts current icon from `.app` bundle via backend `/api/icon` and loads into canvas | Frosted glass drag overlay badge |
| **`BatchWorkbenchView`** | Multiple `.app` bundles | Appends dropped application bundles to the active batch selection queue | Full-view dashed double-bezel dropzone glow |
| **`BatchWorkbenchView`** | `.icns`, `.png` | Applies dropped icon artwork to all currently selected batch applications | Dropzone highlight with count indicator |

### 3.3 Drag-Counter Pattern to Eliminate Child Flicker

When dragging files over complex DOM structures with nested spans and icons, Chromium fires `dragleave` whenever the cursor enters a child element. To prevent rapid flickering of the highlight ring:

```typescript
export class DropzoneController {
  private dragEnterCount = 0;

  public attach(
    element: HTMLElement,
    onDrop: (file: File, nativePath: string) => void,
    onHighlightChange?: (isHighlighted: boolean) => void
  ): () => void {
    const handleDragEnter = (e: DragEvent) => {
      e.preventDefault();
      e.stopPropagation();
      this.dragEnterCount++;
      if (this.dragEnterCount === 1) {
        element.classList.add('drop-highlight');
        onHighlightChange?.(true);
      }
    };

    const handleDragLeave = (e: DragEvent) => {
      e.preventDefault();
      e.stopPropagation();
      this.dragEnterCount--;
      if (this.dragEnterCount <= 0) {
        this.dragEnterCount = 0;
        element.classList.remove('drop-highlight');
        onHighlightChange?.(false);
      }
    };

    const handleDragOver = (e: DragEvent) => {
      e.preventDefault();
      e.stopPropagation();
      if (e.dataTransfer) {
        e.dataTransfer.dropEffect = 'copy';
      }
    };

    const handleDrop = (e: DragEvent) => {
      e.preventDefault();
      e.stopPropagation();
      this.dragEnterCount = 0;
      element.classList.remove('drop-highlight');
      onHighlightChange?.(false);

      const file = e.dataTransfer?.files?.[0];
      if (file) {
        const nativePath = window.electronAPI?.getPathForFile ? window.electronAPI.getPathForFile(file) : '';
        onDrop(file, nativePath);
      }
    };

    element.addEventListener('dragenter', handleDragEnter);
    element.addEventListener('dragleave', handleDragLeave);
    element.addEventListener('dragover', handleDragOver);
    element.addEventListener('drop', handleDrop);

    return () => {
      element.removeEventListener('dragenter', handleDragEnter);
      element.removeEventListener('dragleave', handleDragLeave);
      element.removeEventListener('dragover', handleDragOver);
      element.removeEventListener('drop', handleDrop);
    };
  }
}
```

---

## 4. Technical Deep-Dive: Batch Workbench & Auto-Match Engine (`INJC-03`)

### 4.1 Batch Workbench Architecture & State Flow

The Batch Workbench view (`BatchWorkbenchView`) provides an interactive control center for managing bulk icon replacements. It transitions through three distinct phases:

```mermaid
stateDiagram-v2
    [*] --> SelectionReady: Apps Selected from Explorer (⌘1)
    SelectionReady --> AutoMatching: Click "Auto-Match Community"
    SelectionReady --> StudioApplying: Click "Apply Studio Artwork"
    
    state AutoMatching {
        [*] --> FetchingMetadata: Parallel searchMacosiconsApi()
        FetchingMetadata --> ComparisonGrid: Populate Matched Candidates & Preview Thumbnails
        ComparisonGrid --> ReviewCandidate: User swaps match or skips item
    }

    state QueueExecution {
        [*] --> SequentialInject: Inject Item [i] with refresh=false (Timeout: 5000ms)
        SequentialInject --> UpdateTelemetry: $batchProgress update (current/total, %)
        UpdateTelemetry --> SequentialInject: Next Item (resilient on error)
        UpdateTelemetry --> FinalizeBatch: All Items Processed
        FinalizeBatch --> AtomicDockRestart: refreshDockApi() [Exactly 1 killall Dock]
    }

    AutoMatching --> QueueExecution: Click "Inject All Matched"
    StudioApplying --> QueueExecution: Distribute 1024x1024 Canvas PNG
    QueueExecution --> SummaryToast: Dispatched with success/fail metrics
    SummaryToast --> [*]
```

### 4.2 Side-by-Side Comparison Multi-App Table

Rather than a blind bulk injection, the enhanced Batch Workbench renders an informative comparison table:
- **Left Column (Current System State):** 40px squircle thumbnail, App Name, Bundle Identifier, Status Chip (`Native` / `Custom`).
- **Center Arrow:** Dynamic transfer indicator (`arrow_forward`).
- **Right Column (Candidate Match):** 40px squircle preview of matched community icon or Studio artwork, Match Title, Author Tag, Match Status (`Matched`, `Searching...`, `Not Found`, `Skipped`, `Custom Ready`).
- **Row Quick-Actions:**
  - `Swap Match`: Opens quick picker popover with alternative community icon hits.
  - `Skip`: Toggles item inclusion in batch execution without removing from selection.
  - `Remove`: Deselects app from batch.

### 4.3 Atomic Single Dock Restart (`D-05` & Pitfall 6 Mitigation)

**The Problem:** Executing `killall Dock` per app in a loop of 30 applications restarts the macOS Dock 30 times sequentially, crashing the Window Server, freezing the UI, and corrupting SQLite caches.  
**The Solution:**
1. During batch injection loop in `batchService.ts`, all calls to `injectIconApi` pass `refresh: false`.
2. Python backend sets Cocoa attributes and touches modification date silently without invoking `refresh_mac_cache()`.
3. Upon completion or cancellation of the entire batch queue, `batchService.ts` executes exactly ONE call to `refreshDockApi()`.
4. Progress bar indicates "Finalizing Dock & Launchpad caches..." during the final atomic restart step.

### 4.4 Concurrency & Resilient Queue Telemetry (`D-06`)

- **Metadata Lookup Concurrency:** Auto-matching fetches metadata from macOSIcons in parallel chunks (concurrency: 4) via `Promise.allSettled()` to prevent rate limiting while delivering sub-2s matching across 20 apps.
- **Sequential Injection Execution:** Native file system writes execute sequentially (with a 50ms throttle delay between items) to prevent file lock contention on `Info.plist` and `com.apple.ResourceFork`.
- **Per-Item Timeout:** Individual injections enforce a strict 5000ms timeout. If an individual app hangs (e.g. prompt dialog or SIP lock), it is flagged as `Error: Timeout`, logged in telemetry, and the queue immediately proceeds to the next app.
- **Cancellation Support:** Clicking "Cancel" triggers an `AbortController.abort()`, cleanly stopping further queue items, preserving already-injected icons, and invoking the atomic dock refresh for completed items.

---

## 5. Concrete Code Signatures & Implementation Patterns

### 5.1 In-Memory Session History Store (`src/renderer/src/stores/injectionHistoryStore.ts`)

```typescript
import { atom } from 'nanostores';
import { restoreIconApi } from '@/api/injectApi';
import { $apps, setApps } from '@/stores/appStore';
import { showToast } from '@/stores/toastStore';

export interface InjectionHistoryEntry {
  id: string;
  appPath: string;
  appName: string;
  bundleId: string;
  previousHasCustomIcon: boolean;
  injectedAt: number;
  source: 'studio' | 'drag-drop' | 'cloud' | 'batch';
}

export const $injectionHistory = atom<InjectionHistoryEntry[]>([]);

export function recordInjection(entry: Omit<InjectionHistoryEntry, 'id' | 'injectedAt'>): void {
  const newEntry: InjectionHistoryEntry = {
    ...entry,
    id: `inj-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    injectedAt: Date.now(),
  };
  $injectionHistory.set([newEntry, ...$injectionHistory.get().slice(0, 49)]); // Retain last 50 entries
}

export async function undoInjection(appPath: string): Promise<boolean> {
  try {
    const res = await restoreIconApi(appPath, true);
    if (res.success || !res.error) {
      const updated = $apps.get().map((a) =>
        (a.path === appPath || a.app_path === appPath) ? { ...a, has_custom_icon: false } : a
      );
      setApps(updated);
      showToast({
        title: 'Undo Successful',
        message: 'Restored original icon.',
        type: 'info',
      });
      return true;
    }
  } catch (err) {
    showToast({
      title: 'Undo Failed',
      message: err instanceof Error ? err.message : 'Could not restore icon.',
      type: 'error',
    });
  }
  return false;
}
```

### 5.2 Batch Service (`src/renderer/src/services/batchService.ts`)

```typescript
import { $apps, $selectedAppPaths, updateBatchProgress, loadApps } from '@/stores/appStore';
import { injectIconApi, refreshDockApi, restoreIconApi } from '@/api/injectApi';
import { searchMacosiconsApi, type MacosiconHit } from '@/api/macosiconsApi';
import { showToast } from '@/stores/toastStore';
import type { MacApp } from '@/types/app';

export interface BatchCandidateRow {
  app: MacApp;
  matchStatus: 'idle' | 'searching' | 'matched' | 'not_found' | 'injected' | 'error' | 'skipped';
  matchedHit: MacosiconHit | null;
  customIconDataUrl?: string;
  errorMessage?: string;
  isSkipped: boolean;
}

export class BatchService {
  private static abortController: AbortController | null = null;

  public static isRunning(): boolean {
    return this.abortController !== null;
  }

  public static cancel(): void {
    if (this.abortController) {
      this.abortController.abort();
      this.abortController = null;
    }
  }

  /**
   * Queries macOSIcons API in parallel batches for selected applications.
   */
  public static async autoMatchApps(
    apps: MacApp[],
    onProgress?: (index: number, total: number, row: BatchCandidateRow) => void
  ): Promise<BatchCandidateRow[]> {
    const results: BatchCandidateRow[] = apps.map((app) => ({
      app,
      matchStatus: 'idle',
      matchedHit: null,
      isSkipped: false,
    }));

    const CHUNK_SIZE = 4;
    for (let i = 0; i < apps.length; i += CHUNK_SIZE) {
      const chunk = apps.slice(i, i + CHUNK_SIZE);
      await Promise.all(
        chunk.map(async (app, chunkIdx) => {
          const globalIdx = i + chunkIdx;
          results[globalIdx]!.matchStatus = 'searching';

          try {
            const hits = await searchMacosiconsApi(app.name);
            if (hits.length > 0) {
              results[globalIdx]!.matchedHit = hits[0]!;
              results[globalIdx]!.matchStatus = 'matched';
            } else {
              results[globalIdx]!.matchStatus = 'not_found';
            }
          } catch {
            results[globalIdx]!.matchStatus = 'not_found';
          }

          onProgress?.(globalIdx + 1, apps.length, results[globalIdx]!);
        })
      );
    }

    return results;
  }

  /**
   * Executes bulk injection with refresh=false per item and 1 atomic Dock restart at the end.
   */
  public static async executeBatch(
    items: BatchCandidateRow[],
    studioDataUrl?: string
  ): Promise<{ successCount: number; failedCount: number }> {
    this.abortController = new AbortController();
    const signal = this.abortController.signal;

    const activeItems = items.filter((item) => !item.isSkipped && (item.matchedHit || studioDataUrl || item.customIconDataUrl));
    let success = 0;
    let failed = 0;

    updateBatchProgress({
      total: activeItems.length,
      current: 0,
      successCount: 0,
      failedCount: 0,
      isProcessing: true,
      currentAppName: 'Initializing batch queue...',
    });

    for (let i = 0; i < activeItems.length; i++) {
      if (signal.aborted) {
        break;
      }

      const item = activeItems[i]!;
      const appPath = item.app.path || item.app.app_path || '';
      updateBatchProgress({
        current: i + 1,
        currentAppName: item.app.name,
      });

      try {
        const payload: {
          app_path: string;
          app_name: string;
          icon_url?: string;
          icon_b64?: string;
          refresh: boolean;
        } = {
          app_path: appPath,
          app_name: item.app.name,
          refresh: false, // CRITICAL: Silent injection without intermediate Dock restarts
        };

        if (studioDataUrl) {
          payload.icon_b64 = studioDataUrl;
        } else if (item.customIconDataUrl) {
          payload.icon_b64 = item.customIconDataUrl;
        } else if (item.matchedHit) {
          payload.icon_url = item.matchedHit.icnsUrl || item.matchedHit.previewUrl;
        }

        // 5000ms timeout per injection
        const res = await Promise.race([
          injectIconApi(payload),
          new Promise<never>((_, reject) => setTimeout(() => reject(new Error('Injection timed out after 5000ms')), 5000)),
        ]);

        if (res.success || !res.error) {
          item.matchStatus = 'injected';
          success++;
        } else {
          item.matchStatus = 'error';
          item.errorMessage = res.error || 'Failed to inject';
          failed++;
        }
      } catch (err) {
        item.matchStatus = 'error';
        item.errorMessage = err instanceof Error ? err.message : 'Unknown injection error';
        failed++;
      }

      updateBatchProgress({
        successCount: success,
        failedCount: failed,
      });

      // 50ms settling delay
      await new Promise((resolve) => setTimeout(resolve, 50));
    }

    // Atomic cache refresh step
    if (success > 0) {
      updateBatchProgress({ currentAppName: 'Restarting macOS Dock & Refreshing Caches...' });
      try {
        await refreshDockApi();
      } catch (err) {
        console.warn('Dock refresh call encountered error:', err);
      }
    }

    this.abortController = null;
    updateBatchProgress({ isProcessing: false });

    await loadApps();

    showToast({
      title: signal.aborted ? 'Batch Canceled' : 'Batch Injection Complete',
      message: `Updated ${success} apps (${failed} failed).`,
      type: success > 0 ? 'success' : 'warning',
      durationMs: 5000,
    });

    return { successCount: success, failedCount: failed };
  }
}
```

---

## 6. Implementation Step-by-Step Plan

### Phase 17.1: Foundation & Session History Architecture
1. Implement `$injectionHistory` store and `undoInjection()` action in `src/renderer/src/stores/injectionHistoryStore.ts`.
2. Update `src/renderer/src/stores/toastStore.ts` and `ToastSystem.ts` to seamlessly support `actionLabel: 'Undo'` triggers with rollback hooks.
3. Align `src/renderer/src/api/injectApi.ts` and `src/renderer/src/types/api.ts` payload signatures for single and batch operations (`app_path`, `app_name`, `icon_url`, `icon_path`, `icon_b64`, `refresh`).

### Phase 17.2: Universal Drag-and-Drop Ingestion (`INJC-02`)
1. Implement global drag navigation suppression in `src/renderer/src/components/Shell/AppContainer.ts` and `main.ts`.
2. Add dropzone handler to `src/renderer/src/components/Explorer/AppCard.ts` supporting `.icns`, `.png`, `.jpg`, `.svg`, and `.app` drops with `.drop-highlight` double-bezel glow ring.
3. Enhance `SquircleCanvas.ts` and `StudioWorkspace.ts` drop handling for `.app` bundle icon extraction and `.icns` file reading.
4. Verify sandboxed path resolution using `window.electronAPI.getPathForFile(file)`.

### Phase 17.3: 1-Click Native Injection & Optimistic UI (`INJC-01`)
1. Refactor CanvasToolbar "Inject to App" action to perform instant optimistic state update, toast with Undo action, and session history recording.
2. Refactor AppCard hover actions and `AppMetaInspector` restore triggers for zero-lag feedback.
3. Verify backend `backup_app_icon` preservation in `~/.mac_icon_backups/<bundle_id>/original_icon.icns` and Cocoa `launchpad_helper` Mach-O execution.

### Phase 17.4: Batch Workbench & Community Auto-Match Engine (`INJC-03`)
1. Create `src/renderer/src/services/batchService.ts` managing parallel auto-matching, queue execution, timeout safeguards, and atomic dock restarting.
2. Overhaul `src/renderer/src/components/Views/BatchWorkbenchView.ts` with multi-app comparison table, live candidate thumbnails, per-row status pills, action buttons, and cancelable progress bar.
3. Wire `FloatingBatchBar.ts` to seamlessly transition selected apps into Batch Workbench or direct batch auto-matching.
4. Verify exactly ONE atomic `refreshDockApi()` call executes upon queue completion.

---

## 7. Verification & Testing Strategy

### Unit Tests
- `tests/unit/injectionHistoryStore.test.ts`: Verify recording, capping to 50 items, and undo rollback store mutations.
- `tests/unit/batchService.test.ts`: Verify parallel matching chunking, queue timeout handling, cancellation via `AbortController`, and atomic dock refresh execution.
- `tests/unit/batchWorkbenchView.test.ts`: Verify comparison table rendering, preview thumbnails, skip toggling, and progress bar updates.
- `tests/unit/appCardDragDrop.test.ts`: Verify dragover, dragleave, drop handlers, `.drop-highlight` class toggling, and `getPathForFile` bridge integration.

### Manual macOS Sequoia HIG Verification Checklist
- [ ] Drop a `.png` file from Finder directly onto an `AppCard` in Grid mode; verify the card glows with `.drop-highlight` and replaces the icon with an Undo toast.
- [ ] Drop a `.app` bundle from Finder onto Squircle Canvas; verify the app's icon extracts and loads into the studio.
- [ ] Select 10 applications in App Explorer, open Batch Workbench (⌘4), click "Auto-Match Community", verify preview grid populates with thumbnails, click "Inject All Matched", verify progress bar runs and macOS Dock restarts exactly ONCE.
- [ ] Attempt injecting a protected system app (`/System/Applications/Safari.app`); verify clear SIP warning toast appears without crashing.
- [ ] Click "Undo" on injection success toast; verify original factory icon is restored immediately.

---
*Phase 17 Research generated for: Launchpad Icon Studio & Changer (Milestone v4.0)*  
*Timestamp: 2026-08-20*
