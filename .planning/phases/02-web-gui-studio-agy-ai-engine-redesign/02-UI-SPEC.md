# Phase 2: Web GUI Studio & AGY AI Engine Redesign — UI Design Contract (02-UI-SPEC.md)

**Phase**: Phase 2 — Web GUI Studio & AGY AI Engine Redesign (`/gsd-ui-phase`)  
**Status**: Approved & Locked Design Contract  
**Target Path**: `.planning/phases/02-web-gui-studio-agy-ai-engine-redesign/02-UI-SPEC.md`  
**Design Philosophy**: Agency-Grade Dark Space Glassmorphism & Apple macOS Ecosystem Compliance  

---

## 1. Executive Summary & Design System Foundations

### 1.1 Design Vision
The Web GUI Studio for **launchpad-ico** is designed to provide an agency-grade, high-DPI interactive experience for macOS application icon customization, Launchpad database restoration, and AI-powered icon generation. It seamlessly bridges modern web aesthetics with native macOS HIG parameters.

### 1.2 Core Color Tokens & Glassmorphism System
The visual system is built on **Dark Space Glassmorphism** — combining ultra-deep background surfaces with soft, frosted glass cards, subtle hairlines, and ambient neon accents.

| Token Category | Token Name | Value | Visual Purpose |
| :--- | :--- | :--- | :--- |
| **Background** | `--bg-space` | `#0B0D14` | Vantablack deep dark background |
| **Glass Card** | `--bg-glass` | `rgba(22, 25, 39, 0.75)` | Translucent card surface |
| **Glass Blur** | `--blur-glass` | `blur(20px)` | Backdrop filter frost depth |
| **Glass Border** | `--border-glass` | `1px solid rgba(255, 255, 255, 0.08)` | Hairline container border |
| **Primary Accent** | `--accent-purple` | `#8B5CF6` | Primary CTAs, active highlights, focus rings |
| **Secondary Accent**| `--accent-cyan` | `#06B6D4` | AI generation glows, secondary accents |
| **Success Accent** | `--accent-green` | `#10B981` | Success toasts, injection completion badges |
| **Warning Accent** | `--accent-amber` | `#F59E0B` | Warning toasts, SIP alerts |
| **Error Accent** | `--accent-rose` | `#F43F5E` | Error toasts, restore destructive actions |
| **Text Primary** | `--text-primary` | `#F8FAFC` | Main headings and active body text |
| **Text Muted** | `--text-muted` | `#94A3B8` | Subtitles, labels, descriptions |
| **Text Dim** | `--text-dim` | `#64748B` | Disabled states, metadata footnotes |

---

## 2. Apple macOS Ecosystem & HIG Alignment

### 2.1 512x512 Squircle Mask Geometry
macOS Big Sur, Sonoma, and Sequoia require strict superellipse squircle curvature (`r=22.37%` corner radius ratio). The studio implements exact SVG squircle clipping paths across Canvas 2D and CSS DOM layers.

```xml
<!-- SVG Squircle Path Definition (512x512 High-DPI Normalized) -->
<svg width="512" height="512" viewBox="0 0 512 512" fill="none" xmlns="http://www.w3.org/2000/svg">
  <path d="M 0,256 C 0,38.2 38.2,0 256,0 C 473.8,0 512,38.2 512,256 C 512,473.8 473.8,512 256,512 C 38.2,512 0,473.8 0,256 Z" 
        fill="url(#squircleGradient)"/>
</svg>
```

### 2.2 Native Elevation & Drop Shadow Architecture
- **Icon Surface Shadow**: `0px 20px 40px rgba(0, 0, 0, 0.45)` with ambient cyan/purple glow (`0px 0px 30px rgba(139, 92, 246, 0.25)`).
- **Glass Panel Elevation**: `0px 12px 32px rgba(0, 0, 0, 0.35)`.
- **Frosted Dock Shelf**: Mimics native macOS Dock glass shelf using `rgba(255, 255, 255, 0.12)`, `backdrop-filter: blur(24px)`, rounded bottom corners (`24px`), and glossy top highlight hairline.

---

## 3. 3-Column Studio Dashboard Layout Specification

