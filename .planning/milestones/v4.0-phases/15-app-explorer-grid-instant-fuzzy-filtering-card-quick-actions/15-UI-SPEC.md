# Phase 15: App Explorer Grid, Instant Fuzzy Filtering & Card Quick-Actions — UI Specification & Design Contract

**Phase:** 15 — App Explorer Grid, Instant Fuzzy Filtering & Card Quick-Actions  
**Domain:** Liquid Dark Glass macOS UI / Application Explorer / Keyboard & Multi-Selection Contract  
**Created:** 2026-08-20  
**Status:** Approved for Implementation  

---

## 1. Visual Hierarchy & Workspace Anatomy

`AppExplorerView` occupies the full central workspace router viewport (`flex-1 flex flex-col min-w-0 min-h-0 h-full overflow-hidden relative select-none`). It is structured into three primary visual zones:

```
┌────────────────────────────────────────────────────────────────────────────────────────────────────────┐
│ 1. EXPLORER TOOLBAR & FILTER BAR (`h-14`, sticky top, backdrop blur)                                   │
│  [ 🔍 Search apps... (⌘K) [✕] ]   [ All ] [ Custom ] [ Native ] [ Running ] [ System ]   [⊞ Grid / ☰ List] │
├────────────────────────────────────────────────────────────────────────────────────────────────────────┤
│ 2. MAIN APPLICATION VIEWPORT (Scrollable, `contain: paint layout`)                                     │
│                                                                                                        │
│  GRID MODE:                                                                                            │
│  ┌────────────────────────┐ ┌────────────────────────┐ ┌────────────────────────┐                      │
│  │ ┌────────────────────┐ │ │ ┌────────────────────┐ │ │ ┌────────────────────┐ │                      │
│  │ │    80px SQUIRCLE   │ │ │ │    80px SQUIRCLE   │ │ │ │    80px SQUIRCLE   │ │                      │
│  │ │     ICON PREVIEW   │ │ │ │     ICON PREVIEW   │ │ │ │     ICON PREVIEW   │ │                      │
│  │ │  [Hover Overlay:   │ │ │ │  [Hover Overlay:   │ │ │ │  [Hover Overlay:   │ │                      │
│  │ │   Studio Cloud     │ │ │ │   Studio Cloud     │ │ │ │   Studio Cloud     │ │                      │
│  │ │   Restore Finder]  │ │ │ │   Restore Finder]  │ │ │ │   Restore Finder]  │ │                      │
│  │ └────────────────────┘ │ │ └────────────────────┘ │ │ └────────────────────┘ │                      │
│  │  Application Name      │ │  Application Name      │ │  Application Name      │                      │
│  │  com.bundle.identifier │ │  com.bundle.identifier │ │  com.bundle.identifier │                      │
│  │  [Custom] [● Running]  │ │  [Native]              │ │  [Custom]              │                      │
│  └────────────────────────┘ └────────────────────────┘ └────────────────────────┘                      │
│                                                                                                        │
│  OR LIST MODE (Row strips: Checkbox | 48px Icon | Name & BundleID | Status Pills | Action Strip)        │
├────────────────────────────────────────────────────────────────────────────────────────────────────────┤
│ 3. FLOATING BATCH ACTION BAR (`absolute bottom-6 left-1/2 -translate-x-1/2`, conditional on count > 0) │
│  ┌──────────────────────────────────────────────────────────────────────────────────────────────────┐  │
│  │  [ 12 Apps Selected ]  │  [✓ Select All]  [✕ Deselect]  │  [⚡ Auto-Match]  [↺ Restore]  [Workbench ➔]│  │
│  └──────────────────────────────────────────────────────────────────────────────────────────────────┘  │
└────────────────────────────────────────────────────────────────────────────────────────────────────────┘
```

---

## 2. Component Specifications

### 2.1 Explorer Toolbar & Filter Bar (`ExplorerToolbar`)

