# Phase 16: High-DPI Squircle Canvas Studio, Gradient Editor & Asset Export — UI Specification & Component Contract

**Domain:** macOS Sequoia Liquid Dark Glassmorphism / 1024×1024 Retina Canvas / Gabriel Lamé Superellipse ($n=4.5$) / Multi-Stop Gradient Studio (`colord`) / Lucide Vector Glyph Modal / Multi-DPI Export Pipeline  
**Author:** AAS UI-UX Design Lead & Desktop Architecture Specialist  
**Target Codebase:** `/Users/chiio/VSCode/launchpad-ico`  
**Date:** 2026-08-20  
**Status:** Approved & Grounded  

---

## 1. Executive Visual Contract

The **High-DPI Squircle Canvas Studio** serves as the central creative workspace for Launchpad Icon Studio Milestone v4.0. Designed in accordance with **macOS Sequoia Human Interface Guidelines (HIG)**, the **Pure Monochrome Minimal (Apple Pro Display XDR / Linear style)** palette, and **Doppelrand Double-Bezel geometry**, this interface delivers tactile, studio-grade icon crafting with zero visual latency.

```
┌────────────────────────────────────────────────────────────────────────────────────────┐
│                              RETINA STUDIO WORKSPACE                                   │
│                                                                                        │
│  ┌─────────────────────────────────┐   ┌────────────────────────────────────────────┐  │
│  │                                 │   │  GRADIENT & MATERIAL STUDIO CONTROLS       │  │
│  │   HERO 1024×1024 RETINA CANVAS  │   │                                            │  │
│  │   (Superellipse n=4.5)          │   │  [ Presets: Obsidian | Space Gray | Jade ] │  │
│  │                                 │   │  [ Tabs: Linear | Radial | Solid | Glass ] │  │
│  │   - Pass 1: Unclipped Shadow    │   │  [ Multi-Stop Gradient Track (Draggable) ] │  │
│  │   - Pass 2: Clipped Artwork     │   │  [ Rotary Angle Dial (0°–360°) + Sliders ] │  │
│  │   - Pass 3: Specular Border     │   │  [ Lucide Vector Glyph Picker (1,500+) ]   │  │
│  │                                 │   │  [ Smart Squircle Masking & Image Scale  ] │  │
│  │   [ Drag & Drop Image Dropzone] │   │                                            │  │
│  └─────────────────────────────────┘   │  [ EXPORT TRIO: .ICNS | PNG Bundle | Clip] │  │
│                                        └────────────────────────────────────────────┘  │
│  ┌──────────────────────────────────────────────────────────────────────────────────┐  │
│  │  STATIC MULTI-SIZE INSPECTION:  [ 128×128 Launchpad Tile ]  [ 64×64 Dock Tile ]  │  │
│  └──────────────────────────────────────────────────────────────────────────────────┘  │
└────────────────────────────────────────────────────────────────────────────────────────┘
```

### Core Design Principles:
1. **Uncompromised 1024×1024 Retina Backing Store:** The internal canvas is locked to $1024 \times 1024$ pixels, guaranteeing sub-pixel sharpness on 4K/5K Pro Display XDR monitors and preventing rasterization blurriness during export.
2. **Authentic Gabriel Lamé Superellipse Curvature ($n=4.5$):** Mathematical curve matching Apple's continuous curvature formula eliminates unsightly corner pinching.
3. **Doppelrand Double-Bezel Outer Chrome:** Layered $1\text{px}$ outer hairline border (`rgba(255, 255, 255, 0.08)`) and $1\text{px}$ inner specular highlight (`inset 0 1px 1px 0 rgba(255, 255, 255, 0.15)`).
4. **Pure Monochrome Minimal Hierarchy:** Control panels use obsidian `#09090b` and neutral zinc tones so that canvas artwork and vibrant gradients remain the focal hero elements.
5. **Instant Tactile Feedback:** Zero-latency pointer interactions for multi-stop gradient track pins, rotary angle dial rotation, and vector glyph positioning.

---

## 2. Canvas Studio & Hero Squircle Visual Layout

### 2.1 Viewport Geometry & Backing Store

- **Internal Backing Store Dimensions:** `canvas.width = 1024; canvas.height = 1024;`
- **Display Viewport Dimensions:**
  - Compact / Laptop: `w-64 h-64` ($256 \times 256\text{px}$)
  - Desktop / Fullscreen: `w-80 h-80` ($320 \times 320\text{px}$)
  - Object Fit: `object-contain`
