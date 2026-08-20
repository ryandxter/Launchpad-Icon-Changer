# Phase 16: High-DPI Squircle Canvas Studio, Gradient Editor & Asset Export - Context

**Gathered:** 2026-08-20
**Status:** Ready for planning

<domain>
## Phase Boundary

Build the interactive 1024×1024 Retina squircle editor with authentic Gabriel Lamé superellipse math ($n=4.5$), multi-stop linear/radial gradient controls, local vector glyph library, drop shadow/sheen tuning, clean static multi-size preview, and multi-DPI export pipeline.

</domain>

<decisions>
## Implementation Decisions

### Canvas Architecture & Math
- **D-01:** 3-Pass Retina 1024×1024 Canvas Pipeline: Render on a fixed 1024×1024 backing store with Gabriel Lamé continuous superellipse formula ($\|x/a\|^{4.5} + \|y/b\|^{4.5} = 1$). Compositing executes in 3 distinct passes: Pass 1 (Unclipped outer drop shadow) $\rightarrow$ Pass 2 (Clipped squircle background gradient, gloss sheen arc, vector/image glyph) $\rightarrow$ Pass 3 (Specular inset border stroke). Eliminates shadow clipping artifacts. — **Reversibility:** costly — Core canvas rendering pipeline.
- **D-02:** Smart Squircle Masking: Dropped PNG/JPG/SVG images automatically clip to the authentic superellipse curvature with interactive scale, background fill, and border controls. — **Reversibility:** reversible

### Gradient & Material Studio
- **D-03:** Full Gradient Studio Engine: Multi-stop gradient bar (add/remove color stops), draggable angle dial (0°–360°), linear vs radial toggle, alpha opacity slider, and curated Apple macOS monochrome preset swatches via `colord`. — **Reversibility:** reversible
- **D-04:** 1,500+ Lucide Offline Vector Glyph Modal: Local search picker modal over bundled `lucide-icons.json` with vector scaling slider, XY offset positioning, shadow opacity, and specular top sheen toggle. — **Reversibility:** reversible

### Preview & Export Pipeline
- **D-05:** Static Multi-Size Icon Preview (128px & 64px): Clean, lightweight static preview tiles in the inspector showing the icon at native macOS scale without heavy animation overhead. — **Reversibility:** reversible
- **D-06:** Complete Asset Export Trio: 1-Click macOS Clipboard Sync (`NSFilenamesPboardType` directly into pasteboard for `⌘V` into Finder/Figma), standalone multi-DPI `.icns` generation, and PNG bundle package (16px to 1024px). — **Reversibility:** reversible

### Claude's Discretion
- Exact coordinate math for smooth squircle bezier approximation or Path2D polynomial arc segments.
- Debounce threshold on gradient slider inputs for 60fps canvas redraw coalescing.

</decisions>

<canonical_refs>
## Canonical References

**Downstream agents MUST read these before planning or implementing.**

### Canvas & Mathematics Specifications
- `.planning/research/PITFALLS.md` §3 — Retina Canvas Blurriness & Drop Shadow Cropping Artifacts
- `.planning/research/STACK.md` §2 — Color & Gradient Studio Engine (`colord`) & Offline Vector Glyphs
- `.planning/research/FEATURES.md` §Table Stakes (Superellipse Canvas & Export Pipeline)
- `.planning/REQUIREMENTS.md` §Squircle Canvas Studio & Customizer — Requirements `STUD-01`, `STUD-02`, `STUD-03`, `STUD-04`

</canonical_refs>

<code_context>
## Existing Code Insights

### Reusable Assets
- `src/renderer/src/utils/squircleMath.ts`: Superellipse math algorithms and path generators.
- `src/renderer/src/components/Studio/SquircleCanvas.ts`: Canvas element to refactor with 3-pass compositing.
- `src/renderer/src/components/Studio/CanvasToolbar.ts`: Control sliders and tool panels.
- `src/renderer/src/components/Studio/LucidePickerModal.ts`: Local Lucide icon picker modal.
- `src/renderer/src/services/exportService.ts`: ICNS and PNG conversion utilities.
- `src/renderer/src/stores/canvasStore.ts`: Canvas reactive state store.

### Integration Points
- `src/preload/index.ts`: Native clipboard sync (`writeClipboardImage` / `NSFilenamesPboardType`).

</code_context>

<specifics>
## Specific Ideas

- Follow Apple Sequoia squircle aesthetic ($n=4.5$): smooth continuous curvature, rich tactile specular sheen, crisp drop shadow, and clean multi-resolution export.

</specifics>

<deferred>
## Deferred Ideas

- None — discussion stayed within phase scope.

</deferred>

---

*Phase: 16-High-DPI Squircle Canvas Studio, Gradient Editor & Asset Export*
*Context gathered: 2026-08-20*