#### Visual Specifications
- **Container:** `w-full h-14 px-5 py-2.5 flex items-center justify-between gap-3 border-b border-glass-border bg-surface/80 backdrop-blur-[30px] shrink-0 z-20`.
- **Search Input Box (`#app-search-input`):**
  - Container: `relative flex-1 max-w-[320px] min-w-[180px]`.
  - Leading Icon: `material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-zinc-400 text-[18px] pointer-events-none` (`search`).
  - Text Input: `w-full bg-zinc-900/80 border border-white/10 hover:border-white/20 focus:border-white/40 focus:ring-1 focus:ring-white/30 rounded-xl py-1.5 pl-9 pr-14 text-xs text-zinc-100 placeholder:text-zinc-500 outline-none transition-all shadow-inner`.
  - Keyboard Badge: `absolute right-2.5 top-1/2 -translate-y-1/2 text-[10px] font-mono px-1.5 py-0.5 rounded bg-zinc-800 text-zinc-400 border border-white/10 pointer-events-none select-none` (`⌘K`).
  - Clear Button: Appears when text length $>0$, replaces ⌘K badge with `close` button.
- **Category Filter Chips Bar:**
  - Container: `flex items-center gap-1.5 overflow-x-auto no-scrollbar py-1`.
  - Pills:
    - `All` (`all`) — Default view.
    - `Custom Icons` (`custom`) — Filter apps with `has_custom_icon === true`.
    - `Default Icons` (`native`) — Filter apps with `has_custom_icon === false`.
    - `Running` (`running`) — Filter apps currently running in macOS.
    - `System Apps` (`system`) — Filter macOS `/System/Applications` bundles.
  - Active Pill Style: `bg-white text-zinc-950 font-semibold px-3 py-1 rounded-full text-xs shadow-sm transition-all cursor-pointer`.
  - Inactive Pill Style: `bg-zinc-900/80 hover:bg-zinc-800/80 text-zinc-300 border border-white/10 px-3 py-1 rounded-full text-xs transition-colors cursor-pointer`.
- **Layout Switcher & Action Controls:**
  - Segmented Control: `flex items-center bg-zinc-900/80 border border-white/10 rounded-xl p-0.5`.
  - Grid Button (`grid_view`): `p-1.5 rounded-lg text-xs transition-all cursor-pointer` (`bg-zinc-800 text-white shadow-sm` when active; `text-zinc-400 hover:text-zinc-200` when inactive).
  - List Button (`view_list`): `p-1.5 rounded-lg text-xs transition-all cursor-pointer` (`bg-zinc-800 text-white shadow-sm` when active; `text-zinc-400 hover:text-zinc-200` when inactive).
  - Counter Summary: `text-xs text-zinc-400 font-medium whitespace-nowrap` (e.g., *"Showing 48 of 124 apps"*).

---

### 2.2 AppCard Component (`AppCard`)

#### 2.2.1 Grid Mode Layout
- **Card Wrapper:**
  - `relative flex flex-col items-center text-center p-4 rounded-2xl border transition-all duration-200 cursor-pointer group select-none`
  - Unselected: `bg-zinc-900/75 hover:bg-zinc-800/80 border-white/10 hover:border-white/20 shadow-md hover:shadow-xl hover:-translate-y-0.5`
  - Selected: `bg-zinc-800/90 border-white/40 ring-1 ring-white/30 shadow-lg scale-[1.01]`
  - CSS Containment: `contain: paint layout;`
- **80px Squircle Icon Container:**
  - Geometry: `w-20 h-20 rounded-[22.5%] bg-white/5 border border-white/10 p-2 flex items-center justify-center relative overflow-hidden shadow-inset-sheen mb-3`
  - Icon Image: `w-full h-full object-contain drop-shadow-[0_4px_10px_rgba(0,0,0,0.4)]` with `loading="lazy"`.
- **Card Typography:**
  - Title: `text-sm font-semibold text-zinc-100 truncate max-w-full tracking-tight mb-0.5`
  - Subtitle: `text-[11px] font-mono text-zinc-400 truncate max-w-full mb-2.5` (Displays `app.bundle_id` or formatted path).
- **Status Badges Row:**
  - Container: `flex items-center justify-center gap-1.5 flex-wrap`
  - Status Pills rendered according to active conditions (Custom / Native / Running / System).
