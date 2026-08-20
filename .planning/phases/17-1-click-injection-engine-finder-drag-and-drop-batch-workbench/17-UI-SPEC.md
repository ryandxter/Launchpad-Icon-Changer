# Phase 17: 1-Click Injection Engine, Finder Drag-and-Drop & Batch Workbench - UI/UX Specification

**Domain:** macOS Electron Desktop UI / Liquid Glassmorphism / Batch Workbench / Dropzone Micro-Interactions  
**Designed:** 2026-08-20  
**Phase:** 17 (Wave 3: Injection Engine & Batch Operations)  
**Requirements Covered:** `INJC-01`, `INJC-02`, `INJC-03`  
**Decisions Covered:** `D-01`, `D-02`, `D-03`, `D-04`, `D-05`, `D-06`  

---

## 1. Visual Language & Token Architecture

Phase 17 adheres strictly to the **Liquid Dark Glass** design language with **Doppelrand double-bezel geometry** (`inset 0 1px 1px 0 rgba(255,255,255,0.15)` + `1px border`), OLED Obsidian backdrop (`#080f0a` / `#0c140e`), and Organic Matcha accents (`#22c55e` / `#16a34a`).

```
┌──────────────────────────────────────────────────────────────────────────────┐
│  OLED Obsidian Backdrop (#080f0a)                                            │
│  ┌────────────────────────────────────────────────────────────────────────┐  │
│  │  Doppelrand Outer Hairline: border border-white/10                      │  │
│  │  Doppelrand Inner Specular: inset 0 1px 1px 0 rgba(255,255,255,0.15)     │  │
│  │  Card Surface: bg-surface-container-lowest/80 (contain: paint)          │  │
│  │  Accent Highlight: ring-2 ring-primary ring-offset-2 ring-offset-bg     │  │
│  └────────────────────────────────────────────────────────────────────────┘  │
└──────────────────────────────────────────────────────────────────────────────┘
```

---

## 2. Component Specifications

### 2.1 Batch Workbench View (`#view-batch-workbench`)

The Batch Workbench view acts as an operational command center for managing bulk icon replacements.

```
┌──────────────────────────────────────────────────────────────────────────────────────────────────┐
│  [layers] Batch Workbench                                              [Deselect] [Auto-Match]  │
│  Review & orchestrate bulk community matching and multi-app icon injection.    [Apply Studio] [Inject] │
├──────────────────────────────────────────────────────────────────────────────────────────────────┤
│  ⚡ Processing 4 of 12 (Safari.app) • 33%                    [=================--------] [Cancel] │
├──────────────────────────────────────────────────────────────────────────────────────────────────┤
│  Target App                   │ Transfer │ Replacement Match                 │ Status   │ Actions│
├───────────────────────────────┼──────────┼───────────────────────────────────┼──────────┼────────┤
│  [📦] Visual Studio Code      │   ──>    │ [✨] VS Code Cyber Neon (NeonDev) │ Matched  │ [Swap] │
│      com.microsoft.VSCode     │          │      1024×1024 • .ICNS            │          │ [Skip] │
├───────────────────────────────┼──────────┼───────────────────────────────────┼──────────┼────────┤
│  [📦] Slack                   │   ──>    │ [✨] Slack Glass (DesignCraft)    │ Matched  │ [Swap] │
│      com.tinyspeck.slackmacgap│          │      1024×1024 • .ICNS            │          │ [Skip] │
├───────────────────────────────┼──────────┼───────────────────────────────────┼──────────┼────────┤
│  [📦] Warp Terminal           │   ──>    │ [🎨] Studio Canvas Artwork        │ Studio   │ [Apply]│
│      dev.warp.Warp-Stable     │          │      Retina Squircle 1024px       │ Ready    │ [Skip] │
└──────────────────────────────────────────────────────────────────────────────────────────────────┘
```

#### 2.1.1 Header Toolbar
- **Title & Badge:** Material Symbol `layers` in primary matcha green, View Title "Batch Workbench", Subtitle text with current selection count badge (`pill-badge`: `bg-primary-container text-on-primary-container text-[11px] font-mono px-2.5 py-0.5 rounded-full`).
- **Action Strip:**
  - `Deselect All` (`btn-secondary`): `px-3 py-1.5 rounded-lg border border-glass-border bg-surface-container-lowest text-xs text-on-surface-variant hover:text-primary`.
  - `Auto-Match Community` (`btn-primary`): `px-3.5 py-1.5 rounded-lg bg-primary hover:bg-primary-hover text-on-primary text-xs font-semibold flex items-center gap-1.5 shadow-sm`.
  - `Apply Studio Artwork` (`btn-secondary`): `px-3.5 py-1.5 rounded-lg bg-surface-container-high hover:bg-surface-container-highest text-on-surface text-xs font-semibold flex items-center gap-1.5 border border-glass-border`.
  - `Inject All Matched` (`btn-accent`): `px-4 py-1.5 rounded-lg bg-emerald-500 hover:bg-emerald-400 text-zinc-950 text-xs font-bold flex items-center gap-1.5 shadow-md`.