- **Center Coordinates:** $(c_x, c_y) = (512, 512)$
- **Squircle Outer Radius:** $r = 460\text{px}$ (yielding a $52\text{px}$ perimeter gutter for unclipped Gaussian drop shadows)
- **Superellipse Curvature Exponent:** $n = 4.5$ with 128 discrete trigonometric perimeter steps.

```
┌──────────────────────────────────────────────────────────────┐ ◄── 1024×1024 Canvas Boundary
│               52px Outer Drop Shadow Gutter                  │
│    ┌────────────────────────────────────────────────────┐    │
│    │                                                    │    │
│    │             Gabriel Lamé Superellipse              │    │
│    │                      (n=4.5)                       │    │
│    │                                                    │    │
│    │               Center (512, 512)                    │    │
│    │                  Radius r=460                      │    │
│    │                                                    │    │
│    │                                                    │    │
│    └────────────────────────────────────────────────────┘    │
│                                                              │
└──────────────────────────────────────────────────────────────┘
```

### 2.2 3-Pass Compositing Visual Specifications

```css
/* Pass 1: Unclipped Outer Drop Shadow */
ctx.shadowColor = state.shadowColor; /* Default: 'rgba(0, 0, 0, 0.45)' */
ctx.shadowBlur = state.shadowBlur * 2; /* 0 to 100px (Default: 48px) */
ctx.shadowOffsetY = state.shadowOffsetY * 2; /* 0 to 60px (Default: 24px) */
ctx.shadowOffsetX = 0;

/* Pass 2: Clipped Squircle Content */
clipPath = new Path2D();
drawSuperellipse(clipPath, 512, 512, 460, 4.5);
ctx.clip(clipPath);

/* Pass 2a: Background Fill (Linear, Radial, Solid, Glass, or Masked Image) */
/* Pass 2b: Specular Top Sheen Highlight */
sheenGradient = ctx.createLinearGradient(512, 512 - 460, 512, 512 + 460 * 0.3);
sheenGradient.addColorStop(0, `rgba(255, 255, 255, ${sheenIntensity * 0.5})`);
sheenGradient.addColorStop(0.6, `rgba(255, 255, 255, ${sheenIntensity * 0.12})`);
sheenGradient.addColorStop(1, 'rgba(255, 255, 255, 0)');

/* Pass 2c: Vector Glyph or Dropped Image Layer */

/* Pass 3: Specular Inset Border Stroke */
ctx.strokeStyle = state.borderColor; /* Default: 'rgba(255, 255, 255, 0.25)' */
ctx.lineWidth = state.borderWidth * 2; /* Default: 3px (1.5px @ 1x) */
drawSuperellipse(ctx, 512, 512, 460, 4.5);
ctx.stroke();
```

---

## 3. Full Gradient Studio & Angle Dial UI Component Contract

### 3.1 Gradient Studio Layout (`GradientEditor.ts`)

The Gradient Studio panel houses the multi-stop gradient track, color stop pins, angle dial, and palette swatches.

```
┌─────────────────────────────────────────────────────────────────────────────┐
│  GRADIENT & MATERIAL STUDIO                                                 │
│                                                                             │
│  [ Presets:  Obsidian | Space Gray | Titanium | Forest | Neon | Glass ]     │
│                                                                             │
│  Background Type:  (●) Linear    ( ) Radial    ( ) Solid    ( ) Glass       │
│                                                                             │
│  Multi-Stop Track:                                                          │
│  ┌───────────────────────────────────────────────────────────────────────┐  │
│  │ ████████████████████▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▒▒▒▒▒▒▒▒▒▒▒░░░░░░░░░░░░░░░░░ │  │
│  └───────────────────────────────────────────────────────────────────────┘  │
│         ▲                                  ▲                             ▲  │
│      [Pin 0]                            [Pin 1]                       [Pin 2]
│      #18181B                            #374151                       #09090B
│     (Selected)                                                              │
│                                                                             │
│  Selected Stop Controls:                                                    │
│  Color: [ █ Color Swatch ]  Hex: [ #18181B ]  Alpha: ▓▓▓▓▓▓▓▓░ 100%  [ 🗑 ] │
│                                                                             │
│  Angle & Position:                                                          │
│  ┌──────────────┐   Angle Slider:                                           │
│  │      │       │   0° ───────●──────────────── 360°             [ 135° ]   │
│  │   ───┼───    │                                                           │
│  │      │  \    │   Glass Shine:                                            │
│  │      ▼       │   0% ────────────●─────────── 100%             [  40% ]   │
│  └──────────────┘                                                           │
│    Rotary Dial                                                              │
└─────────────────────────────────────────────────────────────────────────────┘
```

