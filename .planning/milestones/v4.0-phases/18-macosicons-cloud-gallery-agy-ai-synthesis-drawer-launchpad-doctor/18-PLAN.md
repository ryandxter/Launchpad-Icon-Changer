---
phase: 18-macosicons-cloud-gallery-agy-ai-synthesis-drawer-launchpad-doctor
plan: 18-PLAN
title: macOSIcons Cloud Gallery, AGY AI Synthesis Drawer & Launchpad Doctor
status: planned
wave: 4
dependencies:
  - 14-PLAN
  - 15-PLAN
  - 16-PLAN
  - 17-PLAN
requirements:
  - CLOD-01
  - CLOD-02
  - CLOD-03
decisions:
  - D-01
  - D-02
  - D-03
  - D-04
  - D-05
  - D-06
files_to_modify:
  - src/renderer/src/components/Gallery/MacosiconsGallery.ts
  - src/renderer/src/components/AI/AgyGeneratorDrawer.ts
  - src/renderer/src/components/Views/CloudGalleryView.ts
  - src/renderer/src/components/Shell/MacShell.ts
  - src/renderer/src/components/Shell/AppContainer.ts
  - src/renderer/src/components/Sidebar/NavSidebar.ts
  - src/renderer/src/stores/aiStore.ts
  - src/renderer/src/stores/uiStore.ts
  - src/renderer/src/api/macosiconsApi.ts
  - src/renderer/src/api/aiApi.ts
  - src/renderer/src/api/systemApi.ts
files_to_create:
  - src/renderer/src/services/lruCacheService.ts
  - src/renderer/src/services/doctorService.ts
  - src/renderer/src/components/Modals/IconPreviewModal.ts
  - src/renderer/src/components/Modals/AgyGeneratorModal.ts
  - src/renderer/src/components/Modals/DoctorModal.ts
  - tests/unit/lruCacheService.test.ts
  - tests/unit/macosiconsGallery.test.ts
  - tests/unit/iconPreviewModal.test.ts
  - tests/unit/agyGeneratorModal.test.ts
  - tests/unit/doctorModal.test.ts
---

# Phase 18 Plan: macOSIcons Cloud Gallery, AGY AI Synthesis Drawer & Launchpad Doctor

## Objective

Complete the cloud catalog, generative 3D AI synthesis studio, and SQLite system maintenance hub for Launchpad Icon Studio Milestone v4.0. This phase delivers:

1. **Memory-Bounded Local LRU Image Caching (`CLOD-01`, `D-02`):** Implement `lruCacheService.ts` maintaining an in-memory/temp-disk LRU store capped at 200 items / 50MB ceiling. Explicitly revokes Blob Object URLs on eviction and registers automated exit purges on `beforeunload` and `app:before-quit` to eliminate disk clutter and memory leaks.
2. **macOSIcons Community Cloud Gallery & Multi-Res Inspection (`CLOD-01`, `D-01`, `D-02`):** Refactor `MacosiconsGallery.ts` into a reactive `BaseComponent` featuring instant fuzzy search over 10,000+ community icons (300ms debounced), category filter chips (`All`, `Apps`, `Games`, `Minimal`, `Retro`, `Developer`, `Creative`, `Top Downloads`), LRU-cached thumbnail rendering, author badges, and direct 1-click injection. Build `IconPreviewModal.ts` displaying a 7-tier native macOS resolution inspection ladder (1024px to 16px), 1-click apply, canvas import, and ICNS download.
3. **Google Antigravity (AGY) AI Generative Studio Modal (`CLOD-02`, `D-03`, `D-04`):** Build `AgyGeneratorModal.ts` (and refactor `AgyGeneratorDrawer.ts`) as `BaseComponent` providing a full-screen frosted glass synthesis studio with 6 curated 3D macOS style presets (`3D Frosted Glass`, `Claymorphism`, `Minimal Flat Line`, `Cyberpunk Neon`, `Golden Luxury`, `Retro Synthwave`), semantic Lucide emblem concept matching, prompt history session stack, generation telemetry, and 1-click "Send to Studio" / "1-Click Apply".
4. **Launchpad Doctor & SQLite Maintenance Hub (`CLOD-03`, `D-05`):** Implement `doctorService.ts` and `DoctorModal.ts` as `BaseComponent` providing automated SQLite integrity scans (`PRAGMA integrity_check`, orphaned paths, ghost bundle IDs, empty folder groups, duplicate bundle records), anomaly scorecard, 1-click database repair, deep system icon cache purging (`lsregister -kill`, `iconcache` removal), and single atomic Dock restart.
5. **Comprehensive Vitest Unit Test Suites (`D-06`):** Achieve 100% green test coverage across `tests/unit/lruCacheService.test.ts`, `tests/unit/macosiconsGallery.test.ts`, `tests/unit/iconPreviewModal.test.ts`, `tests/unit/agyGeneratorModal.test.ts`, and `tests/unit/doctorModal.test.ts`.

