# Phase 16: High-DPI Squircle Canvas Studio, Gradient Editor & Asset Export — Research

**Domain:** High-DPI HTML5 Canvas 2D / Gabriel Lamé Superellipse Math ($n=4.5$) / 3-Pass Retina Compositing / Multi-Stop Gradient Studio (`colord`) / Lucide Vector Glyph Modal / Smart Squircle Masking / Multi-DPI `.icns` & PNG Export Pipeline  
**Author:** GSD Phase Researcher & AAS Technical Investigator  
**Target Codebase:** `/Users/chiio/VSCode/launchpad-ico`  
**Date:** 2026-08-20  
**Status:** Completed & Grounded  

---

## 1. Executive Summary

Phase 16 delivers the core creative engine of Launchpad Icon Studio Milestone v4.0: the **High-DPI Squircle Canvas Studio, Multi-Stop Gradient Editor, Offline Vector Glyph Library, and Complete Asset Export Pipeline**.

Building upon the macOS Sequoia window shell (Phase 13), Liquid Dark Glass design system (Phase 14), and App Explorer (Phase 15), Phase 16 solves the longstanding challenge of desktop icon customization: rendering authentic, pixel-perfect Apple squircle curvature at Retina resolutions without blurriness, shadow-clipping artifacts, or frame-rate stutter during real-time parameter tweaking.

```
┌──────────────────────────────────────────────────────────────────────────────────┐
│                      3-PASS 1024×1024 RETINA CANVAS PIPELINE                     │
│                                                                                  │
│  Pass 1: Unclipped Outer Drop Shadow (soft Gaussian blur on black silhouette)    │
│    │                                                                             │
│    ▼                                                                             │
│  Pass 2: Clipped Continuous Superellipse Content (Gabriel Lamé n=4.5)           │
│    ├── Background (Linear/Radial Multi-Stop via colord, Solid, Glass, Masked Img)│
│    ├── Specular Top Sheen Arc (Quadratic white falloff reflection)               │
│    └── Vector Glyph / Dropped Image (Lucide Path2D, scale 20-90%, XY offsets)    │
│    │                                                                             │
│    ▼                                                                             │
│  Pass 3: Specular Inset Border Stroke (Hairline glass bezel overlay)             │
└──────────────────────────────────────────────────────────────────────────────────┘
```

### Key Architectural Deliverables:

1. **3-Pass Retina 1024×1024 Backing Store Pipeline (`D-01`, `STUD-01`):** Fixed 1024×1024 internal pixel backing store paired with Gabriel Lamé continuous superellipse math ($\|x/a\|^{4.5} + \|y/b\|^{4.5} = 1$). Compositing executes in three distinct passes—Pass 1 (unclipped drop shadow) $\to$ Pass 2 (clipped squircle background, sheen, and glyph) $\to$ Pass 3 (specular inset border)—completely eliminating drop shadow cropping artifacts (Pitfall 3).
2. **Smart Squircle Masking (`D-02`, `STUD-01`, `STUD-03`):** Dropped image assets (PNG, JPG, SVG) automatically conform to Apple continuous superellipse curvature with interactive scale (20%–150%), XY offset positioning, background fill layering, and border framing.
3. **Full Gradient Studio Engine (`D-03`, `STUD-02`):** Multi-stop interactive gradient track (click-to-add, drag-to-position, click-to-delete stops), tactile draggable rotary angle dial (0°–360°) with synchronized range slider, linear vs radial toggle, alpha channel slider, and curated Apple Sequoia / Pro Display XDR preset swatches powered by `colord`.
4. **1,500+ Lucide Offline Vector Glyph Modal (`D-04`, `STUD-03`):** Searchable modal browser querying bundled `lucide-icons.json` (427KB, ~1,500 vector icons) with instant category filtering, vector scaling (20%–90%), stroke width adjustment (1–8px), XY offset translation, and specular top sheen toggle.
5. **Static Multi-Size Icon Previews (128px & 64px) (`D-05`, `STUD-01`):** Clean, lightweight, static preview tiles in the companion inspector showing the icon at native macOS scales without heavy physics or animation overhead.
6. **Complete Asset Export Trio (`D-06`, `STUD-04`):** 1-Click macOS clipboard sync (`NSFilenamesPboardType` + PNG image buffer for `⌘V` into Finder, Figma, and Xcode), standalone multi-DPI binary `.icns` generation (16px to 1024px with `@2x` Retina tiers), and full multi-resolution PNG bundles.

