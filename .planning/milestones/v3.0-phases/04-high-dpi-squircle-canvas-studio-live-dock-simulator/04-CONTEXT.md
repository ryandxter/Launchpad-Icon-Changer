# Phase 4: High-DPI Squircle Canvas Studio & Live Dock Simulator - Context

**Gathered:** 2026-08-14  
**Status:** Ready for research & planning

<domain>
## Phase Boundary

Phase 4 delivers the core interactive icon creation and preview experience for Launchpad Icon Studio:
1. 1024×1024 Retina backing store canvas with continuous Apple superellipse curvature ($n=4.5$) (`CANV-01`).
2. Multi-mode background styling: solid colors, linear/radial gradients, glass translucency, mesh glow (`CANV-02`).
3. 1,500+ Lucide vector glyph browser with category tabs and fast search (`CANV-03`).
4. Real-time controls for icon padding, shadow softness, specular reflection sheen, and borders (`CANV-04`).
5. Multi-resolution `.icns` and lossless PNG export engine (`CANV-05`).
6. 3D macOS Sequoia glass Dock simulator with running indicators and active icon reflection (`DOCK-01`).
7. Smooth parabolic hover magnification curve with spring damping (`DOCK-02`).
8. Real-time active canvas icon mirroring and drag-to-assign preview in Dock (`DOCK-03`).

</domain>

<decisions>
## Implementation Decisions

### 1. Canvas Rendering Math & DPI Scaling
- **D-01 (Apple HIG Superellipse):** Render squircle using superellipse parametric formula with exponent $n=4.5$ sampled over 128 points, or precise 4-arc cubic bezier continuous curvature.
- **D-02 (Retina 1024 Backing Store):** Canvas internal `width = 1024`, `height = 1024`, displayed in DOM at `width: 100%`, `max-width: 512px`, `aspect-ratio: 1/1` with crisp subpixel anti-aliasing.

### 2. Vector Glyph Parsing
- **D-03 (Path2D Rasterization):** Parse SVG `<path d="...">` strings directly into native HTML5 Canvas `Path2D` objects for GPU-accelerated crisp rendering at any scale.

### 3. 3D Dock Simulator Physics
- **D-04 (Parabolic Magnification):** Dock items scale based on Gaussian distribution $s(x) = 1 + M \cdot \exp\left(-\frac{(x - x_0)^2}{2\sigma^2}\right)$, where $M = 0.5$ (max $1.5\times$), $\sigma = 55\text{px}$.
- **D-05 (Mirroring & Running State):** Active studio canvas immediately mirrors into a dedicated customizable Dock slot with dynamic glass reflection underneath.

</decisions>

<canonical_refs>
## Canonical References
- `.planning/PROJECT.md` — Canvas studio and Dock simulator specs.
- `.planning/REQUIREMENTS.md` § CANV-01..05, DOCK-01..03.
- `.planning/research/ARCHITECTURE.md` — Canvas and Dock component architecture.
</canonical_refs>