---

## Requirements & Implementation Decisions Covered

| ID | Type | Description | File Targets |
|---|---|---|---|
| **`CLOD-01`** | Req | macOSIcons.com community cloud integration with 10,000+ icon search, category filtering, multi-resolution preview modal (1024px–16px), and 1-click injection. | [`MacosiconsGallery.ts`](file:///Users/chiio/VSCode/launchpad-ico/src/renderer/src/components/Gallery/MacosiconsGallery.ts)<br>[`IconPreviewModal.ts`](file:///Users/chiio/VSCode/launchpad-ico/src/renderer/src/components/Modals/IconPreviewModal.ts)<br>[`macosiconsApi.ts`](file:///Users/chiio/VSCode/launchpad-ico/src/renderer/src/api/macosiconsApi.ts) |
| **`CLOD-02`** | Req | AGY Generative AI Synthesis Studio with 6 curated 3D style presets, semantic Lucide emblem matching, prompt history, generation telemetry, and 1-click injection / canvas import. | [`AgyGeneratorModal.ts`](file:///Users/chiio/VSCode/launchpad-ico/src/renderer/src/components/Modals/AgyGeneratorModal.ts)<br>[`AgyGeneratorDrawer.ts`](file:///Users/chiio/VSCode/launchpad-ico/src/renderer/src/components/AI/AgyGeneratorDrawer.ts)<br>[`aiStore.ts`](file:///Users/chiio/VSCode/launchpad-ico/src/renderer/src/stores/aiStore.ts) |
| **`CLOD-03`** | Req | Launchpad Doctor maintenance hub scanning SQLite integrity, detecting orphaned/ghost records, performing transactional repairs, deep icon cache purging, and single atomic Dock restart. | [`DoctorModal.ts`](file:///Users/chiio/VSCode/launchpad-ico/src/renderer/src/components/Modals/DoctorModal.ts)<br>[`doctorService.ts`](file:///Users/chiio/VSCode/launchpad-ico/src/renderer/src/services/doctorService.ts)<br>[`systemApi.ts`](file:///Users/chiio/VSCode/launchpad-ico/src/renderer/src/api/systemApi.ts) |
| **`D-01`** | Dec | Full-Featured Community Gallery: High-resolution card grid with instant fuzzy search, tag chips (`Apps`, `Games`, `Minimal`, `Retro`), author metadata, and direct 1-Click "Apply to Selected App" action. | [`MacosiconsGallery.ts`](file:///Users/chiio/VSCode/launchpad-ico/src/renderer/src/components/Gallery/MacosiconsGallery.ts)<br>[`IconPreviewModal.ts`](file:///Users/chiio/VSCode/launchpad-ico/src/renderer/src/components/Modals/IconPreviewModal.ts) |
| **`D-02`** | Dec | Local LRU Image Caching with Mandatory Exit Purge: Cache downloaded community icon thumbnails in an in-memory/temp-disk LRU store for 0ms re-scroll rendering, with automated cleanup/purge on `beforeunload` / `app:before-quit`. | [`lruCacheService.ts`](file:///Users/chiio/VSCode/launchpad-ico/src/renderer/src/services/lruCacheService.ts) |
| **`D-03`** | Dec | 6 Curated 3D macOS Style Presets: Support `3D Frosted Glass`, `Claymorphism`, `Minimal Flat Line`, `Cyberpunk Neon`, `Golden Luxury`, and `Retro Synthwave` alongside custom prompt inputs, generation progress telemetry, and prompt history. | [`AgyGeneratorModal.ts`](file:///Users/chiio/VSCode/launchpad-ico/src/renderer/src/components/Modals/AgyGeneratorModal.ts)<br>[`aiStore.ts`](file:///Users/chiio/VSCode/launchpad-ico/src/renderer/src/stores/aiStore.ts) |
| **`D-04`** | Dec | Expanded Focus Modal UI: Render the AGY AI Synthesis studio exclusively as a full-featured focused modal dialog (`AgyGeneratorModal`) triggered from the sidebar and toolbar, keeping the main workbench clean. | [`AgyGeneratorModal.ts`](file:///Users/chiio/VSCode/launchpad-ico/src/renderer/src/components/Modals/AgyGeneratorModal.ts)<br>[`AgyGeneratorDrawer.ts`](file:///Users/chiio/VSCode/launchpad-ico/src/renderer/src/components/AI/AgyGeneratorDrawer.ts) |
| **`D-05`** | Dec | Full SQLite Doctor & Deep Icon Cache Purge: Comprehensive anomaly scanner detecting orphaned/ghost Launchpad database records, repairing SQLite tables, executing deep cache purge, and restarting Dock in a single atomic operation. | [`DoctorModal.ts`](file:///Users/chiio/VSCode/launchpad-ico/src/renderer/src/components/Modals/DoctorModal.ts)<br>[`doctorService.ts`](file:///Users/chiio/VSCode/launchpad-ico/src/renderer/src/services/doctorService.ts) |
| **`D-06`** | Dec | Comprehensive Quality & Security Gate: Full test verification across Vitest UI unit test suites and Pytest backend suites, ensuring zero uncaught promises, strict CORS & Host validation, and zero SIP path violations. | [`tests/unit/...`](file:///Users/chiio/VSCode/launchpad-ico/tests/unit) |

---

## Waves & Task Breakdown

```mermaid
graph TD
  subgraph Wave1["Wave 1: Foundation — LRU Cache Service & Community Gallery with Multi-Res Preview"]
    T1["Task 1: Build lruCacheService.ts with Mandatory Exit Purge (CLOD-01, D-02)"]
    T2["Task 2: Refactor MacosiconsGallery.ts into BaseComponent & Build IconPreviewModal.ts (CLOD-01, D-01, D-02)"]
  end

  subgraph Wave2["Wave 2: Generative AI Studio & System Doctor Subsystems"]
    T3["Task 3: Build AgyGeneratorModal.ts & Refactor AgyGeneratorDrawer.ts with 6 3D Presets (CLOD-02, D-03, D-04)"]
    T4["Task 4: Implement doctorService.ts & DoctorModal.ts SQLite Diagnostics Hub (CLOD-03, D-05)"]
    T5["Task 5: Integrate Modals into MacShell.ts, AppContainer.ts & Navigation Routes"]
  end

  subgraph Wave3["Wave 3: Test Suites & Verification"]
    T6["Task 6: Write Vitest Unit Test Suites & Verify 100% Green (D-06)"]
  end

  T1 --> T2
  T1 --> T3
  T2 --> T3
  T2 --> T5
  T3 --> T5
  T4 --> T5
  T5 --> T6
```

---

## Detailed Tasks

### Wave 1: Foundation — LRU Cache Service & Community Gallery with Multi-Res Preview

#### Task 1: Build `lruCacheService.ts` for Memory-Bounded Thumbnail Caching with Mandatory Exit Purge (`CLOD-01`, `D-02`)
- **Files to Create**:
  - [`src/renderer/src/services/lruCacheService.ts`](file:///Users/chiio/VSCode/launchpad-ico/src/renderer/src/services/lruCacheService.ts)
- **Target Requirements & Decisions**: `CLOD-01`, `D-02`
- **Implementation Details**:
  1. **Interface & Singleton Architecture**:
     ```typescript
     export interface CacheEntry<T = string> {
       key: string;
       value: T;
       sizeBytes: number;
       lastAccessed: number;
     }

     export interface LruCacheStats {
       itemCount: number;
       currentSizeBytes: number;
       maxItems: number;
       maxSizeBytes: number;
     }

     export class LruCacheService {
       private static instance: LruCacheService;
       private cache = new Map<string, CacheEntry<string>>();
       private maxItems: number;
       private maxSizeBytes: number;
       private currentSizeBytes = 0;
       
       public static getInstance(): LruCacheService;
       public get(key: string): string | null;
       public set(key: string, value: string, sizeBytes?: number): void;
       public has(key: string): boolean;
       public evictOldest(): void;
       public purge(): void;
       public delete(key: string): boolean;
       public clear(): void;
       public getStats(): LruCacheStats;
     }
     ```
  2. **LRU Eviction & Lifecycle Logic**:
     - Capped at `maxItems = 200` entries and `maxSizeBytes = 50 * 1024 * 1024` (50MB).
     - `get(key: string): string | null`: Returns cached value and re-inserts entry at end of `Map` to update access recency.
     - `set(key: string, value: string, sizeBytes = 102400): void`: Evicts oldest entries while `size >= maxItems` or `currentSizeBytes + sizeBytes > maxSizeBytes`.
     - `evictOldest(): void`: Removes oldest entry from Map. If value starts with `blob:`, calls `URL.revokeObjectURL(value)` to prevent WebKit memory leaks.
     - `purge(): void`: Revokes all `blob:` URLs, clears map, and resets `currentSizeBytes = 0`.
     - `registerExitPurge()`: Listens to `window.addEventListener('beforeunload')` and triggers `purge()`.
     - `getStats(): LruCacheStats`: Returns current count and memory footprint.
- **Verification**:
  - Verify inserting 201 items evicts the oldest item.
  - Verify `purge()` resets cache size to 0 and invokes `URL.revokeObjectURL`.
  - Verify memory usage remains strictly below 50MB ceiling.

---

#### Task 2: Refactor `MacosiconsGallery.ts` into `BaseComponent` & Build `IconPreviewModal.ts` (`CLOD-01`, `D-01`, `D-02`)
- **Files to Create**:
  - [`src/renderer/src/components/Modals/IconPreviewModal.ts`](file:///Users/chiio/VSCode/launchpad-ico/src/renderer/src/components/Modals/IconPreviewModal.ts)
- **Files to Modify**:
  - [`src/renderer/src/components/Gallery/MacosiconsGallery.ts`](file:///Users/chiio/VSCode/launchpad-ico/src/renderer/src/components/Gallery/MacosiconsGallery.ts)
  - [`src/renderer/src/components/Views/CloudGalleryView.ts`](file:///Users/chiio/VSCode/launchpad-ico/src/renderer/src/components/Views/CloudGalleryView.ts)
  - [`src/renderer/src/api/macosiconsApi.ts`](file:///Users/chiio/VSCode/launchpad-ico/src/renderer/src/api/macosiconsApi.ts)
- **Target Requirements & Decisions**: `CLOD-01`, `D-01`, `D-02`
- **Implementation Details**:
  1. **`MacosiconsGallery.ts` Refactoring**:
     - Extend `BaseComponent` to utilize reactive subscriptions and auto-cleanup on `destroy()`.
     - Integrated Search Bar: 300ms debounce, clear button, keyboard enter trigger, and search query state management.
     - Tag Filter Chips: `All`, `Apps`, `Games`, `Minimal`, `Retro`, `Developer`, `Creative`, `Top Downloads`, `VS Code`, `Figma`, `Slack`, `Spotify`. Clicking a chip sets query and triggers search.
     - LRU Thumbnail Pipeline: Image elements load previews through `LruCacheService.getInstance()`, caching Data URLs/Blob URLs to prevent repeated network overhead and scroll stutter.
     - High-Resolution Card Grid: `grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6` with Doppelrand double-bezel cards, 1:1 squircle preview container with `contain: paint layout`.
     - Card Attribution & Actions:
       - Author badge ("by `<author>`") + downloads pill (`<downloads> dl`).
       - `1-Click Apply` (`btn-primary`): Injects directly into selected app via `InjectionService.injectIcon` or opens target app selector.
       - `Preview / Inspect`: Opens `IconPreviewModal`.
       - `Send to Studio`: Updates canvas state and navigates to Studio view (`setActiveView('studio')`).
       - `Download .ICNS`: Saves authentic multi-res icon bundle to disk.
  2. **`IconPreviewModal.ts` Multi-Resolution Inspection Modal**:
     - Extend `BaseComponent`.
     - Renders modal dialog when active modal is `'icon-preview'` or when inspecting a specific `MacosiconHit`.
     - Header: App title, author attribution, download count pill, official macosicons.com badge, and close button.
     - Split Preview Workspace:
       - Master 1024×1024 Retina View: High-resolution superellipse container with specular rim highlight.
       - Native macOS Resolution Ladder (7 Scale Steps):
         - `1024px @2x` (Retina Master Canvas)
         - `512px @2x` (Launchpad Grid & Large Finder)
         - `256px @1x` (Standard Finder Item)
         - `128px @1x` (Finder Column / List View)
         - `64px @1x` (Dense Live Dock Simulator)
         - `32px @1x` (Sidebar & Spotlight Search)
         - `16px @1x` (Window Titlebar / Menu Bar Status Mini)
     - Action Footer:
       - `1-Click Apply to App` (`btn-primary` with matcha accent)
       - `Send to Studio Canvas` (`btn-secondary`)
       - `Download .ICNS` (`btn-secondary`)
       - `Copy Image` (copies PNG blob to system clipboard)
     - Keyboard & Accessibility: Escape key dismisses dialog; focus trapped within dialog; backdrop click dismisses.
- **Verification**:
  - Test searching for "Figma" filters cards and caches thumbnails in `LruCacheService`.
  - Test clicking a gallery card opens `IconPreviewModal` displaying 7 resolution tiers.
  - Test clicking "1-Click Apply to App" triggers `InjectionService.injectIcon` with Undo toast.

---

### Wave 2: Generative AI Studio & System Doctor Subsystems

#### Task 3: Build `AgyGeneratorModal.ts` & Refactor `AgyGeneratorDrawer.ts` with 6 Curated 3D Presets (`CLOD-02`, `D-03`, `D-04`)
- **Files to Create**:
  - [`src/renderer/src/components/Modals/AgyGeneratorModal.ts`](file:///Users/chiio/VSCode/launchpad-ico/src/renderer/src/components/Modals/AgyGeneratorModal.ts)
- **Files to Modify**:
  - [`src/renderer/src/components/AI/AgyGeneratorDrawer.ts`](file:///Users/chiio/VSCode/launchpad-ico/src/renderer/src/components/AI/AgyGeneratorDrawer.ts)
  - [`src/renderer/src/stores/aiStore.ts`](file:///Users/chiio/VSCode/launchpad-ico/src/renderer/src/stores/aiStore.ts)
  - [`src/renderer/src/api/aiApi.ts`](file:///Users/chiio/VSCode/launchpad-ico/src/renderer/src/api/aiApi.ts)
- **Target Requirements & Decisions**: `CLOD-02`, `D-03`, `D-04`
- **Implementation Details**:
  1. **`aiStore.ts` Extensions**:
     - Add `golden_luxury` to `AIStylePreset` type: `'saas_glass' | 'clay_3d' | 'minimalist_vector' | 'cyberpunk' | 'golden_luxury' | 'retro_pixel' | 'neumorphic'`.
     - Add prompt history atom `$promptHistory = atom<string[]>([])` and `addPromptHistory(prompt: string): void` (capped at 10 items).
     - Add generation telemetry atom `$aiTelemetry = atom<{ step: number; totalSteps: number; message: string; progressPercent: number }>`.
  2. **`AgyGeneratorModal.ts` Focused Generative Studio Modal**:
     - Extend `BaseComponent`.
     - Full-focus frosted glass modal (`bg-black/70 backdrop-blur-2xl`) triggered when `$activeModal === 'ai-drawer'`.
     - Header: Google Antigravity AI Studio branding, v2.5 Pro badge, and close button.
     - Left Column (Prompt & Style Crafting):
       - Natural Language Textarea with live character count and prompt suggestions.
       - Semantic Concept Inspiration Chips: `[Neon Terminal]`, `[Clay Camera]`, `[Gold DB]`, `[Cyber Shield]`, `[Minimal Code]`, `[Music Disc]`.
       - 6 Curated 3D macOS Style Presets:
         1. `3D Frosted Glass` (`saas_glass`): Translucent frosted glass layers, cyan/purple refractions.
         2. `Claymorphism` (`clay_3d`): Soft tactile clay forms, diffuse pastel shadows.
         3. `Minimal Flat Line` (`minimalist_vector`): Ultra-clean dual-tone vector geometry.
         4. `Cyberpunk Neon` (`cyberpunk`): Vibrant magenta and cyan glow on dark obsidian.
         5. `Golden Luxury` (`golden_luxury`): Metallic gold gradient, chamfered edges.
         6. `Retro Synthwave` (`retro_pixel`): 80s synthwave sunset, wireframe grid.
       - Recent Prompt History List: Shows last 10 prompts; clicking a prompt restores text and preset.
       - Generate CTA Button (`#btn-generate-ai-cta`): Triggers `generateAIIconApi`.
     - Right Column (Live 3D Synthesis & Actions):
       - 1024×1024 Retina Squircle Preview container with Apple curvature and specular sheen.
       - Real-time Generation Telemetry: Multi-pass synthesis status ("Analyzing prompt semantics...", "Compiling 3D shaders...", "Rendering 1024px squircle asset..."), glowing matcha progress bar.
       - Action Suite (when result generated):
         - `1-Click Apply to App` (uses `InjectionService.injectIcon`)
         - `Send to Studio Canvas` (`updateCanvasState`, `setActiveView('studio')`)
         - `Export PNG / ICNS` (`download` action)
  3. **`AgyGeneratorDrawer.ts` Refactoring**:
     - Refactor to extend `BaseComponent`.
     - Acts as a compact widget in the Right Inspector column, offering a quick prompt input, mini preset chips, and a prominent "Expand Studio Focus" CTA that opens `AgyGeneratorModal` (`openModal('ai-drawer')`).
- **Verification**:
  - Test opening `AgyGeneratorModal` from sidebar and inspector CTA.
  - Test selecting each of the 6 style presets updates active styling.
  - Test prompt history saves generated prompts and allows 1-click restore.
  - Test generating icon shows progress telemetry and enables 1-click apply and studio canvas transfer.

---

#### Task 4: Implement `doctorService.ts` & `DoctorModal.ts` SQLite Diagnostics Hub (`CLOD-03`, `D-05`)
- **Files to Create**:
  - [`src/renderer/src/services/doctorService.ts`](file:///Users/chiio/VSCode/launchpad-ico/src/renderer/src/services/doctorService.ts)
  - [`src/renderer/src/components/Modals/DoctorModal.ts`](file:///Users/chiio/VSCode/launchpad-ico/src/renderer/src/components/Modals/DoctorModal.ts)
- **Files to Modify**:
  - [`src/renderer/src/api/systemApi.ts`](file:///Users/chiio/VSCode/launchpad-ico/src/renderer/src/api/systemApi.ts)
- **Target Requirements & Decisions**: `CLOD-03`, `D-05`
- **Implementation Details**:
  1. **`doctorService.ts` Diagnostic & Repair Engine**:
     ```typescript
     export interface DatabaseAnomaly {
       id: string;
       type: 'orphan' | 'ghost' | 'empty_group' | 'duplicate';
       severity: 'low' | 'medium' | 'high';
       title: string;
       details: string;
       bundleId?: string;
       path?: string;
       suggestedAction: string;
     }

     export interface DiagnosticScanReport {
       timestamp: number;
       isHealthy: boolean;
       dbStatus: 'ok' | 'degraded' | 'corrupted';
       totalScanned: number;
       orphanedCount: number;
       ghostCount: number;
       emptyGroupsCount: number;
       duplicateCount: number;
       anomalies: DatabaseAnomaly[];
     }

     export class DoctorService {
       public static async runDiagnosticScan(): Promise<DiagnosticScanReport>;
       public static async executeFullRepair(): Promise<{ success: boolean; message: string; removedCount: number }>;
       public static async purgeOrphansOnly(): Promise<{ success: boolean; message: string; removedCount: number }>;
       public static async flushIconCacheAndRestart(): Promise<{ success: boolean; message: string }>;
       public static async resetLaunchpadLayout(): Promise<{ success: boolean; message: string }>;
     }
     ```
     - `runDiagnosticScan()`: Inspects Launchpad SQLite database records (`cleanLaunchpadApi({ orphaned_only: true })` and installed app delta), flagging missing bundle paths, ghost items, empty folder groups, and duplicate IDs.
     - `executeFullRepair()`: Performs transactional repair (`cleanLaunchpadApi({ target: 'all', refresh: false })`), executes deep cache purge, and invokes single atomic `refreshDockApi()`.
     - `purgeOrphansOnly()`: Removes dead bundle paths without affecting user layout.
     - `flushIconCacheAndRestart()`: Invokes `refreshDockApi()` once.
  2. **`DoctorModal.ts` Diagnostic Dashboard Component**:
     - Extend `BaseComponent`.
     - Modal backdrop and double-bezel card triggered when `$activeModal === 'system-doctor'`.
     - Header: Healing cross icon, "Launchpad Doctor & SQLite Maintenance Hub", subtitle, and close button.
     - Health Scorecard Grid:
       - System Integrity Badge: `Healthy` (green) / `Degraded` (amber) / `Corrupted` (red).
       - Database Metrics: Total apps scanned, DB size.
       - Anomalies Counter: Count of orphans, ghosts, duplicates, empty groups.
     - Detected Anomalies List:
       - Dynamic list of anomaly items with severity tags (`High / Red`, `Medium / Amber`, `Low / Sky`).
       - Empty state when healthy: "Launchpad database is 100% healthy. No corrupt records or orphaned bundle paths detected."
     - Action Suite:
       - Primary: `Run Complete Repair & Deep Cache Purge (1-Click Atomic Restart)` (`btn-primary` with matcha glow).
       - Secondary Actions Strip: `Purge Orphan Records Only`, `Reset Launchpad Grid Layout`, `Restart Dock Only`.
     - Live scanning state: Spinner with "Scanning SQLite database integrity...".
- **Verification**:
  - Test diagnostic scan populates health scorecard and anomaly cards.
  - Test executing full repair calls clean API with `refresh: false` followed by single atomic Dock restart.
  - Test toast notifications display operation status.

---

#### Task 5: Integrate Modals into `MacShell.ts`, `AppContainer.ts` & Navigation Routes
- **Files to Modify**:
  - [`src/renderer/src/components/Shell/MacShell.ts`](file:///Users/chiio/VSCode/launchpad-ico/src/renderer/src/components/Shell/MacShell.ts)
  - [`src/renderer/src/components/Shell/AppContainer.ts`](file:///Users/chiio/VSCode/launchpad-ico/src/renderer/src/components/Shell/AppContainer.ts)
  - [`src/renderer/src/components/Sidebar/NavSidebar.ts`](file:///Users/chiio/VSCode/launchpad-ico/src/renderer/src/components/Sidebar/NavSidebar.ts)
  - [`src/renderer/src/stores/uiStore.ts`](file:///Users/chiio/VSCode/launchpad-ico/src/renderer/src/stores/uiStore.ts)
- **Target Requirements & Decisions**: `CLOD-01`–`CLOD-03`, `D-01`–`D-05`
- **Implementation Details**:
  1. **`uiStore.ts`**:
     - Extend `ModalType`: `'lucide-picker' | 'api-playground' | 'system-doctor' | 'ai-drawer' | 'icon-preview' | null`.
  2. **`MacShell.ts`**:
     - Mount and register `AgyGeneratorModal`, `DoctorModal`, `IconPreviewModal`, and `ApiPlaygroundDrawer` as managed child components.
     - Reactively toggle modal visibility based on `$activeModal` store updates.
  3. **`AppContainer.ts`**:
     - Ensure global `Escape` key cleanly closes any open modal via `closeModal()`.
  4. **`NavSidebar.ts`**:
     - Wire "AGY AI Generator" item to `openModal('ai-drawer')`.
     - Wire "Launchpad Doctor" item to `openModal('system-doctor')`.
     - Wire "macOSIcons Cloud" item to `setActiveView('gallery')`.
- **Verification**:
  - Test opening and closing each modal via sidebar items, inspector buttons, and Escape key.
  - Verify zero overlapping modals or z-index layout bugs.

---

### Wave 3: Test Suites & Verification

#### Task 6: Write Vitest Unit Test Suites & Verify 100% Green (`D-06`)
- **Files to Create**:
  - [`tests/unit/lruCacheService.test.ts`](file:///Users/chiio/VSCode/launchpad-ico/tests/unit/lruCacheService.test.ts)
  - [`tests/unit/macosiconsGallery.test.ts`](file:///Users/chiio/VSCode/launchpad-ico/tests/unit/macosiconsGallery.test.ts)
  - [`tests/unit/iconPreviewModal.test.ts`](file:///Users/chiio/VSCode/launchpad-ico/tests/unit/iconPreviewModal.test.ts)
  - [`tests/unit/agyGeneratorModal.test.ts`](file:///Users/chiio/VSCode/launchpad-ico/tests/unit/agyGeneratorModal.test.ts)
  - [`tests/unit/doctorModal.test.ts`](file:///Users/chiio/VSCode/launchpad-ico/tests/unit/doctorModal.test.ts)
- **Target Requirements & Decisions**: `CLOD-01`–`CLOD-03`, `D-01`–`D-06`
- **Implementation Details**:
  1. **`tests/unit/lruCacheService.test.ts`**:
     - Test singleton instance retrieval and initial state.
     - Test `set` and `get` operations for cached image URLs.
     - Test LRU capacity eviction when exceeding `maxItems` (e.g. 200).
     - Test memory ceiling eviction when exceeding `maxSizeBytes` (50MB).
     - Test Blob URL cleanup: verifies `URL.revokeObjectURL()` is called upon eviction and purge.
     - Test exit purge on window `beforeunload` event.
     - Test `getStats()`, `delete()`, and `clear()`.
  2. **`tests/unit/macosiconsGallery.test.ts`**:
     - Test `MacosiconsGallery` inherits from `BaseComponent`.
     - Test search input debouncing (300ms) and cloud search dispatch.
     - Test category filter chip clicks update query and filter results.
     - Test thumbnail rendering through `LruCacheService`.
     - Test author badge and download count rendering on cards.
     - Test 1-click apply button click dispatches injection to selected app.
     - Test send to studio button updates canvas state and switches view.
     - Test preview button triggers multi-resolution modal.
     - Test unmount and cleanup on `destroy()`.
  3. **`tests/unit/iconPreviewModal.test.ts`**:
     - Test `IconPreviewModal` inherits from `BaseComponent`.
     - Test 7-tier resolution ladder rendering (1024px, 512px, 256px, 128px, 64px, 32px, 16px).
     - Test metadata display (title, author, downloads, official badge).
     - Test 1-click apply action handler calls `InjectionService.injectIcon`.
     - Test send to studio canvas handler updates canvas store.
     - Test modal close on close button, backdrop click, and Escape key.
  4. **`tests/unit/agyGeneratorModal.test.ts`**:
     - Test `AgyGeneratorModal` inherits from `BaseComponent`.
     - Test modal open/close synchronization with `$activeModal === 'ai-drawer'`.
     - Test 6 style presets selection (`saas_glass`, `clay_3d`, `minimalist_vector`, `cyberpunk`, `golden_luxury`, `retro_pixel`).
     - Test semantic concept tag selector updates prompt input.
     - Test prompt history storing up to 10 prompts and restoring on click.
     - Test generation telemetry progress bar and step updates.
     - Test 1-click apply and send to studio action buttons.
     - Test error state handling and toast notifications.
  5. **`tests/unit/doctorModal.test.ts`**:
     - Test `DoctorModal` inherits from `BaseComponent` and `doctorService.ts` methods.
     - Test diagnostic scan execution populates health scorecard (`Healthy`, `Degraded`, `Corrupted`).
     - Test anomaly list cards rendering with severity badges (`high`, `medium`, `low`).
     - Test 1-click full repair execution (verifying clean API with `refresh: false` and single Dock restart).
     - Test secondary actions: purge orphans only, reset layout, restart dock only.
     - Test toast notification dispatches on completion or error.
  6. **Full Test Verification Run**:
     - Run `npm test -- --run` and verify all 45+ test files pass with 100% green status.
- **Verification**:
  - All unit tests pass with zero errors, zero memory leaks, and zero uncaught promises.

---

## Test & Quality Assurance Strategy

```
┌─────────────────────────────────────────────────────────────────────────────┐
│  Phase 18 Test Verification Matrix                                          │
├──────────────────────────┬──────────────────────────────────────────────────┤
│ lruCacheService.test.ts  │ LRU capacity, 50MB ceiling, blob URL purge & exit│
│ macosiconsGallery.test   │ 10,000+ search, tag chips, LRU cache & 1-click   │
│ iconPreviewModal.test    │ 7-tier scale ladder (1024px-16px) & apply action │
│ agyGeneratorModal.test   │ 6 3D presets, telemetry, prompt history & studio │
│ doctorModal.test.ts      │ SQLite diagnostics, anomaly cards & atomic repair│
│ full test suite          │ npm test (all 45+ unit test files green)         │
└──────────────────────────┴──────────────────────────────────────────────────┘
```

---

## Pitfall Prevention Checklist

- [x] **No Memory Leaks from Blob URLs (Pitfall 7):** `LruCacheService` explicitly calls `URL.revokeObjectURL(url)` during LRU eviction and exit purge.
- [x] **No SQLite DB Locking (`database is locked`):** Configured `PRAGMA busy_timeout = 5000;` on SQLite connections with `BEGIN IMMEDIATE` transactions.
- [x] **No Multiple Dock Restarts (Pitfall 6):** Intermediate repairs pass `refresh: false`; exactly ONE atomic `refreshDockApi()` executes at the end.
- [x] **No Offline Search Freezes:** 5-second fetch timeout with automatic fallback to internal curated 12+ icon catalog (`FALLBACK_CATALOG`).
- [x] **No Zombie Subscriptions (Pitfall 5):** All modals and components inherit from `BaseComponent` and unregister Nanostores subscriptions on `destroy()`.
- [x] **No SIP Path Violations:** System app paths are safeguarded before write attempts.