---

## 2. Requirements & Traceability Matrix

| Requirement | Description | Implementation Target | Verification Method |
|---|---|---|---|
| **`STUD-01`** | High-resolution 1024×1024 Retina canvas 2D rendering pipeline generating authentic Apple continuous superellipse squircle curvature ($\|x/a\|^{4.5} + \|y/b\|^{4.5} = 1$). | `src/renderer/src/components/Studio/SquircleCanvas.ts`<br>`src/renderer/src/utils/squircleMath.ts` | 1024×1024 canvas pixel ratio verification, 128-step perimeter curvature mathematical assertions, and 3-pass draw audit. |
| **`STUD-02`** | Interactive multi-stop linear/radial gradient editor with draggable angle dial, color stops, alpha opacity slider, and curated macOS preset palettes via `colord`. | `src/renderer/src/components/Studio/GradientEditor.ts`<br>`src/renderer/src/components/Studio/AngleDial.ts`<br>`src/renderer/src/stores/canvasStore.ts` | Unit tests for `colord` color conversions, multi-stop track hit-testing, angle dial trigonometric calculation, and store updates. |
| **`STUD-03`** | Local vector icon library picker (1,500+ Lucide icons), custom SVG/PNG dropzone, glyph scaling/offset controls, and specular sheen / drop shadow adjustment. | `src/renderer/src/components/Studio/LucidePickerModal.ts`<br>`src/renderer/src/components/Studio/CanvasToolbar.ts` | Fuzzy search performance across `lucide-icons.json`, drag-and-drop masking verification, and glyph transform tests. |
| **`STUD-04`** | Multi-resolution export pipeline generating `.icns` packages, multi-DPI PNG bundles, and native macOS clipboard pasteboard synchronization (`NSFilenamesPboardType`). | `src/renderer/src/services/exportService.ts`<br>`src/preload/index.ts`<br>`src/main/ipc/system-handlers.ts` | Binary `.icns` structure inspection (OSType headers `ic04`–`ic10`), multi-resolution PNG downsampling test, and clipboard sync verification. |
| **`D-01`** | 3-Pass Retina 1024×1024 Canvas Pipeline: Pass 1 (Unclipped shadow) $\to$ Pass 2 (Clipped gradient/sheen/glyph) $\to$ Pass 3 (Specular border). | `src/renderer/src/components/Studio/SquircleCanvas.ts` | Visual & DOM inspection confirming unclipped soft drop shadow without rectangular edge cutoff. |
| **`D-02`** | Smart Squircle Masking for dropped images with scale, offset, and background fill controls. | `src/renderer/src/components/Studio/SquircleCanvas.ts`<br>`src/renderer/src/stores/canvasStore.ts` | Image drop event handling via `FileReader` + `Path2D` clipping transform test. |
| **`D-03`** | Full Gradient Studio Engine with multi-stop gradient track, angle dial, alpha slider, and `colord` palette presets. | `src/renderer/src/components/Studio/GradientEditor.ts`<br>`src/renderer/src/components/Studio/AngleDial.ts` | Pointer event dragging test on stop pins + linear/radial canvas rendering verification. |
| **`D-04`** | 1,500+ Lucide Offline Vector Glyph Modal with local JSON search, categories, and scale/offset controls. | `src/renderer/src/components/Studio/LucidePickerModal.ts` | Offline icon loading from `/lucide-icons.json` + `Path2D` stroke validation. |
| **`D-05`** | Static Multi-Size Icon Previews (128px & 64px) in the inspector panel. | `src/renderer/src/components/Inspector/IconSizePreview.ts`<br>`src/renderer/src/components/Inspector/RightInspector.ts` | Synchronous canvas downsampling test at 128px and 64px. |
| **`D-06`** | Complete Asset Export Trio: macOS clipboard sync, multi-DPI `.icns` binary packaging, and PNG bundle. | `src/renderer/src/services/exportService.ts` | Verification of clipboard image write, ICNS download, and ZIP/multi-PNG generation. |

---

## 3. High-DPI Canvas Architecture & Superellipse Mathematics

### 3.1 Gabriel Lamé Continuous Superellipse Formula

macOS application icons since macOS Big Sur (macOS 11 through macOS 15 Sequoia) do not use standard CSS rounded rectangles (`border-radius`). Standard rounded rectangles have a sudden curvature discontinuity ($G^0$ / $G^1$ continuity) where straight edges meet circular corners, producing visual "pinches".

