# Phase 13: macOS Sequoia Window Shell, Base Component Lifecycle & Multi-View Navigation — UI Specification & Layout Contract

**Domain:** macOS Sequoia Desktop UI Design Contract / 3-Pane Adaptive Layout / Responsive Grid  
**Author:** AAS UI-UX Design Lead & Desktop Architecture Specialist  
**Target Codebase:** `/Users/chiio/VSCode/launchpad-ico`  
**Date:** 2026-08-20  
**Status:** Approved & Grounded  

---

## 1. Executive Visual & Layout Contract

The **Launchpad Icon Studio** user interface adopts the authentic **macOS Sequoia Human Interface Guidelines (HIG)**, delivering an agency-grade 3-pane adaptive desktop studio.

### Layout Geometry Overview

```
┌────────────────────────────────────────────────────────────────────────────────────────────────────────┐
│  [● ● ●] (84px Traffic Safe)   Studio / App Explorer                  [⌘K Quick Search] [☼] [⟳] [◨] [⏻]│  ◄── 52px HeaderBar
├──────────────────────────┬───────────────────────────────────────────┬─────────────────────────────────┤
│  NAV SIDEBAR             │  MAIN VIEWPORT ROUTER                     │  COMPANION RIGHT INSPECTOR      │
│  Width: 240px (68px rail)│  Width: flex-1 (min-w-0)                  │  Width: 340px (0px collapsed)   │
│  Categorized sections:   │  Cached In-DOM View Controllers:          │  Contextual companion panels:   │
│  - Library (All, Custom) │  - AppExplorerView (Grid/List Browser)    │  - AppMetaInspector (Metadata)  │
│  - Studio (Squircle)     │  - CanvasStudioView (1024px Squircle)     │  - DockSimulator (Live Shelf)   │
│  - Cloud (macosicons)    │  - CloudGalleryView (10k+ Community)      │  - AgyDrawerWidget (Quick AI)   │
│  - System (DB Doctor)    │  - BatchWorkbenchView (Multi-Changer)     │                                 │
│  [ Collapse Toggle ⌘S ]  │                                           │  [ Inspector Toggle ⌘I ]        │
└──────────────────────────┴───────────────────────────────────────────┴─────────────────────────────────┘
```

---

## 2. Layout Grid & Dimensional Tokens

### 2.1 Window Dimensions & Constraints

| Dimension Property | Token / Value | Behavioral Rule |
|---|---|---|
| **Window Min Width** | `960px` | Enforced at Electron `BrowserWindow` (`minWidth: 960`). |
| **Window Min Height** | `640px` | Enforced at Electron `BrowserWindow` (`minHeight: 640`). |
| **Window Default Width** | `1240px` | Restored via `electron-window-state`. |
| **Window Default Height** | `820px` | Restored via `electron-window-state`. |
| **HeaderBar Height** | `52px` (`h-[52px]`) | Fixed top window strip housing traffic light clearance and controls. |
| **Viewport Height** | `calc(100vh - 52px)` | Height allocated for 3 columns. |

### 2.2 3-Pane Column Widths & Resizing Contract

| Pane Container | Expanded Width | Collapsed Width | Responsive Auto-Collapse | CSS Classes & Containment |
|---|---|---|---|---|
| **`NavSidebar`** | `240px` (`w-[240px]`) | `68px` (`w-[68px]`) | Auto-collapses to `68px` when window `< 1100px`. | `h-full shrink-0 transition-all duration-200 ease-spring-snappy overflow-y-auto no-scrollbar` |
| **`MainViewportRouter`** | `flex: 1 1 0%` | `flex: 1 1 0%` | Expands to fill available horizontal width. | `flex-1 flex flex-col min-w-0 min-h-0 h-full overflow-hidden relative` |
| **`RightInspector`** | `340px` (`w-[340px]`) | `0px` (`w-0`) | Collapsible via `⌘I` or header button. | `h-full shrink-0 transition-all duration-200 ease-spring-snappy overflow-y-auto no-scrollbar` |

---

## 3. Traffic-Light Safe Region & Drag Layer Specification

macOS Sequoia renders native window controls (Close, Minimize, Zoom) at coordinate `{ x: 18, y: 18 }`.

### Safe Region Metrics:
- **Left Clearance Token:** `84px` (`.traffic-light-clearance`, `pl-[84px]`).
- **Drag Zone Isolation:**
  - `#app-header-bar` root has `-webkit-app-region: drag` (`app-drag-region`).
  - Every interactive child element (`button`, `input`, `a`, `kbd`, `.tab-item`, `.pill`) MUST have `-webkit-app-region: no-drag` (`app-no-drag`).