- **Hover Quick-Actions Overlay:**
  - Overlay Surface: `absolute inset-0 bg-black/70 backdrop-blur-md rounded-[22.5%] opacity-0 group-hover:opacity-100 transition-all duration-200 flex items-center justify-center gap-1.5 p-1.5 z-10 scale-95 group-hover:scale-100`
  - Action Buttons:
    1. **Edit in Studio:** `w-7 h-7 rounded-lg bg-white/15 hover:bg-white text-white hover:text-black flex items-center justify-center transition-all shadow-sm cursor-pointer` (`palette`, tooltip: *"Edit in Studio"*).
    2. **Cloud Search:** `w-7 h-7 rounded-lg bg-white/15 hover:bg-white text-white hover:text-black flex items-center justify-center transition-all shadow-sm cursor-pointer` (`travel_explore`, tooltip: *"Search macOSIcons"*).
    3. **Restore Factory:** `w-7 h-7 rounded-lg bg-white/15 hover:bg-red-500 text-white hover:text-white flex items-center justify-center transition-all shadow-sm cursor-pointer` (`undo`, tooltip: *"Restore Factory Icon"*; hidden if native).
    4. **Reveal in Finder:** `w-7 h-7 rounded-lg bg-white/15 hover:bg-white text-white hover:text-black flex items-center justify-center transition-all shadow-sm cursor-pointer` (`folder_open`, tooltip: *"Reveal in Finder"*).

#### 2.2.2 List Mode Layout
- **Row Wrapper:**
  - `relative flex items-center justify-between gap-3 px-4 py-2.5 rounded-xl border transition-all duration-150 cursor-pointer group select-none`
  - Unselected: `bg-zinc-900/75 hover:bg-zinc-800/80 border-white/10 hover:border-white/20 shadow-sm`
  - Selected: `bg-zinc-800/90 border-white/40 ring-1 ring-white/30 shadow-sm`
  - CSS Containment: `contain: paint layout;`
- **Left Column:**
  - Checkbox: `w-4 h-4 rounded accent-white cursor-pointer shrink-0`
  - 48px Icon: `w-12 h-12 rounded-[22.5%] bg-white/5 border border-white/10 p-1 flex items-center justify-center overflow-hidden shrink-0 shadow-inset-sheen`
  - Metadata Block:
    - Name: `text-xs font-semibold text-zinc-100 truncate`
    - Bundle ID: `text-[10px] font-mono text-zinc-400 truncate`
- **Center Column:**
  - Status Badges: `flex items-center gap-1.5 shrink-0`
- **Right Column (Hover Action Strip):**
  - `flex items-center gap-1 opacity-80 group-hover:opacity-100 transition-opacity shrink-0`
  - Action buttons with mini labels and tooltips.

---

### 2.3 Floating Batch Action Bar (`FloatingBatchBar`)

#### Visual Specifications
- **Positioning:** `absolute bottom-6 left-1/2 -translate-x-1/2 z-30 flex items-center gap-3`.
- **Dimensions & Geometry:** `px-5 py-3 rounded-2xl min-w-[420px] max-w-[92vw]`.
- **Material & Doppelrand Bezel:**
  - Base Fill: `bg-surface/85 backdrop-blur-[40px] border border-glass-border`
  - Inset Specular Sheen: `box-shadow: inset 0 1px 1px 0 rgba(255, 255, 255, 0.18), 0 20px 50px rgba(0, 0, 0, 0.65)`