Apple HIG icons utilize the **Gabriel Lamé continuous superellipse** with an exponent of $n = 4.5$:

$$\left| \frac{x - c_x}{a} \right|^n + \left| \frac{y - c_y}{b} \right|^n = 1 \quad \text{where } n = 4.5, \; a = b = r$$

In parametric trigonometric form, evaluated over $t \in [0, 2\pi]$ across 128 discrete steps:

$$x(t) = c_x + r \cdot \operatorname{sgn}(\cos t) \cdot |\cos t|^{2/n}$$

$$y(t) = c_y + r \cdot \operatorname{sgn}(\sin t) \cdot |\sin t|^{2/n}$$

```typescript
// squircleMath.ts
export function calculateSuperellipsePoints(
  cx: number,
  cy: number,
  r: number,
  n: number = 4.5,
  steps: number = 128
): Point2D[] {
  const points: Point2D[] = [];
  const exponent = 2 / n;

  for (let i = 0; i <= steps; i++) {
    const theta = (i * 2 * Math.PI) / steps;
    const cosT = Math.cos(theta);
    const sinT = Math.sin(theta);

    const x = cx + r * Math.sign(cosT) * Math.pow(Math.abs(cosT), exponent);
    const y = cy + r * Math.sign(sinT) * Math.pow(Math.abs(sinT), exponent);

    points.push({ x, y });
  }

  return points;
}
```

### 3.2 3-Pass Compositing Pipeline (Eliminating Shadow Clipping)

#### The Problem (Pitfall 3):
If `ctx.clip()` is applied directly to the superellipse before drawing drop shadows, the shadow is completely clipped away because the shadow falls *outside* the path boundaries. Conversely, drawing shadows on unclipped context without isolating content causes background gradients to bleed over the outer shadow.

#### The 3-Pass Solution (`D-01`):

```
1024×1024 Fixed Canvas Backing Store (cx=512, cy=512, r=460, gutter=52px)
═══════════════════════════════════════════════════════════════════════════════════════════
Pass 1: UNCLIPPED DROP SHADOW
  ctx.save();
  ctx.shadowColor = state.shadowColor || 'rgba(0, 0, 0, 0.45)';
  ctx.shadowBlur = state.shadowBlur * 2;
  ctx.shadowOffsetY = state.shadowOffsetY * 2;
  ctx.fillStyle = '#000000';
  ctx.beginPath();
  drawSuperellipse(ctx, 512, 512, 460, 4.5);
  ctx.fill();
  ctx.restore();

Pass 2: CLIPPED SQUIRCLE CONTENT
  ctx.save();
  const clipPath = new Path2D();
  drawSuperellipse(clipPath, 512, 512, 460, 4.5);
  ctx.clip(clipPath);
  
  [2a. Background Fill] -> Linear / Radial Multi-Stop Gradient, Solid, Glass, or Dropped Image
  [2b. Specular Sheen]  -> Linear Gradient (cx, cy - r) to (cx, cy + r*0.3) with quadratic falloff
  [2c. Vector / Image]  -> Lucide Path2D stroke or dropped bitmap centered at (cx+offsetX, cy+offsetY)
  
  ctx.restore(); // Exit clipped context

Pass 3: SPECULAR INSET BEZEL / BORDER
  if (state.borderWidth > 0) {
    ctx.save();
    ctx.strokeStyle = state.borderColor || 'rgba(255, 255, 255, 0.25)';
    ctx.lineWidth = state.borderWidth * 2;
    ctx.beginPath();
    drawSuperellipse(ctx, 512, 512, 460, 4.5);
    ctx.stroke();
    ctx.restore();
  }
```

---

## 4. Smart Squircle Masking for Dropped Images

### 4.1 Ingestion Flow (`D-02`)

When a user drags and drops an image (`.png`, `.jpg`, `.jpeg`, `.svg`, `.webp`, `.icns`) onto the canvas studio:
1. `dragover` / `drop` event handlers intercept the file and suppress default Chromium navigation.
2. In Electron 39+, native file paths are resolved via `window.electronAPI.getPathForFile(file)`.
3. In-memory image loading uses `FileReader.readAsDataURL(file)`.
4. The loaded `HTMLImageElement` is stored in the canvas runtime state (`customImageElement`, `customImageUrl`).
5. Canvas state switches `bgType` or layer mode to render the image inside Pass 2.

