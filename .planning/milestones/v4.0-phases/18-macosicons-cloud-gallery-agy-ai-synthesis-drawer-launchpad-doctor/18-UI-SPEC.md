# Phase 18: macOSIcons Cloud Gallery, AGY AI Synthesis Drawer & Launchpad Doctor - UI/UX Specification

**Domain:** macOS Electron Desktop UI / Liquid Glassmorphism / Cloud Catalog / Generative 3D AI Modal / SQLite Maintenance Hub  
**Designed:** 2026-08-20  
**Phase:** 18 (Wave 4: Cloud Ecosystem, AI Studio & System Diagnostics)  
**Requirements Covered:** `CLOD-01`, `CLOD-02`, `CLOD-03`  
**Decisions Covered:** `D-01`, `D-02`, `D-03`, `D-04`, `D-05`, `D-06`  

---

## 1. Visual Language & Token Architecture

Phase 18 builds upon the **Liquid Dark Glass** design system, featuring **Doppelrand double-bezel geometry** (`inset 0 1px 1px 0 rgba(255,255,255,0.15)` + `1px border`), an OLED Obsidian backdrop (`#080f0a` / `#0c140e`), and Organic Matcha accents (`#22c55e` / `#16a34a`). Modals utilize a high-density frosted glass veil (`bg-black/70 backdrop-blur-2xl`) with spring-animated scaling transitions.

```
┌──────────────────────────────────────────────────────────────────────────────┐
│  OLED Obsidian Backdrop (#080f0a)                                            │
│  ┌────────────────────────────────────────────────────────────────────────┐  │
│  │  Doppelrand Outer Hairline: border border-white/10                      │  │
│  │  Doppelrand Inner Specular: inset 0 1px 1px 0 rgba(255,255,255,0.15)     │  │
│  │  Frosted Modal Surface: bg-surface-container-lowest/90                  │  │
│  │  Accent Highlight: ring-2 ring-primary ring-offset-2 ring-offset-bg     │  │
│  └────────────────────────────────────────────────────────────────────────┘  │
└──────────────────────────────────────────────────────────────────────────────┘
```

---

## 2. Component Hierarchy & Modal State Machine

### 2.1 Navigation & Trigger Matrix

| Navigation Trigger | Context | Target UI State / Component | Keyboard Shortcut |
|---|---|---|---|
| **Sidebar "macOSIcons Cloud"** | Navigation Sidebar (Cloud & AI) | Switches active view to `CloudGalleryView` | `⌘3` |
| **Sidebar "AGY AI Generator"** | Navigation Sidebar (Cloud & AI) | Opens focused `AgyGeneratorModal` | `openModal('ai-drawer')` |
| **Inspector AI Widget CTA** | Right Inspector Column (`AgyGeneratorDrawer`) | Expands into full `AgyGeneratorModal` | Click "Expand Studio" |
| **Sidebar "Launchpad Doctor"** | Navigation Sidebar (System) | Opens `DoctorModal` | `openModal('system-doctor')` |
| **Header "Doctor" Button** | Top Titlebar Header Bar | Opens `DoctorModal` | Click Doctor icon |
| **Gallery Card Click / Inspect** | `MacosiconsGallery` Grid Item | Opens `IconPreviewModal` (Multi-Res 1024px-16px) | Click card preview |

### 2.2 Global Modal State Lifecycle

```mermaid
stateDiagram-v2
    [*] --> Closed
    Closed --> AgyModalOpen: openModal('ai-drawer')
    Closed --> DoctorModalOpen: openModal('system-doctor')
    Closed --> PreviewModalOpen: openModal('icon-preview')
    Closed --> PlaygroundModalOpen: openModal('api-playground')

    AgyModalOpen --> Closed: Escape / Close Button / Backdrop Click
    DoctorModalOpen --> Closed: Escape / Close Button / Backdrop Click
    PreviewModalOpen --> Closed: Escape / Close Button / Backdrop Click
    PlaygroundModalOpen --> Closed: Escape / Close Button / Backdrop Click
```

---

## 3. macOSIcons Cloud Gallery View (`#view-cloud-gallery`)

### 3.1 Layout Anatomy & Wireframe