### 3.2 Multi-Stop Track Specifications

- **Track Height:** `h-8` ($32\text{px}$), `rounded-lg`, with `1px solid var(--border-glass)`.
- **Background Fill:** Dynamically rendered linear-gradient CSS string based on active stops:
  `background: linear-gradient(to right, #18181b 0%, #374151 52%, #09090b 100%);`
- **Stop Pin Geometry:**
  - Width/Height: `w-4 h-6` ($16 \times 24\text{px}$), diamond/arrow bottom pin.
  - Border: `2px solid #ffffff` with drop shadow `0 2px 6px rgba(0,0,0,0.6)`.
  - Active Selected Pin: Rings with `ring-2 ring-white scale-110`.
- **Drag Interaction:** Native Pointer Events (`setPointerCapture`) tracking `clientX` relative to track bounding box, mapped to `0.0` to `1.0`.

### 3.3 Rotary Angle Dial Specifications (`AngleDial.ts`)

- **Dial Dimensions:** `w-14 h-14` ($56 \times 56\text{px}$) circular bezel.
- **Dial Styling:** `rounded-full bg-zinc-900 border border-white/15 shadow-inner flex items-center justify-center relative cursor-grab active:cursor-grabbing`.
- **Center Pivot:** `w-2 h-2 rounded-full bg-white/40`.
- **Needle Indicator:** `absolute top-1 left-1/2 -translate-x-1/2 w-1.5 h-4 bg-white rounded-full origin-bottom shadow-sm`.
- **Pointer Math:** Drag coordinates mapped via $\theta = \operatorname{atan2}(dy, dx) \cdot 180 / \pi + 90^\circ$ (modulo 360).

---

## 4. Smart Squircle Masking & Dropped Image Controls

### 4.1 Dropzone Visual Contract

When a user hovers a file over the hero canvas, the dropzone activates:
- **Default State:** Clean squircle preview with subtle specular shine overlay.
- **Drag Hover State:** Border glows with `ring-2 ring-white/60 scale-[1.02] transition-transform duration-200`, overlay displays a centered translucent badge:
  `[ 📂 Drop PNG, JPG, SVG or ICNS to apply Squircle Mask ]`

### 4.2 Image Transformation Sliders

When a custom image is loaded on the canvas:
- **Image Scale Slider:** Range `20%` to `200%` (Default: `100%`).
- **Horizontal Offset ($X$):** Range `-100px` to `+100px` (Default: `0px`).
- **Vertical Offset ($Y$):** Range `-100px` to `+100px` (Default: `0px`).
- **Image Background Fill:** Color picker permitting transparent, solid obsidian, or custom color fill beneath non-opaque PNGs.
- **Clear Image Button:** `[ ✕ Reset to Gradient Background ]`

---

## 5. 1,500+ Lucide Offline Vector Glyph Modal Spec

### 5.1 Modal Architecture & Positioning (`LucidePickerModal.ts`)

- **Overlay Backdrop:** `fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-md animate-fade-in`
- **Dialog Container:** `max-w-3xl w-full max-h-[85vh] flex flex-col rounded-2xl bg-[#09090b] border border-white/10 shadow-2xl overflow-hidden doppel-card`