The dashboard adopts a responsive 3-column asymmetric layout designed for desktop displays (1280px+ viewports), collapsing gracefully into stacked tabs on smaller viewports.

```
+---------------------------------------------------------------------------------------------------+
| HEADER BAR: App Logo | System Status Pill | Bulk Batch Toolbar | Dock Refresh Button              |
+------------------------------------+--------------------------------+-----------------------------+
| LEFT COLUMN (340px)                | MIDDLE COLUMN (Flex 1)         | RIGHT COLUMN (380px)        |
|------------------------------------+--------------------------------+-----------------------------|
| [Search Apps...                  ] | CANVAS 2D EDITOR (512x512)     | AGY AI GENERATOR            |
| Filter: [All] [Custom] [Native] [Run]| +----------------------------+ | [ Prompt Textarea...      ] |
| Multi-select: [X] Select All       | |                            | | Presets:                    |
|------------------------------------| |   512x512 SQUIRCLE CANVAS  | | [3D Glass] [Cyberpunk]    |
| App List:                          | |                            | | [Neumorphism] [Golden]    |
| [X] Safari       [Native] [Edit]   | +----------------------------+ | [Minimalist] [Synthwave]    |
| [ ] VSCode       [Custom] [Edit]   | CONTROLS TOOLBAR:              | [⚡ Generate Icon with AGY]  |
| [X] Telegram     [Native] [Edit]   | Gradient, Shine, Symbol, Shadow|-----------------------------|
| [ ] Slack        [Native] [Edit]   | [Reset] [Export PNG] [Inject]  | LIVE MACOS DOCK PREVIEW BAR |
|                                    |                                | [Finder] [Safari] [ICON] [x]|
+------------------------------------+--------------------------------+-----------------------------+
```

### 3.1 Left Column: App Scanner & Selection List (Width: 340px)
- **Search Header**: Input field with search icon (`mag-glass`), placeholder `"Search applications..."`, and clear button (`x`).
- **Filter Pills**:
  - `All` (Default)
  - `Custom` (Apps with custom injected icons)
  - `Native` (Original system icons)
  - `Running` (Currently active macOS processes)
- **Selection Sub-bar**: Multi-select toggle checkbox, `"Select All / Deselect All"` label, `"Select All Native"` quick button, `"Select All Custom"` quick button, and total count indicator (`"Selected: 3 / 48"`).
- **App List Viewport**: Vertical scrollable container (`max-height: calc(100vh - 240px)`). Each row features:
  - Checkbox selector for batch operations.
  - 40x40 squircle app thumbnail.
  - App Name (H4, semi-bold) and Bundle ID (mono, muted).
  - Status Tag Pill (`Native` in gray, `Custom` in purple glow).
  - Action buttons: Quick Edit (`Canvas`), Inject (`⚡`).

### 3.2 Middle Column: High-DPI 512x512 Squircle Canvas 2D Editor (Flex 1)
- **Canvas Viewport**: Fixed 512x512 rendering frame with retina 2x scaling (`1024x1024` internal resolution).
- **Real-Time Property Controls**:
  - **Background Gradient**: Dual color pickers (Start/End) + Angle Slider (`0° - 360°`).
  - **Glass Shine Arc**: Opacity slider (`0% - 100%`) + Reflection Angle (`0° - 180°`).
  - **Vector Symbol Selector**: Categorized SF Symbol / Phosphor icon grid with search.
  - **Shadow Opacity & Blur**: Shadow Opacity slider (`0% - 100%`) + Blur Radius (`0px - 40px`).
- **Editor Canvas Actions Bar**:
  - `Reset Canvas` (Secondary Glass Button)
  - `Export PNG` (Secondary Glass Button)
  - `Export ICNS` (Secondary Glass Button)
  - `Inject to Selected App` (Primary Purple Glow CTA Button)