- **Hit-Testing Rules:**
  - Double-clicking empty space in `HeaderBar` triggers native macOS window zoom/maximize.
  - Clicking any button in `HeaderBar` (Sidebar toggle, Search pill, Theme switcher, Inspector toggle) executes the button action with zero window drag interference.

```css
/* Traffic Light & Drag Zone CSS Contract */
.traffic-light-clearance {
  padding-left: 84px !important;
}

.app-drag-region {
  -webkit-app-region: drag;
  user-select: none;
}

.app-no-drag {
  -webkit-app-region: no-drag;
}
```

---

## 4. Color Palette & Liquid Glass Tokens

### 4.1 OLED Obsidian Dark Mode (Default)

```css
:root, html.dark {
  color-scheme: dark;
  --bg-app: #080f0a;                        /* Obsidian Matcha Base */
  --bg-surface: #0c140e;                    /* Sidebar & Header Glass */
  --bg-surface-elevated: #16241b;           /* Elevated Cards & Viewports */
  --bg-card: rgba(22, 36, 27, 0.75);        /* Translucent Frosted Cards */
  --bg-card-hover: rgba(38, 58, 45, 0.85);  /* Hover State */
  --bg-card-active: #263a2d;                /* Active / Pressed State */
  
  --color-primary: #4a7c59;                 /* Matcha Earth Accent */
  --color-primary-container: #1b3d24;       /* Pill Container */
  --color-on-primary-container: #8be09f;    /* Pill Active Text */
  
  --border-hairline: rgba(255, 255, 255, 0.08); /* Outer Hairline Border */
  --border-glass: rgba(255, 255, 255, 0.10);    /* Card Border */
  --border-focus: #4a7c59;                      /* Focus Ring */
  
  --text-primary: #f8fbf2;                  /* High Contrast Body */
  --text-secondary: #c2c9bd;                /* Secondary Metadata */
  --text-muted: #72796f;                    /* Disabled / Placeholders */

  /* Doppelrand Double-Bezel Geometry */
  --box-shadow-doppelrand: inset 0 1px 1px 0 rgba(255, 255, 255, 0.15), 0 8px 30px rgba(0, 0, 0, 0.4);
}
```

### 4.2 Organic Matcha Light Mode

```css
html.light {
  color-scheme: light;
  --bg-app: #f8fbf2;                        /* Organic Matcha Canvas */
  --bg-surface: #f8fbf2;                    /* Surface */
  --bg-surface-elevated: #ecede7;           /* Elevated Cards */
  --bg-card: rgba(255, 255, 255, 0.85);     /* Translucent White Glass */
  --bg-card-hover: rgba(255, 255, 255, 0.98);
  
  --color-primary: #4a7c59;
  --color-primary-container: #cce8d0;
  --color-on-primary-container: #06210f;
  
  --border-hairline: rgba(0, 0, 0, 0.06);
  --border-glass: rgba(0, 0, 0, 0.08);
  
  --text-primary: #191d17;
  --text-secondary: #424940;
  --text-muted: #72796f;

  /* Doppelrand Double-Bezel Geometry */
  --box-shadow-doppelrand: inset 0 1px 1px 0 rgba(255, 255, 255, 0.8), 0 8px 30px rgba(0, 0, 0, 0.04);
}
```

---

## 5. Typography Hierarchy

| UI Element | Font Family | Size | Weight | Line Height | Tracking |
|---|---|---|---|---|---|
| **App Title / Brand** | Nunito Sans / Plus Jakarta Sans | `15px` (`text-[15px]`) | `800` (Extrabold) | `20px` | `-0.02em` |
| **Header Breadcrumb** | Geist Sans | `12px` (`text-xs`) | `600` (Semibold) | `16px` | `-0.01em` |
| **Sidebar Section Group** | Geist Sans | `10px` (`text-[10px]`) | `700` (Bold) | `14px` | `+0.06em` (Uppercase) |
| **Sidebar Nav Item** | Geist Sans | `13px` (`text-[13px]`) | `500` (Medium) | `18px` | `0` |
| **Badge Counter** | Geist Mono | `10px` (`text-[10px]`) | `600` (Semibold) | `12px` | `0` |
| **Keyboard Shortcut Tag** | Geist Mono | `9px` (`text-[9px]`) | `500` (Medium) | `12px` | `+0.02em` |
| **Inspector Card Header** | Geist Sans | `12px` (`text-xs`) | `700` (Bold) | `16px` | `+0.04em` (Uppercase) |
| **Inspector Body / Code** | Geist Mono | `11px` (`text-[11px]`) | `400` (Regular) | `16px` | `0` |

---

## 6. Motion & Animation Curves