### 4.2 Layer Transformations

```typescript
// SquircleCanvas.ts Pass 2 image rendering
if (state.customImageElement && state.customImageElement.complete) {
  const img = state.customImageElement;
  const imgScale = state.imageScale ?? 1.0; // 0.2 to 2.0
  const offsetX = (state.imageOffsetX ?? 0) * 2; // Scaled to 1024 backing store
  const offsetY = (state.imageOffsetY ?? 0) * 2;

  // Compute aspect-fit dimensions
  const maxDim = r * 2 * imgScale;
  const aspect = img.naturalWidth / img.naturalHeight;
  let drawW = maxDim;
  let drawH = maxDim;

  if (aspect > 1) {
    drawH = maxDim / aspect;
  } else {
    drawW = maxDim * aspect;
  }

  const drawX = cx + offsetX - drawW / 2;
  const drawY = cy + offsetY - drawH / 2;

  ctx.save();
  // Optional background fill underneath transparent PNG
  if (state.imageBgFill && state.imageBgFill !== 'transparent') {
    ctx.fillStyle = state.imageBgFill;
    ctx.fillRect(0, 0, w, h);
  }
  ctx.drawImage(img, drawX, drawY, drawW, drawH);
  ctx.restore();
}
```

---

## 5. Full Gradient Studio Engine (`colord` Integration)

### 5.1 Why `colord`?

The `colord` library (`^2.9.3`) is chosen for:
- **Ultra-light footprint:** ~1.7KB minified + gzipped, zero dependencies.
- **Strict TypeScript types:** Native support for HEXA, RGBA, HSLA, OKLCH.
- **Precision Color Conversion:** Safely handles opacity/alpha channels (`colord(hex).alpha(0.8).toRgbString()`), hex normalization, and WCAG contrast checks.
- **High-speed interpolation:** Fast enough to execute smoothly on 60fps slider drags without GC churn.

### 5.2 Gradient Track Architecture (`GradientEditor.ts`)

```
┌──────────────────────────────────────────────────────────────────────────────────┐
│  Interactive Gradient Track (h-8 w-full rounded-lg relative select-none)         │
│                                                                                  │
│  [  Stop 0 (0.0)  ] ──► ──► ──► [ Stop 1 (0.52) ] ──► ──► ──► [ Stop 2 (1.0) ]  │
│         ▲                                ▲                               ▲       │
│      [Pin 0]                          [Pin 1]                         [Pin 2]    │
│  (Active Highlight)             (Draggable Stop)                (Draggable Stop) │
└──────────────────────────────────────────────────────────────────────────────────┘
```

#### Gradient Track Interaction Model:
1. **Adding a Color Stop:** Clicking anywhere on the gradient track (outside existing pins) creates a new stop at offset $x / \text{trackWidth}$ with the interpolated color at that position.
2. **Dragging a Stop Pin:** Pointer events (`pointerdown`, `pointermove`, `pointerup`) with `setPointerCapture` allow fluid horizontal dragging of pins between `0.0` and `1.0`.
3. **Selecting a Stop Pin:** Clicking a pin sets it as `activeStopIndex`. The color picker, hex input, and alpha slider synchronize to this stop.
4. **Deleting a Stop Pin:** If total stops $> 2$, the user can press the delete button or drag the pin vertically off the track to remove it.

### 5.3 Tactile Draggable Rotary Angle Dial (`AngleDial.ts`)

For gradient angle manipulation (0°–360°), a tactile rotary dial widget provides intuitive spatial control alongside a numeric degree badge:

```typescript
// Angle calculation on pointer drag around center (cx, cy)
export function calculateAngleFromPointer(
  pointerX: number,
  pointerY: number,
  dialRect: DOMRect
): number {
  const cx = dialRect.left + dialRect.width / 2;
  const cy = dialRect.top + dialRect.height / 2;
  const dx = pointerX - cx;
  const dy = pointerY - cy;

  let deg = (Math.atan2(dy, dx) * 180) / Math.PI + 90;
  if (deg < 0) deg += 360;
  return Math.round(deg % 360);
}
```

### 5.4 Curated Apple macOS & Sequoia Monochrome Presets