- **Content Elements:**
  1. **Selection Counter Badge:** `bg-white text-zinc-950 font-bold text-xs px-2.5 py-1 rounded-full shadow-sm` (e.g. *"12 Selected"*).
  2. **Select All / Deselect Action:** `text-xs text-zinc-300 hover:text-white font-medium transition-colors cursor-pointer` (`Select All` / `Deselect`).
  3. **Separator:** `w-px h-4 bg-white/15`.
  4. **Batch Auto-Match Button:** `bg-emerald-500 hover:bg-emerald-400 text-zinc-950 font-semibold text-xs px-3 py-1.5 rounded-xl transition-colors flex items-center gap-1.5 shadow-sm cursor-pointer` (`cloud_download` "Auto-Match").
  5. **Batch Restore Button:** `bg-zinc-800 hover:bg-red-500 hover:text-white text-zinc-200 font-semibold text-xs px-3 py-1.5 rounded-xl border border-white/10 transition-colors flex items-center gap-1.5 shadow-sm cursor-pointer` (`undo` "Restore").
  6. **Open in Workbench Button:** `bg-zinc-800 hover:bg-zinc-700 text-zinc-100 font-semibold text-xs px-3 py-1.5 rounded-xl border border-white/10 transition-colors flex items-center gap-1.5 shadow-sm cursor-pointer` (`layers` "Workbench" `arrow_forward`).
  7. **Dismiss Button:** `text-zinc-400 hover:text-white p-1 transition-colors cursor-pointer` (`close`).

#### Kinetic Animation
- **Mount/Slide-Up:** `transition: all 0.3s cubic-bezier(0.16, 1, 0.3, 1);`
- **When Active (`count > 0`):** `transform: translate(-50%, 0); opacity: 1; pointer-events: auto;`
- **When Inactive (`count === 0`):** `transform: translate(-50%, 24px); opacity: 0; pointer-events: none;`

---

### 2.4 Sleek Glass Empty State (`EmptyState`)

When no applications match search/filter criteria:

```
┌────────────────────────────────────────────────────────────────────────────────────────────────────────┐
│                                                                                                        │
│                                           ┌──────────────┐                                             │
│                                           │  🔍 (apps)   │                                             │
│                                           └──────────────┘                                             │
│                                        No Applications Found                                           │
│                       No installed applications match "Photoshop" in "Custom Icons"                     │
│                                                                                                        │
│                                 [ ↺ Clear Filters ]   [ ⚡ Reload Apps ]                                │
│                                                                                                        │
└────────────────────────────────────────────────────────────────────────────────────────────────────────┘
```

#### Visual Specifications
- **Container:** `max-w-[440px] mx-auto my-16 p-8 rounded-2xl bg-zinc-900/60 border border-white/10 backdrop-blur-xl shadow-glass flex flex-col items-center text-center`.
- **Illustration Icon:** `w-14 h-14 rounded-2xl bg-white/5 border border-white/10 flex items-center justify-center text-zinc-400 text-[28px] mb-4 shadow-inset-sheen` (`search_off` / `apps`).
- **Headline:** `text-base font-bold text-zinc-100 mb-1`.
- **Subtext:** `text-xs text-zinc-400 max-w-[320px] mb-5`.
- **Action Buttons Row:** `flex items-center gap-2.5`.
  - "Clear Filters" Button: `px-3.5 py-1.5 rounded-xl bg-white text-zinc-950 font-semibold text-xs hover:opacity-90 transition-opacity shadow-sm cursor-pointer`.
  - "Reload Apps" Button: `px-3.5 py-1.5 rounded-xl bg-zinc-800 text-zinc-200 hover:bg-zinc-700 font-semibold text-xs border border-white/10 transition-colors shadow-sm cursor-pointer`.

---

## 3. Design Tokens & Styling Contract

All colors and geometries map strictly to the Liquid Dark Glass design token architecture defined in Phase 14:

| Token Name | Value (Obsidian Dark) | Value (Silver Light) | Usage |
|---|---|---|---|
| `--bg-app` | `#09090b` | `#f8f9fa` | Root canvas backdrop |
| `--bg-surface` | `#121215` | `#ffffff` | Toolbar & header glass |
| `--bg-card` | `rgba(24, 24, 27, 0.75)` | `rgba(255, 255, 255, 0.85)` | `AppCard` base surface |
| `--bg-card-hover` | `rgba(39, 39, 42, 0.85)` | `rgba(255, 255, 255, 0.98)` | `AppCard` hover surface |
| `--border-hairline` | `rgba(255, 255, 255, 0.08)` | `rgba(0, 0, 0, 0.06)` | Outer card bezel |
| `--border-glass` | `rgba(255, 255, 255, 0.12)` | `rgba(0, 0, 0, 0.10)` | Standard border |
| `--border-glass-hover`| `rgba(255, 255, 255, 0.24)` | `rgba(0, 0, 0, 0.18)` | Hovered card border |
| `--shadow-inset-sheen`| `inset 0 1px 1px 0 rgba(255,255,255,0.15)` | `inset 0 1px 1px 0 rgba(255,255,255,0.90)` | Doppelrand top sheen |
| `--shadow-glass` | `0 8px 32px rgba(0,0,0,0.50)` | `0 8px 30px rgba(0,0,0,0.05)` | Floating glass shadow |