```css
:root {
  --ease-spring-snappy: cubic-bezier(0.16, 1, 0.3, 1);
  --ease-spring-smooth: cubic-bezier(0.32, 0.72, 0, 1);
  --duration-sidebar: 200ms;
  --duration-inspector: 200ms;
  --duration-fade: 150ms;
}

.transition-spring-snappy {
  transition: all var(--duration-sidebar) var(--ease-spring-snappy);
}

.transition-fade {
  transition: opacity var(--duration-fade) var(--ease-spring-snappy);
}
```

---

## 7. Component Anatomy & Interactive Specs

### 7.1 HeaderBar Anatomy (`HeaderBar.ts`)

```
[ pl-[84px] Traffic Clearance ] 
[ [◧ Sidebar Toggle] ] ──► [ Studio / App Explorer ] ──► [ [⌘K Quick Search] [Online:8999] [☼ Theme] [⟳ Dock] [◨ Inspector] ]
```
- **Height:** `52px`
- **Left Margin:** `84px` clearance for native macOS window controls.
- **Sidebar Toggle Button:** `w-8 h-8 rounded-lg`, icons: `dock_to_left` / `menu`.
- **Breadcrumb:** Root `Studio` + separator `/` + Active View (`App Explorer`, `Squircle Canvas Studio`, `macOSIcons Cloud`, `Batch Workbench`).
- **Quick Search Pill:** `⌘K` trigger, width auto (~140px), rounded-lg, placeholder `Quick search...`.
- **Backend Status Pill:** Pulsing green/red dot + `Online (8999)` / `Offline`.
- **Inspector Toggle Button:** `w-8 h-8 rounded-lg`, icon: `dock_to_right`.

### 7.2 NavSidebar Anatomy (`NavSidebar.ts`)

```
┌──────────────────────────────────────────────┐
│ LIBRARY                                      │
│  [⊞] All Applications                  [48] ⌘1│
│  [🎨] Custom Icons                      [12]  │
│  [▶] Running Apps                       [6]  │
│                                              │
│ STUDIO & CREATION                            │
│  [🖌] Squircle Canvas                [1024] ⌘2│
│  [📚] Batch Workbench                   [3] ⌘4│
│                                              │
│ CLOUD & AI                                   │
│  [☁] macOSIcons Cloud                [10k+] ⌘3│
│  [✨] AGY AI Generator                        │
│                                              │
│ SYSTEM                                       │
│  [🩺] Launchpad Doctor                        │
│  [💻] API Playground                         │
├──────────────────────────────────────────────┤
│  [⇤] Collapse Sidebar                      ⌘S│
└──────────────────────────────────────────────┘
```
- **Expanded Width:** `240px`
- **Collapsed Width (Icon Rail):** `68px` (hides section titles, labels, and shortcuts; retains centered icons and dot badges).
- **Active State:** Solid pill `bg-primary-container text-on-primary-container font-semibold`.
- **Hover State:** `bg-surface-variant/40 text-primary`.

### 7.3 RightInspector Anatomy (`RightInspector.ts`)

```
┌──────────────────────────────────────────────┐
│ APP INSPECTOR                                │
│  [Icon 64x64]  Finder.app                    │
│                com.apple.finder              │
│                Version: 15.0 (ARM64)         │
│  Status: [Native Icon] [Running]             │
│  Path: /System/Library/CoreServices/...      │
│  [ ⚡ Customize in Studio ] [ ⟲ Restore ]    │
├──────────────────────────────────────────────┤
│ LIVE DOCK SIMULATOR                          │
│  [ Dock Shelf with Canvas Squircle Mirror ]  │
│  Scale: 100% (64px)   Indicator: ● Active    │
├──────────────────────────────────────────────┤
│ QUICK AGY AI GENERATOR                       │
│  [ Prompt Input... ]                         │
│  [ 3D Glass ] [ Cyberpunk ] [ Neumorphic ]   │
│  [ ✨ Generate & Inject ]                    │
└──────────────────────────────────────────────┘
```
- **Expanded Width:** `340px`
- **Collapsed Width:** `0px` (`w-0 opacity-0 pointer-events-none overflow-hidden`)

---

## 8. Responsive Breakpoint Adaptation Rules

| Breakpoint Range | Shell Adaptation Rules |
|---|---|
| **`≥ 1280px`** (Wide Display) | 3-Pane full mode: NavSidebar (`240px`), MainViewportRouter (`flex-1`), RightInspector (`340px`). |
| **`1100px – 1279px`** (Standard Display) | 3-Pane adaptive: NavSidebar (`240px` or manual `68px`), MainViewportRouter (`flex-1`), RightInspector (`340px`). |
| **`960px – 1099px`** (Compact Display) | Auto-collapse NavSidebar to icon rail (`68px`); RightInspector collapsible via `⌘I` to maximize center viewport. |
| **`< 960px`** (Below Minimum) | Prevented by Electron `BrowserWindow` minimum dimension constraint (`minWidth: 960`). |