#### 2.1.2 Real-Time Queue Telemetry Progress Banner (`#batch-view-progress`)
- **Container:** `py-3 px-4 rounded-xl bg-surface-container-lowest/90 border border-primary/20 flex flex-col gap-2 shadow-inner mb-3 transition-all duration-300`.
- **Top Row:**
  - Left: Animated pulse indicator + Status Label ("Injecting 4/12: Slack.app..." or "Restarting macOS Dock & Refreshing Caches...").
  - Right: Progress Percentage (`33%`) + `[Cancel Batch]` button (`px-2 py-0.5 rounded text-[11px] font-semibold bg-red-500/20 text-red-400 border border-red-500/30 hover:bg-red-500/30`).
- **Progress Track:** `w-full h-2 rounded-full bg-surface-container overflow-hidden`.
- **Progress Bar:** `h-full bg-primary rounded-full transition-all duration-200 shadow-[0_0_12px_rgba(34,197,94,0.5)]`.

#### 2.1.3 Multi-App Comparison Table (`#batch-table`)
- **Row Anatomy (`.batch-row`):**
  - **Left Section (Target App):**
    - 40px squircle preview container (`w-10 h-10 rounded-[22.5%] bg-white/5 border border-white/10 p-1 shrink-0`).
    - App Name (`text-xs font-semibold text-on-surface truncate`).
    - Bundle ID (`text-[10px] font-mono text-on-surface-variant truncate`).
    - Native/Custom Badge (`text-[9px] px-1.5 py-0.2 rounded font-medium`).
  - **Center Indicator:** `span.material-symbols-outlined text-[16px] text-primary/60` (`arrow_forward`).
  - **Right Section (Candidate Match / Studio Icon):**
    - 40px squircle match preview container with high-res icon image.
    - Match Title (`text-xs font-semibold text-on-surface truncate`).
    - Match Details (`text-[10px] text-on-surface-variant truncate` — e.g. "by ryandxter • 1024×1024").
  - **Status Pill:**
    - `Matched`: `bg-emerald-500/15 text-emerald-400 border border-emerald-500/25`
    - `Searching`: `bg-sky-500/15 text-sky-400 border border-sky-500/25 animate-pulse`
    - `Not Found`: `bg-amber-500/15 text-amber-400 border border-amber-500/25`
    - `Injected`: `bg-emerald-400/20 text-emerald-300 ring-1 ring-emerald-500/40`
    - `Error`: `bg-red-500/15 text-red-400 border border-red-500/25`
    - `Skipped`: `bg-zinc-800 text-zinc-500 border border-white/5`
  - **Action Tools:**
    - Swap Match Button (`material-symbols-outlined text-[15px]` `swap_horiz`): Opens popover with alternative community icon hits.
    - Skip Toggle (`material-symbols-outlined text-[15px]` `visibility_off`): Temporarily excludes item from queue.
    - Remove Item (`material-symbols-outlined text-[15px]` `close`): Deselects app from batch.

---

### 2.2 Sandboxed Finder Drag-and-Drop Dropzones (`INJC-02`)

#### 2.2.1 `AppCard` Direct Ingestion Dropzone
- **Hover/Drag State (`.drop-highlight`):**
  - Outer double-bezel ring activates: `ring-2 ring-primary ring-offset-2 ring-offset-zinc-950 scale-[1.02] shadow-2xl transition-all duration-150`.
  - Icon squircle glows with emerald backdrop: `bg-primary/20 border-primary/40`.
  - Temporary drop prompt replaces badges: `<span class="text-[10px] font-bold text-primary animate-bounce">Drop to Inject Icon</span>`.
- **Drop Handling:**
  - Instantly loads dropped image data into memory and calls `injectIconApi({ app_path, app_name, icon_path, icon_b64, refresh: true })`.
  - Optimistically sets `$apps` custom icon pill to `Custom`.
  - Dispatches toast with `[Undo]` button.

#### 2.2.2 `SquircleCanvas` & `StudioWorkspace` Dropzone
- **Drag Hover Visual:**
  - Outer canvas container scales slightly: `scale-[1.02] ring-2 ring-white/60`.
  - Centered frosted glass drag overlay fades in: `opacity-100 scale-100 pointer-events-auto backdrop-blur-md bg-black/75 border-2 border-dashed border-white/60`.
  - Text badge displays: "Drop PNG, JPG, SVG, ICNS or .app bundle — Applies Apple Superellipse Squircle Mask".
- **Drop Handling:**
  - If image file: reads as Data URL and instantiates `HTMLImageElement`, triggering `setCustomImage(dataUrl, img)`.
  - If `.app` bundle: extracts app icon via `/api/icon` and populates canvas with current artwork.