---

## 4. Keyboard Navigation & Accessibility Contract

| Shortcut / Key | Target Context | Behavior / Result |
|---|---|---|
| **`⌘K` / `Ctrl+K`** | Global Application | Switches to `'explorer'` view if not active, focuses `#app-search-input`, and selects all existing query text. |
| **`⌘A` / `Ctrl+A`** | App Explorer View (when search not focused) | Selects all currently visible filtered applications in `$filteredApps`. |
| **`Escape`** | Search Input focused | Clears search text and blurs input. |
| **`Escape`** | Grid / View focused | Clears selection set (`$selectedAppPaths.set(new Set())`). |
| **`ArrowRight` / `ArrowLeft`** | Grid View | Moves active card focus ring horizontally. |
| **`ArrowDown` / `ArrowUp`** | Grid / List View | Moves active card focus ring vertically (jumping 1 row in grid mode or 1 item in list mode). |
| **`Space`** | Focused Card | Toggles selection state of the focused card. |
| **`Enter`** | Focused Card | Dispatches focused application to Canvas Studio (`setActiveView('studio')`). |
| **`Shift + Click`** | Any Card | Selects contiguous range of items between `lastAnchorIndex` and clicked index in `$filteredApps`. |
| **`⌘ + Click`** | Any Card | Toggles clicked application in/out of `$selectedAppPaths` without clearing others. |

---

## 5. Responsive Breakpoints & Viewport Constraints

| Breakpoint | Width (px) | Grid Column Geometry | List Mode Behavior |
|---|---|---|---|
| **Compact / Mobile** | $<768\text{px}$ | `grid-cols-2 gap-2.5` | Padding reduced to `px-3 py-2`, bundle ID hidden |
| **Standard Desktop** | $768\text{px} - 1200\text{px}$ | `grid-cols-[repeat(auto-fill,minmax(200px,1fr))] gap-3.5` | Standard horizontal row layout |
| **Widescreen Desktop** | $>1200\text{px}$ | `grid-cols-[repeat(auto-fill,minmax(220px,1fr))] gap-4` | Full metadata and expanded hover action buttons |

---

## 6. Acceptance & UI Review Checklist

- [ ] **80px Squircle Cards:** Verify icon rasterization is crisp on Retina displays and uses continuous squircle geometry with Doppelrand inner sheen.
- [ ] **Dual-Mode Switching:** Verify toggling between Grid and List maintains search query, category filter, and selection state without re-fetching apps.
- [ ] **Sub-5ms Fuzzy Search:** Verify search queries filter 500+ installed apps instantaneously (<5ms) with 150ms debounced input.
- [ ] **Category Chips:** Verify clicking `All`, `Custom`, `Native`, `Running`, and `System` filters the visible list accurately.
- [ ] **Hover Quick Actions:** Verify hovering an `AppCard` smoothly reveals "Edit in Studio", "Cloud Search", "Restore Factory", and "Reveal in Finder".
- [ ] **Finder Reveal:** Verify clicking "Reveal in Finder" highlights the target `.app` bundle in macOS Finder via IPC.
- [ ] **Multi-Selection:** Verify Shift+Click range selection and ⌘+Click selection work correctly on filtered results.
- [ ] **Floating Batch Bar:** Verify bottom floating bar appears smoothly when $\ge 1$ app is selected and provides Auto-Match, Restore, and Workbench actions.
- [ ] **Empty State:** Verify searching for a non-existent app renders the sleek glass empty state with 1-click recovery actions.

---

*UI Specification for: Launchpad Icon Studio (Phase 15)*  
*Approved for Implementation: 2026-08-20*
