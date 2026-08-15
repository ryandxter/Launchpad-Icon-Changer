# Phase 4 Technical Research: High-DPI Squircle Canvas Studio & Live Dock Simulator

**Phase:** 04-high-dpi-squircle-canvas-studio-live-dock-simulator  
**Requirements Covered:** `CANV-01`, `CANV-02`, `CANV-03`, `CANV-04`, `CANV-05`, `DOCK-01`, `DOCK-02`, `DOCK-03`

---

## 1. Superellipse Mathematical Algorithm ($n=4.5$)

To produce the continuous curvature Apple squircle:

```typescript
export function createSuperellipsePath(
  ctx: CanvasRenderingContext2D | Path2D,
  cx: number,
  cy: number,
  r: number,
  n: number = 4.5,
  steps: number = 128
): void {
  const isPath = ctx instanceof Path2D;
  const a = r;
  const b = r;
  const exponent = 2 / n;

  for (let i = 0; i <= steps; i++) {
    const theta = (i * 2 * Math.PI) / steps;
    const cosT = Math.cos(theta);
    const sinT = Math.sin(theta);

    const x = cx + a * Math.sign(cosT) * Math.pow(Math.abs(cosT), exponent);
    const y = cy + b * Math.sign(sinT) * Math.pow(Math.abs(sinT), exponent);

    if (i === 0) {
      if (isPath) ctx.moveTo(x, y);
      else (ctx as CanvasRenderingContext2D).moveTo(x, y);
    } else {
      if (isPath) ctx.lineTo(x, y);
      else (ctx as CanvasRenderingContext2D).lineTo(x, y);
    }
  }
  if (isPath) ctx.closePath();
  else (ctx as CanvasRenderingContext2D).closePath();
}
```

---

## 2. Canvas Layering Pipeline (1024×1024)

1. **Clip Region:** Clip canvas context to the calculated superellipse path.
2. **Background Layer:**
   - Solid: Fill with `state.solidColor`.
   - Linear Gradient: Angle converted to radians (`(angle * Math.PI) / 180`).
   - Radial Gradient: Centered at `(512, 512)` radiating to `724px`.
   - Glass: Base dark/light tint with 25% opacity + ambient blur layer.
3. **Specular Sheen (Top Highlight):**
   - Half-oval linear gradient fading from `rgba(255,255,255, state.sheenIntensity * 0.35)` to transparent.
4. **Vector Icon Glyph:**
   - Scale `Path2D` from 24×24 viewBox to target dimension (`1024 * iconSizeRatio`).
   - Center at `(512, 512)`.
   - Render stroke (`ctx.stroke(path)`) and/or fill.
5. **Inner Border:**
   - Unclipped stroke along the superellipse perimeter with `state.borderWidth` and `state.borderColor`.

---

## 3. macOS Sequoia Dock Magnification Physics

```typescript
export function computeDockItemScale(
  itemCenterX: number,
  cursorX: number,
  maxBoost = 0.5,
  sigma = 55
): number {
  const dist = itemCenterX - cursorX;
  const gaussian = Math.exp(-(dist * dist) / (2 * sigma * sigma));
  return 1 + maxBoost * gaussian;
}
```

---

## 4. Export Service

- **Lossless PNG:** `canvas.toDataURL('image/png')` triggered via `<a download="icon-1024.png" href="...">`.
- **Multi-size PNG Array:** Export at 16, 32, 64, 128, 256, 512, 1024 for direct injection or download.