#### 2.2.3 `BatchWorkbenchView` Multi-App Dropzone
- **Drag Hover Visual:**
  - When dragging 1 or more `.app` bundles over the Workbench, a dashed border overlay illuminates: `border-2 border-dashed border-primary/60 bg-primary/5 rounded-2xl flex items-center justify-center gap-2`.
  - Banner text: "Drop .app bundles here to add to Batch Selection Queue".

---

### 2.3 1-Click Injection & Undo Toast System (`INJC-01`, `D-01`, `D-02`)

#### 2.3.1 Success Toast with Instant Undo Trigger
- **Layout & Styling:**
  - Toast Card: `backdrop-blur-2xl bg-zinc-900/90 border border-white/10 shadow-2xl p-3.5 flex flex-col gap-2 rounded-xl`.
  - Left Icon: `w-7 h-7 rounded-lg bg-emerald-500/15 text-emerald-400 border border-emerald-500/20 flex items-center justify-center`.
  - Message: `Icon successfully injected into Figma.app`.
  - Action Button (`.toast-action-btn`):
    - Text: `Undo`
    - Class: `px-2.5 py-1 text-xs font-semibold rounded-md bg-zinc-800 hover:bg-zinc-700 text-zinc-200 border border-white/10 hover:border-white/20 transition-colors shadow-xs cursor-pointer flex items-center gap-1`.
    - Micro-interaction: Clicking `Undo` invokes `undoInjection(appPath)`, restores factory icon, and reverts the UI state.
  - Auto-dismiss countdown bar: `h-0.5 bg-emerald-400/40 rounded-full animate-progress-countdown`.

---

## 3. Comprehensive State Matrix

| Component | State | Visual Styling & Classes | Interactive Behavior |
|---|---|---|---|
| **AppCard** | Idle (Native) | `bg-zinc-900/75 border-white/10 hover:border-white/20` | Click selects; hover reveals quick actions |
| **AppCard** | Idle (Custom) | `bg-zinc-900/75 border-white/10` + `Custom` emerald pill | Click selects; reveals 1-click Restore button |
| **AppCard** | Selected | `bg-zinc-800/90 border-white/40 ring-1 ring-white/30 scale-[1.01]` | Shift/Cmd selection active |
| **AppCard** | Drag Hover | `ring-2 ring-primary ring-offset-2 ring-offset-zinc-950 scale-[1.02]` | Ready to accept drop; `dropEffect = 'copy'` |
| **AppCard** | Injecting | `opacity-50 pointer-events-none` | Showing optimistic loading spinner |
| **Batch Row** | Idle / Matched | `bg-surface-container-lowest/80 border-glass-border hover:border-primary/40` | Ready for batch execution |
| **Batch Row** | Searching | `bg-surface-container/50` + `animate-pulse` status chip | Fetching macOSIcons metadata |
| **Batch Row** | Skipped | `opacity-40 grayscale border-dashed border-white/10` | Excluded from batch injection |
| **Batch Row** | Injected | `bg-emerald-500/5 border-emerald-500/30` + checkmark | Successful injection |
| **Batch Row** | Error | `bg-red-500/5 border-red-500/30` + warning icon | Error tooltip with failure reason |
| **Progress Bar**| Active Queue | `h-2 bg-surface-container` with `bg-primary shadow-glow` | Width matches `current / total * 100%` |
| **Toast** | Success + Undo | `bg-zinc-900/90 border-white/10 shadow-2xl` with `[Undo]` button | 4000ms duration, dismissable |

---

## 4. Animation & Kinetic Curves

- **Drop Highlight Glow In:** `cubic-bezier(0.16, 1, 0.3, 1)` duration `150ms`.
- **Floating Batch Bar Slide Up:** `cubic-bezier(0.16, 1, 0.3, 1)` duration `300ms`, `translateY(0)` from `translateY(24px)`.
- **Progress Bar Step:** `ease-out` duration `200ms`.
- **Toast Entrance:** `cubic-bezier(0.16, 1, 0.3, 1)` duration `250ms`, `translateX(0)` from `translateX(40px)`.

---

## 5. Keyboard Navigation & Accessibility

- `⌘4`: Jump directly to Batch Workbench view (`setActiveView('batch')`).
- `⌘1`: Return to App Explorer view.
- `Escape`: Cancel running batch queue or close active modal.
- `Space` / `Enter` on Batch Row: Toggle selection or swap match.
- `aria-live="polite"` on progress telemetry banner and toast notifications.
- `role="table"` and `role="row"` on multi-app comparison table with proper header associations.

---
*Phase 17 UI/UX Specification generated for: Launchpad Icon Studio & Changer (Milestone v4.0)*  
*Timestamp: 2026-08-20*