```
┌──────────────────────────────────────────────────────────────────────────────────────────────────┐
│  [cloud_download] macOSIcons Community Cloud Gallery                     [10,000+ Community Icons]│
│  Browse, search, and 1-click inject Retina icons crafted by top macOS creators.                  │
├──────────────────────────────────────────────────────────────────────────────────────────────────┤
│  [ 🔍 Search community icons (e.g. VS Code, Figma, Slack, Spotify)...         ] [ Search ]        │
│  TAGS: [All] [Apps] [Games] [Minimal] [Retro] [Developer] [Creative] [Top Downloads]             │
├──────────────────────────────────────────────────────────────────────────────────────────────────┤
│  ┌───────────────┐ ┌───────────────┐ ┌───────────────┐ ┌───────────────┐ ┌───────────────────┐  │
│  │ ┌───────────┐ │ │ ┌───────────┐ │ │ ┌───────────┐ │ │ ┌───────────┐ │ │ ┌───────────┐   │  │
│  │ │  [VSCODE] │ │ │ │  [FIGMA]  │ │ │ │  [SLACK]  │ │ │ │ [SPOTIFY] │ │ │ │  [NOTION]  │   │  │
│  │ └───────────┘ │ │ └───────────┘ │ │ └───────────┘ │ │ └───────────┘ │ │ └───────────┘   │  │
│  │ VS Code Neon  │ │ Figma Matcha  │ │ Slack Glass   │ │ Spotify Cyber │ │ Notion Obsidian   │  │
│  │ by CyberDev   │ │ by StudioPro  │ │ by CraftUI    │ │ by NeonArtist │ │ by Minimalist     │  │
│  │ [⚡ Inject]   │ │ [⚡ Inject]   │ │ [⚡ Inject]   │ │ [⚡ Inject]   │ │ [⚡ Inject]       │  │
│  │ [🎨] [🔍] [💾]│ │ [🎨] [🔍] [💾]│ │ [🎨] [🔍] [💾]│ │ [🎨] [🔍] [💾]│ │ [🎨] [🔍] [💾]    │  │
│  └───────────────┘ └───────────────┘ └───────────────┘ └───────────────┘ └───────────────────┘  │
└──────────────────────────────────────────────────────────────────────────────────────────────────┘
```

### 3.2 Component Details

#### 3.2.1 Search Header & Filter Strip (`.gallery-search-header`)
- **Container:** Doppelrand glass container (`bg-glass-bg backdrop-blur-[40px] border border-glass-border rounded-2xl p-5 shadow-lg flex flex-col gap-4`).
- **Search Input:** `input#macosicons-search-input`: pill search box with search icon prefix, clear button, and 300ms debounce.
- **Tag Filter Chips:** Horizontal scrolling pill chips (`px-3 py-1 rounded-full text-caption font-semibold bg-surface-container-lowest hover:bg-surface-container border border-glass-border`). Active chip glows with `bg-primary-container text-on-primary-container border-primary/30`.

#### 3.2.2 High-Resolution Card Grid (`#gallery-results-grid`)
- **Grid Container:** `grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-4`.
- **Card Anatomy (`.gallery-card`):**
  - **Thumbnail Squircle:** 1:1 aspect ratio container with Apple superellipse rounding (`rounded-2xl bg-surface-container flex items-center justify-center p-3 shadow-inner`).
  - **Image Asset:** High-resolution PNG preview loaded via `LruCacheService`.
  - **App Title:** `text-xs font-bold text-on-surface truncate`.
  - **Author Badge:** `text-[10px] text-on-surface-variant flex items-center justify-between` ("by `<author>`" + downloads pill).
  - **Action Row:**
    - `1-Click Inject` (`btn-primary`): Primary matcha action applying icon to selected app.
    - `Send to Studio` (`btn-icon`): Loads artwork into Squircle Canvas Studio.
    - `Multi-Res Preview` (`btn-icon`): Opens `IconPreviewModal`.
    - `Download .ICNS` (`btn-icon`): Direct file download.

---

## 4. Multi-Resolution Preview Modal (`IconPreviewModal`)

### 4.1 Layout Anatomy & Scale Matrix

```
┌──────────────────────────────────────────────────────────────────────────────────────────────────┐
│  [zoom_in] Multi-Resolution Retina Preview — "VS Code Neon Emerald"                     [✕ Close]│
│  by CyberDev • 8,900 downloads • Official macosicons.com Asset                                   │
├──────────────────────────────────────────────────────────────────────────────────────────────────┤
│  MASTER 1024×1024 RETINA VIEW                                NATIVE MACOS RESOLUTION LADDER      │
│  ┌──────────────────────────────────────────────┐            ┌────────────────────────────────┐  │
│  │                                              │            │ [512px] Retina App (Launchpad) │  │
│  │                                              │            │ [256px] Standard Finder Item   │  │
│  │                 [ 💻 ]                       │            │ [128px] Finder Medium Tile     │  │
│  │                                              │            │ [64px]  Live Dock Mini         │  │
│  │                                              │            │ [32px]  Sidebar / Spotlight    │  │
│  │                                              │            │ [16px]  Menu Bar Status Mini   │  │
│  └──────────────────────────────────────────────┘            └────────────────────────────────┘  │
├──────────────────────────────────────────────────────────────────────────────────────────────────┤
│  [⚡ 1-Click Apply to App]   [🎨 Send to Studio Canvas]   [💾 Download .ICNS]   [📋 Copy Image]   │
└──────────────────────────────────────────────────────────────────────────────────────────────────┘
```