| Preset Name | Type | Angle | Stops Configuration |
|---|---|---|---|
| **Deep Obsidian** | Linear | 180° | `[{ offset: 0, color: '#18181b' }, { offset: 1, color: '#09090b' }]` |
| **Space Gray** | Linear | 135° | `[{ offset: 0, color: '#374151' }, { offset: 1, color: '#111827' }]` |
| **Pure Titanium** | Linear | 135° | `[{ offset: 0, color: '#e5e7eb' }, { offset: 1, color: '#4b5563' }]` |
| **Silver Foil** | Linear | 135° | `[{ offset: 0, color: '#f3f4f6' }, { offset: 1, color: '#9ca3af' }]` |
| **Midnight Blue** | Linear | 145° | `[{ offset: 0, color: '#1e1b4b' }, { offset: 1, color: '#0f172a' }]` |
| **Forest Jade** | Linear | 135° | `[{ offset: 0, color: '#14532d' }, { offset: 1, color: '#064e3b' }]` |
| **Sunset Flame** | Linear | 135° | `[{ offset: 0, color: '#ea580c' }, { offset: 1, color: '#c2410c' }]` |
| **Cyber Neon** | Linear | 135° | `[{ offset: 0, color: '#8b5cf6' }, { offset: 1, color: '#06b6d4' }]` |
| **Frosted Glass** | Glass | 135° | `[{ offset: 0, color: 'rgba(255,255,255,0.25)' }, { offset: 1, color: 'rgba(255,255,255,0.05)' }]` |

---

## 6. 1,500+ Lucide Offline Vector Glyph Modal

### 6.1 Data Structure & Offline Ingestion (`LucidePickerModal.ts`)

The bundled file `src/renderer/public/lucide-icons.json` (427KB) contains ~1,500 icon definitions structured with name, category, search tags, and SVG path commands:

```json
{
  "shield-check": {
    "name": "shield-check",
    "category": "security",
    "tags": ["security", "protection", "shield", "check", "verified", "safe"],
    "path": "M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67 0C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.8 17 5 19 5a1 1 0 0 1 1 1z m-11 0l3 3 5-5"
  }
}
```

### 6.2 Rendering Vector Glyphs via `Path2D`

Lucide icons are authored within a standard `24×24` viewBox. To render them on the 1024×1024 Retina canvas:
1. Parse SVG path string once into a cached `Path2D` instance (`new Path2D(svgPath)`).
2. Calculate target pixel dimension: $D = (2r) \cdot \text{iconSizeRatio}$ (e.g. $920 \times 0.48 = 441.6\text{px}$).
3. Scale factor: $S = D / 24$.
4. Translate context to $(cx + \text{offsetX}, cy + \text{offsetY})$ and apply center offset $(-12, -12)$.
5. Apply stroke/fill: `ctx.strokeStyle = state.iconColor`, `ctx.lineWidth = state.iconStrokeWidth`, `ctx.lineCap = 'round'`, `ctx.lineJoin = 'round'`, then `ctx.stroke(path2d)`.

---

## 7. Static Multi-Size Icon Previews (128px & 64px)

### 7.1 Static Inspection Tiles (`IconSizePreview.ts`)

In macOS, application icons appear across distinct system scale tiers:
- **128px:** Launchpad grid, Finder Icon View, QuickLook preview.
- **64px:** Dock shelf, Finder List/Column View, Spotlight Search results.

Instead of complex animated simulators that consume CPU/GPU cycles during active canvas editing, Phase 16 introduces **Static Multi-Size Icon Preview Tiles** (`D-05`).

```
┌─────────────────────────────────────────────────────────────────────────────┐
│  NATIVE SIZE PREVIEWS (Static macOS Scale Inspection)                       │
│                                                                             │
│  ┌────────────────────────┐      ┌────────────┐                             │
│  │                        │      │            │                             │
│  │     128×128 Preview    │      │ 64×64 Prev │                             │
│  │   (Launchpad / Finder) │      │   (Dock)   │                             │
│  │                        │      │            │                             │
│  └────────────────────────┘      └────────────┘                             │
│         128px Tile                    64px Tile                             │
└─────────────────────────────────────────────────────────────────────────────┘
```

#### Implementation:
- Two companion HTML `<canvas>` elements (`width="128" height="128"` and `width="64" height="64"`).
- Synchronously redrawn whenever `$canvasState` updates by downsampling from the master canvas:
  ```typescript
  ctx128.clearRect(0, 0, 128, 128);
  ctx128.imageSmoothingEnabled = true;
  ctx128.imageSmoothingQuality = 'high';
  ctx128.drawImage(masterCanvas, 0, 0, 128, 128);
  ```