```
┌─────────────────────────────────────────────────────────────────────────────┐
│  1,500+ LUCIDE VECTOR ICON LIBRARY                                   [ ✕ ]  │
│  Offline-first vector glyph search for 1024×1024 Retina squircle icons      │
├─────────────────────────────────────────────────────────────────────────────┤
│  🔍 Search 1,500+ icons (e.g. sparkles, code, terminal, shield, mac)...     │
│                                                                             │
│  [ All ] [ Development ] [ Security ] [ Media ] [ System ] [ Devices ] ...  │
├─────────────────────────────────────────────────────────────────────────────┤
│  ┌──────┐ ┌──────┐ ┌──────┐ ┌──────┐ ┌──────┐ ┌──────┐ ┌──────┐ ┌──────┐    │
│  │  ✨  │ │  💻  │ │  ❯_  │ │  🛡️  │ │  ⚡  │ │  🎵  │ │  🌐  │ │  🚀  │    │
│  │spark │ │ code │ │ term │ │shield│ │ cpu  │ │music │ │globe │ │rocket│    │
│  └──────┘ └──────┘ └──────┘ └──────┘ └──────┘ └──────┘ └──────┘ └──────┘    │
│  ┌──────┐ ┌──────┐ ┌──────┐ ┌──────┐ ┌──────┐ ┌──────┐ ┌──────┐ ┌──────┐    │
│  │  ⚙️  │ │  📦  │ │  🔒  │ │  📂  │ │  🎨  │ │  🍎  │ │  ⚡  │ │  🔍  │    │
│  │settings│ package│ lock │ │folder│ │palette│ │apple │ │ zap  │ │search│   │
│  └──────┘ └──────┘ └──────┘ └──────┘ └──────┘ └──────┘ └──────┘ └──────┘    │
│                                                                             │
│  (Scrollable 8-column responsive grid with keyboard navigation)             │
├─────────────────────────────────────────────────────────────────────────────┤
│  Glyph Settings:  Scale: 48%  |  Stroke: 2.0px  |  Color: #FFFFFF  |  X/Y: 0 │
└─────────────────────────────────────────────────────────────────────────────┘
```

### 5.2 Icon Card Micro-Interactions

- **Card Styling:** `flex flex-col items-center justify-center p-3 rounded-xl bg-zinc-900/60 hover:bg-zinc-800 border border-white/5 hover:border-white/20 transition-all cursor-pointer group`
- **Icon SVG:** Authored at `24×24` viewBox, rendered with `stroke="currentColor" stroke-width="2"`, scale up subtly on hover (`group-hover:scale-115 transition-transform`).
- **Selection Action:** Clicking an icon sets `iconName` and `iconSvgPath` in `$canvasState`, plays an animated checkmark micro-feedback, and dismisses the modal.

---

## 6. Static Multi-Size Icon Previews Spec

### 6.1 Inspector Size Tiles Layout (`IconSizePreview.ts`)

Located in the companion right inspector panel (`RightInspector.ts`):

```
┌─────────────────────────────────────────────────────────────────────────────┐
│  NATIVE SIZE PREVIEWS                                                       │
│                                                                             │
│  ┌──────────────────────────────┐        ┌─────────────────┐                │
│  │                              │        │                 │                │
│  │                              │        │   64×64 Tile    │                │
│  │       128×128 Tile           │        │   (Dock / List) │                │
│  │   (Launchpad / Finder)       │        │                 │                │
│  │                              │        └─────────────────┘                │
│  │                              │              64px                         │
│  └──────────────────────────────┘                                           │
│               128px                                                         │
│                                                                             │
│  Lightweight static inspection at native macOS OS scale                     │
└─────────────────────────────────────────────────────────────────────────────┘
```

### 6.2 Visual Contract

- **128px Tile Container:** `w-32 h-32 rounded-2xl bg-zinc-900/50 border border-white/10 p-1 flex items-center justify-center shadow-md`
- **64px Tile Container:** `w-16 h-16 rounded-xl bg-zinc-900/50 border border-white/10 p-0.5 flex items-center justify-center shadow-sm`
- **Downsampling Context:** `ctx.imageSmoothingEnabled = true; ctx.imageSmoothingQuality = 'high';`

---

## 7. Complete Asset Export Trio UI & Action Bar Spec

### 7.1 Action Toolbar Grid

Located at the bottom of the studio controls card:

```
┌─────────────────────────────────────────────────────────────────────────────┐
│  EXPORT & INJECTION TOOLBAR                                                 │
│                                                                             │
│  ┌──────────────┐ ┌──────────────┐ ┌──────────────┐ ┌────────────────────┐  │
│  │  📋 Copy PNG │ │ 📦 .ICNS Pac │ │ 🖼️ PNG Bndl │ │  ⚡ Inject to App  │  │
│  └──────────────┘ └──────────────┘ └──────────────┘ └────────────────────┘  │
│  ┌──────────────┐ ┌──────────────┐ ┌──────────────┐                          │
│  │ 🏷️ 1024px PNG│ │ 🏷️ 512px PNG │ │ 🔄 Reset St  │                          │
│  └──────────────┘ └──────────────┘ └──────────────┘                          │
└─────────────────────────────────────────────────────────────────────────────┘
```

