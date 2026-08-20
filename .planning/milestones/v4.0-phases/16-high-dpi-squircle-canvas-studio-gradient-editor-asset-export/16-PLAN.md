---
phase: 16-high-dpi-squircle-canvas-studio-gradient-editor-asset-export
plan: 16-PLAN
title: High-DPI Squircle Canvas Studio, Gradient Editor & Asset Export
status: planned
wave: 1
dependencies:
  - 14-PLAN
  - 15-PLAN
requirements:
  - STUD-01
  - STUD-02
  - STUD-03
  - STUD-04
decisions:
  - D-01
  - D-02
  - D-03
  - D-04
  - D-05
  - D-06
files_to_modify:
  - src/renderer/src/types/canvas.ts
  - src/renderer/src/stores/canvasStore.ts
  - src/renderer/src/utils/squircleMath.ts
  - src/renderer/src/components/Studio/SquircleCanvas.ts
  - src/renderer/src/components/Studio/CanvasToolbar.ts
  - src/renderer/src/components/Studio/LucidePickerModal.ts
  - src/renderer/src/components/Studio/StudioWorkspace.ts
  - src/renderer/src/components/Inspector/RightInspector.ts
  - src/renderer/src/services/exportService.ts
  - tests/unit/canvasStore.test.ts
files_to_create:
  - src/renderer/src/components/Studio/GradientEditor.ts
  - src/renderer/src/components/Studio/AngleDial.ts
  - src/renderer/src/components/Inspector/IconSizePreview.ts
  - tests/unit/squircleCanvas.test.ts
  - tests/unit/canvasToolbar.test.ts
  - tests/unit/exportService.test.ts
---

# Phase 16 Plan: High-DPI Squircle Canvas Studio, Gradient Editor & Asset Export

## Objective

Deliver the central icon crafting studio for Launchpad Icon Studio Milestone v4.0. This phase establishes:
1. **3-Pass Retina 1024×1024 Canvas Pipeline (`D-01`, `STUD-01`):** Fixed 1024×1024 internal pixel backing store paired with Gabriel Lamé continuous superellipse math ($\|x/a\|^{4.5} + \|y/b\|^{4.5} = 1$). Compositing executes in three distinct passes—Pass 1 (unclipped drop shadow) $\to$ Pass 2 (clipped squircle background, sheen, and glyph) $\to$ Pass 3 (specular inset border)—completely eliminating drop shadow cropping artifacts.
2. **Smart Squircle Masking (`D-02`, `STUD-01`, `STUD-03`):** Dropped image assets (PNG, JPG, SVG, WebP, ICNS) automatically conform to Apple continuous superellipse curvature with interactive scale (20%–200%), XY offset positioning, background fill layering, and border framing.
3. **Full Gradient Studio Engine (`D-03`, `STUD-02`):** Multi-stop interactive gradient track (click-to-add, drag-to-position, click-to-delete stops), tactile draggable rotary angle dial (0°–360°) with synchronized range slider, linear vs radial toggle, alpha channel slider, and curated Apple Sequoia / Pro Display XDR preset swatches.
4. **1,500+ Lucide Offline Vector Glyph Modal (`D-04`, `STUD-03`):** Searchable modal browser querying bundled `lucide-icons.json` (~1,500 vector icons) with instant category filtering, vector scaling (20%–90%), stroke width adjustment (1–8px), XY offset translation, and specular top sheen toggle.
5. **Static Multi-Size Icon Previews (128px & 64px) (`D-05`, `STUD-01`):** Clean, lightweight, static preview tiles in the companion inspector showing the icon at native macOS scales without heavy physics or animation overhead.
6. **Complete Asset Export Trio (`D-06`, `STUD-04`):** 1-Click macOS clipboard sync (`NSFilenamesPboardType` + PNG image buffer for `⌘V` into Finder, Figma, and Xcode), standalone multi-DPI binary `.icns` generation (16px to 1024px with `@2x` Retina tiers), and full multi-resolution PNG bundles.
7. **Comprehensive Unit Testing:** Vitest suites for squircle canvas rendering, canvas toolbar interactions, export services, and store reducers.