### 3.3 Right Column: AGY AI Generator & Live macOS Dock Preview Bar (Width: 380px)
- **AGY AI Generator Box**:
  - Prompt Textarea with character counter (max 300 chars) and placeholder `"Describe your ideal icon aesthetic (e.g. Glowing neon compass with obsidian glass base)..."`.
  - **6 Preset Chips Grid**:
    1. `3D Glassmorphism` (Purple/Cyan glass layers with frosted sheen)
    2. `Cyberpunk Neon` (Vibrant magenta/cyan neon glow on Vantablack)
    3. `Neumorphism` (Soft tactile shadows with subtle inset light)
    4. `Golden Luxury` (Metallic gold gradient with polished chamfer edges)
    5. `Minimalist Flat` (Ultra-clean dual-tone vector geometry)
    6. `Synthwave Sunset` (Retro 80s gradient sun with wireframe grid)
  - **Primary Generation CTA**: `"⚡ Generate Icon with AGY AI"` button with loading spinner state and keyboard shortcut indicator (`Cmd + Enter`).
- **Live macOS Dock Preview Bar**:
  - Authentic macOS Dock glass shelf placed at bottom of right column.
  - Displays system app icons (`Finder`, `Launchpad`, `Safari`) alongside the active **Canvas Live Icon** and selected batch icons.
  - Interactive hover effect: Icons magnify smoothly (`transform: scale(1.25) translateY(-8px)`) using spring physics (`cubic-bezier(0.34, 1.56, 0.64, 1)`).

---

## 4. Batch Management & Execution UI Specification

### 4.1 Batch Action Toolbar
When one or more applications are checked in the Left Column, the Header Batch Bar activates with smooth fade-in animation:

```
+---------------------------------------------------------------------------------------------------+
| [X] 3 Apps Selected  |  [⚡ Auto-Fetch & Inject]  |  [🔄 Restore Original]  | Progress: [======  ] 66% |
+---------------------------------------------------------------------------------------------------+
```

- **Quick Selection Actions**: `Select All Native` (filters and checks all apps currently using default macOS icons) and `Select All Custom` (filters and checks all apps with custom injected icons).
- **Bulk Execution Button**: `Auto-Fetch & Inject Selected`
  - Fetches high-res `.icns` from `macosicons.com` API or generates via AGY AI engine.
  - Injects icon into Cocoa `NSWorkspace.shared.setIcon` for each app.
- **Bulk Restore Button**: `Restore Original`
  - Restores backed up original `.icns` files for all selected apps.

### 4.2 Bulk Progress & Toast Notifications
- **Progress Bar**: Translucent track with cyan/purple gradient fill, showing `x / N apps completed` and percentage label.
- **Toast Engine**: Top-right floating glass notifications.
  - **Success Toast**: `[✓] Icon injected for Safari, Telegram, VSCode. Dock refreshed cleanly.`
  - **Warning Toast**: `[!] 1 app requires administrator privileges (sudo chown).`
  - **Error Toast**: `[✕] Failed to fetch icon for AppID: com.example.app.`

### 4.3 "No Blinking" Single Dock Refresh Protocol
- During batch operations, individual icon updates occur silently in background.
- Dock and Launchpad database refreshes are batched and triggered **once** upon batch queue completion (`killall Dock Finder` single pulse).
- UI displays a subtle pulse badge: `"Dock updated cleanly (No Blinking)"`.

---

## 5. Copywriting & ARIA Accessibility (WCAG 2.2 AA)

### 5.1 Copywriting Contracts

| Component | UI Element | Text Content |
| :--- | :--- | :--- |
| **Header** | Title | `macOS Launchpad & Icon Studio` |
| **Header** | Subtitle | `Powered by Google Antigravity (AGY) AI Engine` |
| **Left Col** | Search Placeholder | `Search installed applications...` |
| **Left Col** | Filter Pills | `All`, `Custom`, `Native`, `Running` |
| **Left Col** | Empty State Title | `No applications found` |
| **Left Col** | Empty State Body | `Try clearing your search filter or scanning system applications again.` |
| **Middle Col**| Canvas Header | `Interactive 512x512 Squircle Editor` |
| **Middle Col**| Primary CTA | `Inject to Selected App` |
| **Middle Col**| Reset Button | `Reset Canvas` |
| **Right Col** | AGY AI Header | `AGY AI Icon Synthesis` |
| **Right Col** | AGY AI Prompt Hint| `Describe your icon or select an aesthetic preset below.` |
| **Right Col** | AGY AI Preset Chips| `3D Glassmorphism`, `Cyberpunk Neon`, `Neumorphism`, `Golden Luxury`, `Minimalist Flat`, `Synthwave Sunset` |
| **Right Col** | Dock Preview Title| `macOS Dock Live Preview` |
| **Toast** | Success Batch | `Batch injection completed successfully for {count} applications.` |
| **Toast** | Ghost Purge | `Launchpad ghost icons purged and database re-indexed.` |