### 7.2 Button Specifications

| Button Label | Visual Class | Trigger Action | Toast Feedback |
|---|---|---|---|
| **Copy PNG Image** | `.doppel-pill bg-zinc-900 hover:bg-zinc-800` | `ExportService.copyCanvasImageToClipboard(canvas)` | *"Icon image copied to clipboard (ready for Figma/Keynote)"* |
| **Export .ICNS** | `.doppel-pill bg-zinc-900 hover:bg-zinc-800` | `ExportService.downloadIcnsPackage(canvas, 'AppIcon.icns')` | *"Exported AppIcon.icns (10 multi-DPI resolutions)"* |
| **Export PNG Bundle** | `.doppel-pill bg-zinc-900 hover:bg-zinc-800` | `ExportService.downloadPngBundle(canvas)` | *"Exported PNG bundle (16px to 1024px)"* |
| **Inject to App** | `.doppel-pill bg-white text-black font-bold` | `injectIconApi({ app_path, icon_b64, refresh: true })` | *"Icon successfully injected into Target.app!"* |
| **Export 1024px** | `.doppel-pill bg-zinc-900/50 hover:bg-zinc-800` | `ExportService.downloadCanvasPng(canvas, 'icon-1024.png')` | *"Saved icon-1024.png (1024×1024 Retina)"* |
| **Export 512px** | `.doppel-pill bg-zinc-900/50 hover:bg-zinc-800` | `ExportService.downloadScaledCanvasPng(canvas, 512, 'icon-512.png')` | *"Saved icon-512.png (512×512)"* |
| **Reset Canvas** | `.doppel-pill bg-zinc-900/50 hover:bg-zinc-800` | `resetCanvasState()` | *"Canvas reset to default state"* |

---

## 8. Typography, Spacing & Micro-Interactions

| UI Element | Font Family | Size | Weight | Color (Dark / Light) | Spacing / Box Model |
|---|---|---|---|---|---|
| **Studio Section Title** | Nunito Sans / Plus Jakarta | `18px` | `800` | `#ffffff` / `#09090b` | `mb-3 pb-2 border-b border-white/10` |
| **Control Group Label** | Geist Sans | `11px` | `600` | `#a1a1aa` / `#52525b` | `tracking-wider uppercase mb-1.5` |
| **Slider Value Badge** | Geist Mono | `11px` | `600` | `#ffffff` / `#09090b` | `px-2 py-0.5 rounded bg-zinc-800` |
| **Hex Code Input** | Geist Mono | `11px` | `500` | `#ffffff` / `#09090b` | `w-20 px-2 py-1 bg-zinc-900 border` |
| **Preset Chip** | Geist Sans | `11px` | `600` | `#f4f4f5` / `#09090b` | `px-3 py-1 rounded-full border` |
| **Modal Icon Card Name** | Geist Sans | `10px` | `500` | `#a1a1aa` / `#52525b` | `mt-1 truncate max-w-[60px]` |

---

## 9. Accessibility & High-DPI Display Contract

1. **Retina Display Anti-Aliasing:** All canvas draw passes use `ctx.imageSmoothingQuality = 'high'` and sub-pixel trigonometric step resolution ($128$ points per superellipse).
2. **Keyboard Navigation:**
   - Sliders support standard arrow key increments (`Step = 1` for angle, `0.5` for stroke, `1%` for scale).
   - Angle dial responds to `PageUp` / `PageDown` (15° jumps) when focused.
   - Lucide search input autofocuses on `⌘F` or modal trigger, supports `Esc` dismissal.
3. **Contrast Compliance:**
   - Active buttons (`#ffffff` on `#09090b`) deliver **18.2:1 contrast ratio**, exceeding WCAG AAA standards.
   - Secondary controls (`#a1a1aa` on `#18181b`) deliver **7.4:1 contrast ratio**, exceeding WCAG AA standards.

---

*Phase 16 UI Specification approved & ready for plan generation.*