---

## Requirements & Implementation Decisions Covered

| ID | Type | Description | File Targets |
|---|---|---|---|
| **`STUD-01`** | Req | High-resolution 1024×1024 Retina canvas 2D rendering pipeline generating authentic Apple continuous superellipse squircle curvature ($\|x/a\|^{4.5} + \|y/b\|^{4.5} = 1$). | [`SquircleCanvas.ts`](file:///Users/chiio/VSCode/launchpad-ico/src/renderer/src/components/Studio/SquircleCanvas.ts)<br>[`squircleMath.ts`](file:///Users/chiio/VSCode/launchpad-ico/src/renderer/src/utils/squircleMath.ts) |
| **`STUD-02`** | Req | Interactive multi-stop linear/radial gradient editor with draggable angle dial, color stops, alpha opacity slider, and curated macOS preset palettes. | [`GradientEditor.ts`](file:///Users/chiio/VSCode/launchpad-ico/src/renderer/src/components/Studio/GradientEditor.ts)<br>[`AngleDial.ts`](file:///Users/chiio/VSCode/launchpad-ico/src/renderer/src/components/Studio/AngleDial.ts)<br>[`canvasStore.ts`](file:///Users/chiio/VSCode/launchpad-ico/src/renderer/src/stores/canvasStore.ts) |
| **`STUD-03`** | Req | Local vector icon library picker (1,500+ Lucide icons), custom SVG/PNG dropzone, glyph scaling/offset controls, and specular sheen / drop shadow adjustment. | [`LucidePickerModal.ts`](file:///Users/chiio/VSCode/launchpad-ico/src/renderer/src/components/Studio/LucidePickerModal.ts)<br>[`CanvasToolbar.ts`](file:///Users/chiio/VSCode/launchpad-ico/src/renderer/src/components/Studio/CanvasToolbar.ts) |
| **`STUD-04`** | Req | Multi-resolution export pipeline generating `.icns` packages, multi-DPI PNG bundles, and native macOS clipboard pasteboard synchronization (`NSFilenamesPboardType`). | [`exportService.ts`](file:///Users/chiio/VSCode/launchpad-ico/src/renderer/src/services/exportService.ts) |
| **`D-01`** | Dec | 3-Pass Retina 1024×1024 Canvas Pipeline: Pass 1 (Unclipped shadow) $\to$ Pass 2 (Clipped gradient/sheen/glyph) $\to$ Pass 3 (Specular border). | [`SquircleCanvas.ts`](file:///Users/chiio/VSCode/launchpad-ico/src/renderer/src/components/Studio/SquircleCanvas.ts) |
| **`D-02`** | Dec | Smart Squircle Masking for dropped images with scale, offset, and background fill controls. | [`SquircleCanvas.ts`](file:///Users/chiio/VSCode/launchpad-ico/src/renderer/src/components/Studio/SquircleCanvas.ts)<br>[`canvasStore.ts`](file:///Users/chiio/VSCode/launchpad-ico/src/renderer/src/stores/canvasStore.ts) |
| **`D-03`** | Dec | Full Gradient Studio Engine with multi-stop gradient track, angle dial, alpha slider, and palette presets. | [`GradientEditor.ts`](file:///Users/chiio/VSCode/launchpad-ico/src/renderer/src/components/Studio/GradientEditor.ts)<br>[`AngleDial.ts`](file:///Users/chiio/VSCode/launchpad-ico/src/renderer/src/components/Studio/AngleDial.ts) |
| **`D-04`** | Dec | 1,500+ Lucide Offline Vector Glyph Modal with local JSON search, categories, and scale/offset controls. | [`LucidePickerModal.ts`](file:///Users/chiio/VSCode/launchpad-ico/src/renderer/src/components/Studio/LucidePickerModal.ts) |
| **`D-05`** | Dec | Static Multi-Size Icon Previews (128px & 64px) in the inspector panel. | [`IconSizePreview.ts`](file:///Users/chiio/VSCode/launchpad-ico/src/renderer/src/components/Inspector/IconSizePreview.ts)<br>[`RightInspector.ts`](file:///Users/chiio/VSCode/launchpad-ico/src/renderer/src/components/Inspector/RightInspector.ts) |
| **`D-06`** | Dec | Complete Asset Export Trio: macOS clipboard sync, multi-DPI `.icns` binary packaging, and PNG bundle. | [`exportService.ts`](file:///Users/chiio/VSCode/launchpad-ico/src/renderer/src/services/exportService.ts) |

---

## Waves & Task Breakdown

```mermaid
graph TD
  subgraph Wave1["Wave 1: Canvas State Store & 3-Pass Retina Canvas Engine"]
    T1["Task 1: Extend canvas.ts & canvasStore.ts State Actions"]
    T2["Task 2: Refactor SquircleCanvas.ts to BaseComponent (3-Pass & Smart Masking)"]
  end

  subgraph Wave2["Wave 2: Gradient Studio, Rotary Angle Dial & Vector Glyph Browser"]
    T3["Task 3: Implement GradientEditor.ts, AngleDial.ts & refactor CanvasToolbar.ts"]
    T4["Task 4: Refactor LucidePickerModal.ts with 1,500+ Vector Browser"]
  end

  subgraph Wave3["Wave 3: Static Previews, Asset Export Trio & Unit Verification"]
    T5["Task 5: Implement IconSizePreview.ts & Complete Export Trio in exportService.ts"]
    T6["Task 6: Vitest Suites (squircleCanvas, canvasToolbar, exportService, canvasStore)"]
  end

  T1 --> T2
  T1 --> T3
  T2 --> T3
  T3 --> T4
  T2 --> T5
  T3 --> T5
  T4 --> T6
  T5 --> T6
```

---

## Detailed Tasks

### Wave 1: Canvas State Store & 3-Pass Retina Canvas Engine

#### Task 1: Extend `canvas.ts` and `canvasStore.ts` with Multi-Stop Gradients, Radial/Linear Modes, and Smart Image Masking State
- **Files to Modify**:
  - [`src/renderer/src/types/canvas.ts`](file:///Users/chiio/VSCode/launchpad-ico/src/renderer/src/types/canvas.ts)
  - [`src/renderer/src/stores/canvasStore.ts`](file:///Users/chiio/VSCode/launchpad-ico/src/renderer/src/stores/canvasStore.ts)
- **Target Requirements & Decisions**: `STUD-01`, `STUD-02`, `D-02`, `D-03`
- **Implementation Details**:
  1. **`canvas.ts` Type Definitions**:
     - Update `BackgroundType` union to `'solid' | 'gradient-linear' | 'gradient-radial' | 'mesh' | 'glass' | 'image'`.
     - Extend `CanvasState`:
       ```typescript
       export interface GradientStop {
         offset: number; // 0.0 to 1.0
         color: string;  // Hex or RGBA string
       }

       export interface CanvasState {
         size: number; // 1024
         squircleCurvature: number; // 4.5 for Apple HIG superellipse
         bgType: BackgroundType;
         solidColor: string;
         gradientAngle: number; // 0 to 360 degrees
         gradientStops: GradientStop[];
         activeStopIndex: number; // Index of currently selected stop in toolbar
         glassOpacity: number;
         glassBlur: number;
         iconName: string;
         iconSvgPath?: string;
         iconColor: string;
         iconSizeRatio: number; // 0.20 to 0.90
         iconStrokeWidth: number; // 1 to 8 px
         iconOffsetX: number; // -100 to 100 px
         iconOffsetY: number; // -100 to 100 px
         shadowBlur: number; // 0 to 50 px
         shadowColor: string;
         shadowOffsetY: number; // 0 to 40 px
         borderWidth: number; // 0 to 10 px
         borderColor: string;
         sheenIntensity: number; // 0.0 to 1.0
         customImageElement?: HTMLImageElement | null;
         customImageUrl?: string | null;
         imageScale: number; // 0.2 to 2.0 (default 1.0)
         imageOffsetX: number; // -100 to 100 px (default 0)
         imageOffsetY: number; // -100 to 100 px (default 0)
         imageBgFill: string; // 'transparent' or color string
       }
       ```
  2. **`canvasStore.ts` Action Handlers**:
     - Extend `DEFAULT_CANVAS_STATE` with full default values (including `activeStopIndex: 0`, `iconOffsetX: 0`, `iconOffsetY: 0`, `imageScale: 1.0`, `imageOffsetX: 0`, `imageOffsetY: 0`, `imageBgFill: 'transparent'`).
     - Export store actions:
       - `updateCanvasState(partial: Partial<CanvasState>): void`
       - `setBgType(bgType: BackgroundType): void`
       - `setSolidColor(solidColor: string): void`
       - `setGradient(gradientAngle: number, gradientStops: GradientStop[]): void`
       - `addGradientStop(offset: number, color: string): void` (inserts new stop and sorts stops by offset)
       - `removeGradientStop(index: number): void` (removes stop if total stops > 2)
       - `updateGradientStop(index: number, stop: Partial<GradientStop>): void`
       - `setActiveStopIndex(index: number): void`
       - `setCustomImage(url: string | null, element?: HTMLImageElement | null): void` (automatically sets `bgType = 'image'`)
       - `updateImageTransform(scale: number, offsetX: number, offsetY: number): void`
       - `updateIconTransform(sizeRatio: number, strokeWidth: number, offsetX: number, offsetY: number): void`
       - `setIcon(iconName: string, iconSvgPath?: string): void`
       - `resetCanvasState(): void`
- **Verification**:
  - Run `tests/unit/canvasStore.test.ts` to confirm new actions correctly mutate state without mutation side-effects.

---

#### Task 2: Refactor `SquircleCanvas.ts` into `BaseComponent` with 1024×1024 Retina Backing Store, Gabriel Lamé Superellipse ($n=4.5$) Math, 3-Pass Compositing, and Smart Drag & Drop Masking
- **Files to Modify**:
  - [`src/renderer/src/components/Studio/SquircleCanvas.ts`](file:///Users/chiio/VSCode/launchpad-ico/src/renderer/src/components/Studio/SquircleCanvas.ts)
  - [`src/renderer/src/utils/squircleMath.ts`](file:///Users/chiio/VSCode/launchpad-ico/src/renderer/src/utils/squircleMath.ts)
- **Target Requirements & Decisions**: `STUD-01`, `STUD-03`, `D-01`, `D-02`
- **Implementation Details**:
  1. **`SquircleCanvas.ts` Architecture**:
     - Extend `BaseComponent` (`export class SquircleCanvas extends BaseComponent`).
     - Backing store resolution: fixed $1024 \times 1024\text{px}$ (`canvas.width = 1024; canvas.height = 1024;`).
     - Display dimensions: `w-64 h-64 md:w-80 md:h-80 select-none object-contain relative`.
     - Center $(c_x, c_y) = (512, 512)$, Radius $r = 460\text{px}$ (52px outer gutter for unclipped drop shadows).
  2. **3-Pass Compositing Execution (`D-01`)**:
     - **Pass 1 (Unclipped Outer Drop Shadow)**:
       - `ctx.save()`; set `ctx.shadowColor = state.shadowColor`, `ctx.shadowBlur = state.shadowBlur * 2`, `ctx.shadowOffsetY = state.shadowOffsetY * 2`, `ctx.shadowOffsetX = 0`.
       - `ctx.fillStyle = '#000000'`; trace superellipse path via `drawSuperellipse(ctx, cx, cy, r, state.squircleCurvature || 4.5)` and `ctx.fill()`.
       - `ctx.restore()`.
     - **Pass 2 (Clipped Squircle Content)**:
       - `ctx.save()`; create `const clipPath = new Path2D()`; `drawSuperellipse(clipPath, cx, cy, r, state.squircleCurvature || 4.5)`; `ctx.clip(clipPath)`.
       - **2a. Background Fill**:
         - `linear-gradient`: Compute angle vector coordinates $(x_0, y_0) \to (x_1, y_1)$ rotated by `gradientAngle`; apply all `state.gradientStops`.
         - `radial-gradient`: Radial from $(cx, cy, 0)$ to $(cx, cy, r)$ with `state.gradientStops`.
         - `solid`: `ctx.fillStyle = state.solidColor; ctx.fillRect(0, 0, w, h);`.
         - `glass`: Translucent obsidian fill `rgba(24, 24, 27, opacity)` + linear refraction specular sheen.
         - `image`: Draw background underlay (`state.imageBgFill`), aspect-fit calculate image dimensions scaled by `state.imageScale`, translated by `(state.imageOffsetX * 2, state.imageOffsetY * 2)`, and render with `ctx.drawImage()`.
       - **2b. Specular Top Sheen Highlight**:
         - If `state.sheenIntensity > 0`: Linear gradient from $(cx, cy - r)$ to $(cx, cy + r \times 0.3)$ with quadratic falloff (`rgba(255,255,255, sheen * 0.5)` to `rgba(255,255,255, 0)`).
       - **2c. Vector Glyph Layer**:
         - If `state.iconSvgPath`: Cache `Path2D(state.iconSvgPath)`. Translate to $(cx + state.iconOffsetX \times 2, cy + state.iconOffsetY \times 2)$. Scale by target dimension $(2r \cdot \text{iconSizeRatio}) / 24$. Translate by $(-12, -12)$ to center origin. Apply `ctx.strokeStyle`, `ctx.lineWidth`, `ctx.lineCap = 'round'`, `ctx.lineJoin = 'round'`, and execute `ctx.stroke(path)`.
       - `ctx.restore()` (exit clipped region).
     - **Pass 3 (Specular Inset Border Stroke)**:
       - If `state.borderWidth > 0`: `ctx.save()`; `ctx.strokeStyle = state.borderColor`; `ctx.lineWidth = state.borderWidth * 2`; `drawSuperellipse(ctx, cx, cy, r, state.squircleCurvature || 4.5)`; `ctx.stroke()`; `ctx.restore()`.
  3. **Smart Drag & Drop Ingestion (`D-02`)**:
     - Intercept `dragover`, `dragleave`, `drop` events on the canvas wrapper with `e.preventDefault()`, `e.stopPropagation()`.
     - Visual hover ring indicator (`ring-2 ring-white/60 scale-[1.02]`).
     - On file drop: Read file via `FileReader.readAsDataURL(file)`. Instantiate `new Image()`. On load, invoke `setCustomImage(dataUrl, img)` and trigger immediate render.
  4. **Performance & Memory Management**:
     - Coalesce high-frequency slider updates using `requestAnimationFrame(this.rafDraw)`.
     - Implement `destroy()` unregistering stores, cancelling pending RAF loops, and releasing canvas references.
- **Verification**:
  - Verify canvas renders at 1024×1024 internal resolution.
  - Verify drop shadow is not clipped by outer boundaries.
  - Verify custom image drag-and-drop renders inside the squircle mask.

---

### Wave 2: Gradient Studio Engine, Rotary Angle Dial & Offline Lucide Glyph Browser

#### Task 3: Implement `GradientEditor.ts`, `AngleDial.ts` and Refactor `CanvasToolbar.ts` into `BaseComponent`
- **Files to Create**:
  - [`src/renderer/src/components/Studio/GradientEditor.ts`](file:///Users/chiio/VSCode/launchpad-ico/src/renderer/src/components/Studio/GradientEditor.ts)
  - [`src/renderer/src/components/Studio/AngleDial.ts`](file:///Users/chiio/VSCode/launchpad-ico/src/renderer/src/components/Studio/AngleDial.ts)
- **Files to Modify**:
  - [`src/renderer/src/components/Studio/CanvasToolbar.ts`](file:///Users/chiio/VSCode/launchpad-ico/src/renderer/src/components/Studio/CanvasToolbar.ts)
- **Target Requirements & Decisions**: `STUD-02`, `STUD-03`, `D-03`
- **Implementation Details**:
  1. **`GradientEditor.ts` (Interactive Multi-Stop Track)**:
     - Extend `BaseComponent`.
     - Render gradient track bar (`h-8 w-full rounded-lg relative border border-white/10 select-none cursor-pointer overflow-visible`).
     - Render dynamic stop pins at `left: ${stop.offset * 100}%` with active highlight ring.
     - Pointer interactions:
       - Clicking empty track adds a new stop pin at pointer offset $x / \text{trackWidth}$.
       - Dragging stop pin (`setPointerCapture`) updates stop offset between `0.0` and `1.0`.
       - Clicking pin selects it as `activeStopIndex`.
       - Delete stop button removes selected stop (when total stops > 2).
     - Color controls for active stop: HTML5 `<input type="color">`, hex text display, and alpha opacity slider (0%–100%).
  2. **`AngleDial.ts` (Tactile Draggable Rotary Angle Dial)**:
     - Extend `BaseComponent`.
     - Render circular dial (`w-14 h-14 rounded-full bg-zinc-900 border border-white/15 shadow-inner relative flex items-center justify-center cursor-grab active:cursor-grabbing`).
     - Needle indicator rotates via `transform: rotate(${angle}deg)`.
     - Drag handler calculates pointer angle around dial center using $\theta = (\operatorname{atan2}(dy, dx) \cdot 180 / \pi + 90) \pmod{360}$.
     - Synchronized numeric degree badge (`${Math.round(angle)}°`) and range slider (0°–360°).
  3. **`CanvasToolbar.ts` Refactoring**:
     - Extend `BaseComponent`.
     - Register `GradientEditor` and `AngleDial` as child components.
     - Curated Apple Pro Display XDR & Sequoia monochrome presets:
       - Deep Obsidian, Space Gray, Pure Titanium, Silver Foil, Midnight Blue, Forest Jade, Sunset Flame, Cyber Neon, Frosted Glass.
     - Background mode tabs: Linear, Radial, Solid, Glass.
     - Comprehensive parameter sliders: Glass shine (0%–100%), Drop shadow blur (0–50px), Vector icon scale (20%–90%), Stroke width (1–8px), XY offsets.
     - Custom image transformation controls (visible when `bgType === 'image'`): Scale (20%–200%), X/Y offsets, background fill, and "Reset to Gradient" button.
     - Action toolbar: Copy PNG, Export .ICNS, Export PNG Bundle, Export 1024px, Export 512px, Inject to App, Reset Canvas.
- **Verification**:
  - Test dragging stop pins and adding/deleting gradient stops.
  - Test rotating angle dial from 0° through 360°.
  - Test preset buttons updating canvas state in one click.

---

#### Task 4: Refactor `LucidePickerModal.ts` with 1,500+ Lucide Offline Vector Glyph Browser
- **Files to Modify**:
  - [`src/renderer/src/components/Studio/LucidePickerModal.ts`](file:///Users/chiio/VSCode/launchpad-ico/src/renderer/src/components/Studio/LucidePickerModal.ts)
- **Target Requirements & Decisions**: `STUD-03`, `D-04`
- **Implementation Details**:
  1. **`LucidePickerModal.ts` Architecture**:
     - Extend `BaseComponent`.
     - Overlay backdrop: `fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-md transition-opacity`.
     - Dialog container: `max-w-3xl w-full max-h-[85vh] flex flex-col rounded-2xl bg-[#09090b] border border-white/10 shadow-2xl overflow-hidden doppel-card`.
  2. **Data Ingestion & Offline Search Index**:
     - Fetch bundled `/lucide-icons.json` (~1,500 vector icons). Fall back to built-in offline set if fetch fails.
     - Real-time search query matching icon name and tags with fast lowercase indexing.
     - Category filter tabs: `all`, `development`, `security`, `media`, `system`, `devices`, `objects`, `shapes`.
  3. **Glyph Grid & Selection**:
     - 8-column responsive grid with smooth scrolling.
     - Icon cards with SVG preview (`24×24` viewBox, `stroke="currentColor"`, hover zoom animation).
     - Selecting an icon updates `$canvasState` with `iconName` and `iconSvgPath`, shows success toast, and closes modal.
     - Keyboard navigation: Escape key dismisses modal; `⌘F` focuses search input.
- **Verification**:
  - Verify searching "sparkles", "terminal", "shield", "apple" filters icons instantly.
  - Verify selecting an icon updates hero canvas glyph without errors.

---

### Wave 3: Static Previews, Asset Export Trio & Unit Verification

#### Task 5: Implement `IconSizePreview.ts` and Enhance `exportService.ts` with Complete Export Trio
- **Files to Create**:
  - [`src/renderer/src/components/Inspector/IconSizePreview.ts`](file:///Users/chiio/VSCode/launchpad-ico/src/renderer/src/components/Inspector/IconSizePreview.ts)
- **Files to Modify**:
  - [`src/renderer/src/components/Inspector/RightInspector.ts`](file:///Users/chiio/VSCode/launchpad-ico/src/renderer/src/components/Inspector/RightInspector.ts)
  - [`src/renderer/src/services/exportService.ts`](file:///Users/chiio/VSCode/launchpad-ico/src/renderer/src/services/exportService.ts)
  - [`src/renderer/src/components/Studio/StudioWorkspace.ts`](file:///Users/chiio/VSCode/launchpad-ico/src/renderer/src/components/Studio/StudioWorkspace.ts)
- **Target Requirements & Decisions**: `STUD-01`, `STUD-04`, `D-05`, `D-06`
- **Implementation Details**:
  1. **`IconSizePreview.ts` (Static macOS Size Inspection Tiles)**:
     - Extend `BaseComponent`.
     - Contains two companion canvas elements:
       - 128px tile (`width="128" height="128"` for Launchpad / Finder scale).
       - 64px tile (`width="64" height="64"` for Dock scale).
     - Subscribes to `$canvasState`. Redraws both tiles by downsampling from the master 1024×1024 canvas using `ctx.imageSmoothingEnabled = true; ctx.imageSmoothingQuality = 'high';`.
     - Zero animation overhead to prevent GPU throttling during active canvas editing (`D-05`).
     - Mount inside `RightInspector.ts` above or below metadata card.
  2. **`exportService.ts` Complete Export Trio (`D-06`, `STUD-04`)**:
     - **1-Click Clipboard Sync (`copyCanvasImageToClipboard`)**:
       - Primary: `window.electronAPI.writeImageToClipboard(dataUrl)` (native Cocoa pasteboard).
       - Fallback: `navigator.clipboard.write([new ClipboardItem({ 'image/png': blob })])`.
     - **Native File Clipboard Sync (`copyFilesToClipboard`)**:
       - `window.electronAPI.writeFilesToClipboard(filePaths)` for `NSFilenamesPboardType` (Finder `⌘I` $\to$ `⌘V`).
     - **Pure TypeScript Binary `.icns` Generator (`createIcnsBinary`, `downloadIcnsPackage`)**:
       - Pack OSType resolution chunks:
         - `ic04` (16×16), `ic11` (32×32 @2x), `ic05` (32×32), `ic12` (64×64 @2x), `ic07` (128×128), `ic13` (256×256 @2x), `ic08` (256×256), `ic14` (512×512 @2x), `ic09` (512×512), `ic10` (1024×1024 @2x Master).
       - Build 8-byte file header: ASCII `icns` (`0x69, 0x63, 0x6e, 0x73`) + 4-byte `totalLength` (UInt32BE).
       - Append 8-byte chunk headers: 4-byte OSType + 4-byte chunk length + PNG buffer data.
       - Package and trigger download as `AppIcon.icns`.
     - **Multi-DPI PNG Bundle (`downloadPngBundle`, `generateMultiResolutionPngs`)**:
       - Downsample and export individual PNG files for 16, 32, 64, 128, 256, 512, 1024px.
- **Verification**:
  - Verify static size tiles update synchronously on canvas change.
  - Verify `.icns` binary output has valid `icns` header and valid OSType subchunks.
  - Verify PNG export downloads correctly at requested dimensions.

---

#### Task 6: Write Vitest Unit Tests & Verify All Suites Pass (100% Green)
- **Files to Create**:
  - [`tests/unit/squircleCanvas.test.ts`](file:///Users/chiio/VSCode/launchpad-ico/tests/unit/squircleCanvas.test.ts)
  - [`tests/unit/canvasToolbar.test.ts`](file:///Users/chiio/VSCode/launchpad-ico/tests/unit/canvasToolbar.test.ts)
  - [`tests/unit/exportService.test.ts`](file:///Users/chiio/VSCode/launchpad-ico/tests/unit/exportService.test.ts)
- **Files to Modify**:
  - [`tests/unit/canvasStore.test.ts`](file:///Users/chiio/VSCode/launchpad-ico/tests/unit/canvasStore.test.ts)
- **Target Requirements & Decisions**: `STUD-01`–`STUD-04`, `D-01`–`D-06`
- **Implementation Details**:
  1. **`tests/unit/squircleCanvas.test.ts`**:
     - Test `SquircleCanvas` inherits from `BaseComponent`.
     - Test canvas backing store initializes at $1024 \times 1024$.
     - Test 3-pass draw pipeline executes without errors for solid, linear gradient, radial gradient, glass, and image modes.
     - Test drop event handler parsing dropped image files.
     - Test clean `destroy()` unmounting and subscription cleanup.
  2. **`tests/unit/canvasToolbar.test.ts`**:
     - Test `CanvasToolbar` inherits from `BaseComponent`.
     - Test rendering of preset chips, background tabs, gradient track, angle dial, and sliders.
     - Test clicking preset updates `$canvasState`.
     - Test angle dial math and degree clamping.
     - Test adding and deleting gradient stops.
     - Test slider value synchronization with store.
  3. **`tests/unit/exportService.test.ts`**:
     - Test `createIcnsBinary`: assert binary output starts with ASCII `icns` (`[0x69, 0x63, 0x6e, 0x73]`) and contains chunk headers (`ic04`, `ic10`, etc.).
     - Test `generateMultiResolutionPngs` generates all 7 Apple resolution tiers (16 to 1024px).
     - Test clipboard copy fallback handling.
  4. **`tests/unit/canvasStore.test.ts`**:
     - Test new actions: `addGradientStop`, `removeGradientStop`, `updateGradientStop`, `setCustomImage`, `updateImageTransform`, `updateIconTransform`.
  5. **Execute Test Suite**:
     - Run `npm test` and verify all unit tests pass with zero failures.
- **Verification**:
  - Vitest reports 100% green across all test files.

---

## Test & Quality Assurance Strategy

```
┌─────────────────────────────────────────────────────────────────────────────┐
│  Phase 16 Test Verification Matrix                                          │
├──────────────────────────┬──────────────────────────────────────────────────┤
│ squircleMath.test.ts     │ Superellipse formula (n=4.5) & Dock physics      │
│ canvasStore.test.ts      │ Multi-stop gradient, transforms & image actions  │
│ squircleCanvas.test.ts   │ 3-Pass 1024×1024 compositing & smart masking     │
│ canvasToolbar.test.ts    │ Gradient track, angle dial & preset interactions │
│ exportService.test.ts    │ Binary .icns packaging & multi-DPI PNGs          │
│ full test suite          │ npm test (all 30+ test files green)              │
└──────────────────────────┴──────────────────────────────────────────────────┘
```

---

## Pitfall Prevention Checklist

- [x] **No Canvas Blurriness (Pitfall 3):** Backing store is locked to $1024 \times 1024\text{px}$; CSS displays at $256\text{px}$–$320\text{px}$ for Retina sharpness.
- [x] **No Cropped Drop Shadows (Pitfall 3):** Drop shadows rendered on unclipped context in Pass 1 with a 52px outer gutter ($r=460$, $cx=512$, $cy=512$).
- [x] **No Base64 Floods during Slider Drag (Pitfall 7):** Slider inputs mutate parametric canvas state only; Base64 conversion happens strictly on export/inject commit.
- [x] **Safe Drag & Drop Ingestion (Pitfall 4):** Global `dragover`/`drop` prevention avoids Electron window navigation.
- [x] **BaseComponent Lifecycle Standard:** All components inherit from `BaseComponent` and cleanly unsubscribe from Nanostores on `destroy()`.