### 4.2 Scale Ladder Specifications

| Scale Step | Dimension | Visual Badge | Context Label |
|---|---|---|---|
| **Tier 1** | 1024×1024 | `1024px @2x` | Retina Master Canvas |
| **Tier 2** | 512×512 | `512px @2x` | Launchpad & Large Finder Icon |
| **Tier 3** | 256×256 | `256px @1x` | Standard Application Grid |
| **Tier 4** | 128×128 | `128px @1x` | Finder List & Column View |
| **Tier 5** | 64×64 | `64px @1x` | Dense Dock Simulator |
| **Tier 6** | 32×32 | `32px @1x` | Sidebar List & Spotlight Search |
| **Tier 7** | 16×16 | `16px @1x` | Window Titlebar & Menu Bar Mini |

---

## 5. AGY AI Synthesis Studio Modal (`AgyGeneratorModal`)

### 5.1 Modal Layout & Workspace Split

```
┌────────────────────────────────────────────────────────────────────────────────────────────────┐
│  [auto_awesome] AGY Generative AI Icon Studio (Google Antigravity SDK v2.5)          [✕ Close] │
│  Describe any application or metaphor to synthesize high-end 3D macOS squircle assets.         │
├────────────────────────────────────────────────────────────────────────────────────────────────┤
│  LEFT: PROMPT & STYLE CRAFTING                               RIGHT: REAL-TIME 3D SYNTHESIS     │
│  ┌────────────────────────────────────────────────────────┐  ┌───────────────────────────────┐ │
│  │ Natural Language Prompt:                               │  │ 1024×1024 RETINA SQUIRCLE     │ │
│  │ ┌────────────────────────────────────────────────────┐ │  │ ┌───────────────────────────┐ │ │
│  │ │ 3D frosted glass terminal icon with glowing neon   │ │  │ │                           │ │ │
│  │ │ emerald lines and chamfered metallic edges         │ │  │ │          [ >_ ]           │ │ │
│  │ └────────────────────────────────────────────────────┘ │  │ │                           │ │ │
│  │ Quick Inspiration: [Neon CLI] [Clay Lens] [Gold DB]    │  │ └───────────────────────────┘ │ │
│  │                                                        │  ├───────────────────────────────┤ │
│  │ 3D macOS Style Presets:                                │  │ ⚡ Synthesis Status:           │ │
│  │ [🔮 3D Frosted Glass] [🧸 Claymorphism]                │  │ "Rendering 1024px squircle..."│ │
│  │ [📐 Minimal Flat Line] [⚡ Cyberpunk Neon]             │  │ [====================----] 75%│ │
│  │ [👑 Golden Luxury]     [🌅 Retro Synthwave]            │  ├───────────────────────────────┤ │
│  │                                                        │  │ [⚡ 1-Click Apply to App]     │ │
│  │ Recent Prompt History:                                 │  │ [🎨 Send to Studio Canvas]    │ │
│  │ • Neon terminal glass (2m ago)                         │  │ [💾 Export PNG / ICNS]        │ │
│  │ • Clay camera lens (1h ago)                            │  │                               │ │
│  └────────────────────────────────────────────────────────┘  └───────────────────────────────┘ │
└────────────────────────────────────────────────────────────────────────────────────────────────┘
```

### 5.2 6 Curated 3D macOS Style Presets

| Preset Name | ID | Theme Description | Visual Accent / Preview Card |
|---|---|---|---|
| **3D Frosted Glass** | `saas_glass` | Translucent frosted glass layers, electric cyan/purple refractions | Frosted glass sphere with specular rim highlight |
| **Claymorphism** | `clay_3d` | Soft tactile clay forms, friendly rounded geometry, pastel shadows | Smooth 3D clay sphere with diffuse lighting |
| **Minimal Flat Line** | `minimalist_vector` | Ultra-clean dual-tone vector geometry, Apple HIG precision | Flat turquoise icon on dark navy obsidian |
| **Cyberpunk Neon** | `cyberpunk` | Vibrant magenta and cyan glow on dark obsidian grid | Glowing neon glyph on dark obsidian |
| **Golden Luxury** | `golden_luxury` | Metallic gold gradient, polished chamfered edges, warm reflections | Chamfered gold foil emblem on obsidian |
| **Retro Synthwave** | `retro_pixel` | 80s synthwave sunset, wireframe grid, magenta/orange gradients | Synthwave wireframe sun landscape |