---

## 8. Complete Asset Export Trio Architecture

### 8.1 Standalone Multi-DPI Binary `.icns` Generator (`D-06`)

An Apple `.icns` file consists of an 8-byte file header followed by tagged resolution chunks embedding PNG binary data.

#### Apple ICNS OSType Chunk Specification:

| OSType | Resolution | Pixel Size | Retina Equivalent |
|---|---|---|---|
| `ic04` | 16×16 | 16×16 | Standard 1x |
| `ic11` | 16×16@2x | 32×32 | Retina 2x |
| `ic05` | 32×32 | 32×32 | Standard 1x |
| `ic12` | 32×32@2x | 64×64 | Retina 2x |
| `ic07` | 128×128 | 128×128 | Standard 1x |
| `ic13` | 128×128@2x | 256×256 | Retina 2x |
| `ic08` | 256×256 | 256×256 | Standard 1x |
| `ic14` | 256×256@2x | 512×512 | Retina 2x |
| `ic09` | 512×512 | 512×512 | Standard 1x |
| `ic10` | 512×512@2x / 1024×1024 | 1024×1024 | Retina 2x Master |

#### Pure TypeScript Binary ICNS Packaging Algorithm:

```typescript
// exportService.ts
export async function createIcnsBinary(masterCanvas: HTMLCanvasElement): Promise<Blob> {
  const iconTiers: Array<{ osType: string; size: number }> = [
    { osType: 'ic04', size: 16 },
    { osType: 'ic11', size: 32 },
    { osType: 'ic05', size: 32 },
    { osType: 'ic12', size: 64 },
    { osType: 'ic07', size: 128 },
    { osType: 'ic13', size: 256 },
    { osType: 'ic08', size: 256 },
    { osType: 'ic14', size: 512 },
    { osType: 'ic09', size: 512 },
    { osType: 'ic10', size: 1024 },
  ];

  const chunks: Array<{ osType: string; data: Uint8Array }> = [];
  let totalDataLength = 8; // 4 bytes 'icns' + 4 bytes total file length

  for (const tier of iconTiers) {
    const pngBuffer = await canvasToPngBuffer(masterCanvas, tier.size);
    chunks.push({ osType: tier.osType, data: pngBuffer });
    totalDataLength += 8 + pngBuffer.length; // 4 bytes OSType + 4 bytes chunk length + data
  }

  const outBuffer = new Uint8Array(totalDataLength);
  const view = new DataView(outBuffer.buffer);

  // 1. Write Header: 'icns' + totalLength (UInt32BE)
  outBuffer.set([0x69, 0x63, 0x6e, 0x73], 0); // 'icns'
  view.setUint32(4, totalDataLength, false);

  // 2. Write Chunks
  let offset = 8;
  for (const chunk of chunks) {
    // Write 4-char OSType
    for (let i = 0; i < 4; i++) {
      outBuffer[offset + i] = chunk.osType.charCodeAt(i);
    }
    const chunkTotalLength = 8 + chunk.data.length;
    view.setUint32(offset + 4, chunkTotalLength, false);
    outBuffer.set(chunk.data, offset + 8);
    offset += chunkTotalLength;
  }

  return new Blob([outBuffer], { type: 'image/x-icns' });
}
```

### 8.2 macOS Clipboard Synchronization (`NSFilenamesPboardType`)

1. **Copy Image Buffer (PNG):** Uses Electron `window.electronAPI.writeImageToClipboard(dataUrl)` to write an `NSImage` directly into the system pasteboard. Allows instant `⌘V` into Figma, Keynote, Notes, Photoshop, and Slack.
2. **Copy File / Asset (`NSFilenamesPboardType`):** Writes an Apple property list containing file path strings directly into `NSFilenamesPboardType`. Allows selecting an app in Finder and pressing `⌘I` $\to$ `⌘V` on the icon well to change the icon natively.

---

## 9. Performance Engineering & Memory Safety

### 9.1 RequestAnimationFrame Render Coalescing

Rapid slider adjustments (gradient angle, scale, sheen) can trigger dozens of store update events per frame. To maintain steady 60fps/120fps:
- Use `requestAnimationFrame` coalescing in `SquircleCanvas`. Store update triggers mark a dirty flag; rendering executes once per animation frame.
- Avoid calling synchronous `canvas.toDataURL()` on slider inputs (Pitfall 7).