### 5.2 ARIA Accessibility & Keyboard Focus Rules
- **Keyboard Focus Rings**: Visible high-contrast focus rings (`outline: 2px solid #8B5CF6`, `outline-offset: 2px`) on all buttons, inputs, canvas controls, and filter pills.
- **ARIA Roles & Labels**:
  - Left App Scanner: `role="region" aria-label="Application Scanner and Selection List"`
  - Canvas Editor: `role="region" aria-label="512x512 Squircle Icon Canvas Editor"`
  - Preset Chips Group: `role="radiogroup" aria-label="AGY AI Aesthetic Presets"`
  - Live Dock Bar: `role="toolbar" aria-label="macOS Dock Live Preview Shelf"`
  - Progress Announcements: `aria-live="polite"` container for real-time progress & toast updates.

---

## 6. Design Tokens & Component Rules

### 6.1 Complete CSS Custom Properties (`:root`)

```css
:root {
  /* Colors */
  --bg-space: #0B0D14;
  --bg-card: rgba(22, 25, 39, 0.75);
  --bg-card-hover: rgba(30, 34, 53, 0.85);
  --border-glass: rgba(255, 255, 255, 0.08);
  --border-glass-active: rgba(139, 92, 246, 0.5);

  --accent-purple: #8B5CF6;
  --accent-purple-glow: rgba(139, 92, 246, 0.35);
  --accent-cyan: #06B6D4;
  --accent-cyan-glow: rgba(6, 182, 212, 0.35);
  --accent-green: #10B981;
  --accent-amber: #F59E0B;
  --accent-rose: #F43F5E;

  --text-primary: #F8FAFC;
  --text-muted: #94A3B8;
  --text-dim: #64748B;

  /* Fonts & Typography Scale */
  --font-sans: 'Plus Jakarta Sans', -apple-system, BlinkMacSystemFont, 'SF Pro Display', sans-serif;
  --font-mono: 'JetBrains Mono', SFMono-Regular, Menlo, Monaco, monospace;

  /* Spacing Scale (4px Base Grid) */
  --space-1: 4px;
  --space-2: 8px;
  --space-3: 12px;
  --space-4: 16px;
  --space-5: 20px;
  --space-6: 24px;
  --space-8: 32px;
  --space-10: 40px;
  --space-12: 48px;

  /* Radii & Curves */
  --radius-sm: 8px;
  --radius-md: 12px;
  --radius-lg: 16px;
  --radius-xl: 24px;
  --radius-full: 9999px;
  --radius-squircle: 22.37%;

  /* Transitions & Motion Physics */
  --ease-spring: cubic-bezier(0.34, 1.56, 0.64, 1);
  --ease-smooth: cubic-bezier(0.16, 1, 0.3, 1);
  --duration-fast: 150ms;
  --duration-normal: 250ms;
  --duration-slow: 400ms;
}
```

### 6.2 Doppelrand (Double-Bezel) Nested Card Rules
All card containers (Left App List, Middle Canvas Holder, Right AI Box) MUST implement the **Doppelrand** nested architecture:
- **Outer Shell**: `background: rgba(255, 255, 255, 0.03); border: 1px solid rgba(255, 255, 255, 0.08); padding: 8px; border-radius: 20px;`
- **Inner Core**: `background: rgba(22, 25, 39, 0.75); border-radius: 12px; box-shadow: inset 0 1px 1px rgba(255, 255, 255, 0.1);`

---

## 7. Approval & Sign-off

- **UI/UX Architect**: `gsd-ui-researcher`  
- **Compliance Verified**: WCAG 2.2 AA, Apple HIG Big Sur/Sequoia Squircle Guidelines  
- **Execution Target**: Phase 2 Web GUI Studio & AGY AI Engine Implementation (`web/index.html`, `web/styles.css`, `web/app.js`, `mac_icon_studio.py`)  