---

## 6. Launchpad Doctor & Database Diagnostic Modal (`DoctorModal`)

### 6.1 Diagnostic Dashboard Layout

```
┌──────────────────────────────────────────────────────────────────────────────────────────────────┐
│  [healing] Launchpad Doctor & SQLite Maintenance Hub                                    [✕ Close]│
│  Scan, diagnose, and repair corrupt Launchpad SQLite records and deep purge system icon caches.  │
├──────────────────────────────────────────────────────────────────────────────────────────────────┤
│  HEALTH SCORECARD                                                                                │
│  ┌─────────────────────────────────┐ ┌────────────────────────────────┐ ┌─────────────────────┐  │
│  │  SYSTEM INTEGRITY: DEGRADED     │ │  DATABASE SIZE & METRICS       │ │  ANOMALIES FOUND    │  │
│  │  [⚠️] 4 Corrupt Records Detected│ │  420 KB • 148 Total App Rows   │ │  3 Orphans • 1 Ghost│  │
│  └─────────────────────────────────┘ └────────────────────────────────┘ └─────────────────────┘  │
├──────────────────────────────────────────────────────────────────────────────────────────────────┤
│  DETECTED ANOMALIES & RECOMMENDED ACTIONS                                                        │
│  ┌────────────────────────────────────────────────────────────────────────────────────────────┐  │
│  │ [⚠️ Orphan] Sketch (Beta) — Bundle path missing: /Applications/Sketch Beta.app              │  │
│  │ [⚠️ Orphan] Warp Legacy — Bundle path missing: /Applications/Warp Legacy.app                │  │
│  │ [⚠️ Ghost]  com.shuffle.app — Zombie Launchpad item with invalid table reference           │  │
│  │ [ℹ️ Group]  Empty "Old Utilities" folder group with 0 child items                          │  │
│  └────────────────────────────────────────────────────────────────────────────────────────────┘  │
├──────────────────────────────────────────────────────────────────────────────────────────────────┤
│  PRIMARY ACTION:                                                                                 │
│  [ ⚡ Run Complete Repair & Deep Cache Purge (1-Click Atomic Restart)                          ]  │
│  ADVANCED ACTIONS:                                                                               │
│  [ 🧹 Purge Orphan Records Only ]  [ 🔄 Reset Launchpad Grid Layout ]  [ 🔁 Restart Dock Only ]  │
└──────────────────────────────────────────────────────────────────────────────────────────────────┘
```

### 6.2 Anomaly Card Specifications

- **Container:** `p-3.5 rounded-xl bg-surface-container/60 border border-glass-border flex items-center justify-between gap-3`.
- **Severity Badges:**
  - `High / Corrupted`: `bg-red-500/15 text-red-400 border border-red-500/25`
  - `Medium / Degraded`: `bg-amber-500/15 text-amber-400 border border-amber-500/25`
  - `Low / Informational`: `bg-sky-500/15 text-sky-400 border border-sky-500/25`
- **Details:** Title, last known path or bundle identifier, suggested remediation.

---

## 7. Micro-Interactions & GPU Optimization

1. **Spring-Snappy Transitions:** Modals enter with `animate-enter-scale` (`transform: scale(0.96)` to `scale(1)` in 200ms with cubic-bezier ease).
2. **GPU Containment:** All gallery cards, anomaly rows, and preview containers enforce `contain: paint layout` to eliminate multi-pass backdrop blur rendering overhead during scrolling.
3. **Magnetic Buttons:** Primary action buttons (`#btn-generate-ai-cta`, `#btn-run-doctor-repair`, `#btn-inject-cloud-icon`) employ subtle 6px magnetic hover cursor attraction.
4. **Memory Hygiene:** Every LRU cache eviction and modal teardown explicitly releases object URLs and canvas references.

---

## 8. Accessibility & Keyboard Navigation

- **Dialog Role:** Modals define `role="dialog"`, `aria-modal="true"`, and `aria-labelledby`.
- **Escape Key:** Universal Escape dismisses active modals via `closeModal()` in `AppContainer.ts`.
- **Focus Trap:** Tabbing inside modals cycles between interactive form elements and buttons.
- **Screen Reader Announcements:** Dynamic live region (`aria-live="polite"`) announces diagnostic scan results and AI generation completion.