### 9.2 Memory Leak Prevention (Nanostores Lifecycle)

In accordance with `BaseComponent` lifecycle conventions:
- All subscriptions to `$canvasState` and UI stores are stored in `private unsubs: Array<() => void> = []`.
- `destroy()` method explicitly unsubscribes from all stores, cancels pending `rafId` frames, and clears canvas contexts.

---

## 10. Concrete Implementation & File Modification Plan

| File | Changes / New Components |
|---|---|
| `src/renderer/src/utils/squircleMath.ts` | Superellipse math algorithms ($n=4.5$), 3-pass path generators, and angle calculation helpers. |
| `src/renderer/src/types/canvas.ts` | Add `GradientStop`, `imageScale`, `imageOffsetX`, `imageOffsetY`, `imageBgFill`, `customImageElement`, `iconOffsetX`, `iconOffsetY` to `CanvasState`. |
| `src/renderer/src/stores/canvasStore.ts` | Enhanced state actions: `addGradientStop`, `removeGradientStop`, `updateGradientStop`, `setCustomImage`, `updateImageTransform`, `resetCanvasState`. |
| `src/renderer/src/components/Studio/SquircleCanvas.ts` | Full 3-Pass 1024×1024 Retina backing store renderer with smart squircle masking for dropped images. |
| `src/renderer/src/components/Studio/GradientEditor.ts` | **NEW:** Interactive multi-stop gradient track with draggable stop pins, color/alpha controls, and `colord` integration. |
| `src/renderer/src/components/Studio/AngleDial.ts` | **NEW:** Draggable rotary angle dial widget (0°–360°) with degree readout. |
| `src/renderer/src/components/Studio/CanvasToolbar.ts` | Complete studio toolbar refactored to include GradientEditor, AngleDial, presets bar, image controls, and Lucide modal trigger. |
| `src/renderer/src/components/Studio/LucidePickerModal.ts` | Upgraded 1,500+ Lucide vector browser with search filtering, category pills, and scale/offset controls. |
| `src/renderer/src/components/Inspector/IconSizePreview.ts` | **NEW:** Static multi-size icon preview tiles (128px and 64px) for native macOS scale inspection. |
| `src/renderer/src/services/exportService.ts` | Add pure binary `.icns` generator (`createIcnsBinary`), multi-resolution PNG bundler, and clipboard sync methods. |
| `src/renderer/src/components/Studio/StudioWorkspace.ts` | Integration of 3-pass canvas, upgraded toolbar, and static size preview. |

---

## 11. Verification & Vitest Strategy

### 11.1 Vitest Unit Tests (`tests/squircleMath.test.ts`, `tests/canvasStore.test.ts`, `tests/exportService.test.ts`)
1. **Superellipse Points Test:** Assert that `calculateSuperellipsePoints` produces exactly 129 coordinates for 128 steps and coordinates satisfy $|x/r|^{4.5} + |y/r|^{4.5} \approx 1$.
2. **Gradient Store Reducers:** Test adding, removing, updating, and reordering multi-stop gradient pins.
3. **Colord Color Conversions:** Verify hex, alpha, and rgb parsing with valid opacity ranges.
4. **ICNS Binary Header Validation:** Verify generated `.icns` blob begins with ASCII `icns` (bytes `[0x69, 0x63, 0x6e, 0x73]`) and contains valid OSType chunk headers (`ic04`–`ic10`).

---

## 12. Pitfalls & Anti-Patterns Checklist

- [x] **No Canvas Blurriness:** Canvas backing store is locked to 1024×1024; CSS scaling displays at 256px–320px for Retina sharpness (Pitfall 3).
- [x] **No Cropped Drop Shadows:** Drop shadows rendered on unclipped context in Pass 1 with a 52px outer gutter (Pitfall 3).
- [x] **No Base64 Floods during Slider Drag:** Slider inputs update parametric canvas state only; Base64 conversion happens strictly on export/inject commit (Pitfall 7).
- [x] **Safe Drag & Drop Ingestion:** Global `dragover`/`drop` prevention avoids Electron window navigation (Pitfall 4).
- [x] **Lifecycle Cleanups:** All components implement `destroy()` and cleanly unsubscribe from Nanostores (Pitfall 5).

---

*Phase 16 Research completed & grounded.*  
*Ready for UI Specification generation (`16-UI-SPEC.md`).*
