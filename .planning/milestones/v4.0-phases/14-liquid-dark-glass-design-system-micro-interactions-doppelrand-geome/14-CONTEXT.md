# Phase 14: Liquid Dark Glass Design System, Micro-Interactions & Doppelrand Geometry - Context

**Gathered:** 2026-08-20
**Status:** Ready for planning

<domain>
## Phase Boundary

Implement the refined Liquid Dark Glass design token system in Tailwind CSS v4, Doppelrand double-bezel card borders, ambient radial mesh lighting, Lenis smooth kinetic physics, and the centralized toast notification system.

</domain>

<decisions>
## Implementation Decisions

### Color Palette & Design Tokens
- **D-01:** Pure Monochrome Minimal Palette (Apple Pro Display XDR style): Deep obsidian/true black background (`#09090b` / `#000000`), neutral silver/zinc accents (`#e4e4e7`, `#a1a1aa`), pure white highlights, and subtle monochrome gradients. Light mode provides high-contrast clean silver-gray styling. — **Reversibility:** costly — Sets core design tokens across all components.
- **D-02:** Doppelrand Double-Bezel Geometry: 1px outer hairline border (`rgba(255, 255, 255, 0.1)`) + 1px inner specular highlight (`inset 0 1px 1px 0 rgba(255, 255, 255, 0.15)`) for tactile Apple/Linear glassmorphism on cards and containers. — **Reversibility:** reversible

### Performance & GPU Optimization
- **D-03:** GPU-Safe Hybrid Blur Architecture: Restrict heavy CSS `backdrop-filter: blur(...)` strictly to top-level fixed chrome (header, sidebar); style repeating cards and explorer items using semi-transparent solid tokens (`rgba(24, 24, 27, 0.75)`) and `contain: paint` to guarantee sustained 60fps/120fps on 4K/5K Retina displays. — **Reversibility:** costly — Governs CSS component hierarchy.
- **D-04:** Pulsing Ambient Mesh Lighting: Subtle radial gradient mesh background with GPU hardware-accelerated opacity pulse (`@keyframes pulse-glow`) and zero initial window flash. — **Reversibility:** reversible

### Motion & Micro-Interactions
- **D-05:** Ultra-Smooth Kinetic Physics: Integrate Lenis smooth scrolling, magnetic hover physics on action buttons, and Apple spring transition timing (`cubic-bezier(0.16, 1, 0.3, 1)`). — **Reversibility:** reversible
- **D-06:** Top-Right Floating Island Toast System: Centralized glass toast portal positioned in the top-right corner with auto-dismiss timers, progress bars, and contextual action buttons (Rollback, Reveal in Finder). — **Reversibility:** reversible

### Claude's Discretion
- Exact opacity levels for subtle monochrome glass cards (`rgba(255, 255, 255, 0.04)` to `rgba(255, 255, 255, 0.08)`).
- Micro-interaction spring stiffness and damping constants.

</decisions>

<canonical_refs>
## Canonical References

**Downstream agents MUST read these before planning or implementing.**

### Design & Token Specifications
- `.planning/research/STACK.md` §6 — Visual & Design Tokens, Monochrome Palettes & Doppelrand Architecture
- `.planning/research/PITFALLS.md` §1 — Multi-Layer CSS `backdrop-filter` GPU Thrashing on Retina Displays
- `.planning/research/FEATURES.md` §Table Stakes & Differentiators — Visual Language
- `.planning/REQUIREMENTS.md` §Design Tokens & Micro-Interactions — Requirements `TOKN-01`, `TOKN-02`, `TOKN-03`

</canonical_refs>

<code_context>
## Existing Code Insights

### Reusable Assets
- `src/renderer/src/styles/tokens.css`: Core CSS custom properties to update with monochrome palette and Doppelrand classes.
- `src/renderer/src/styles/theme.css`: Theme container styles and background layers.
- `src/renderer/src/styles/animations.css`: Keyframe animations for pulse glow and card entry.
- `src/renderer/src/services/motionEngine.ts`: Lenis scroll controller.
- `src/renderer/src/utils/magnetic.ts`: Magnetic cursor attraction math.
- `src/renderer/src/components/Feedback/ToastSystem.ts`: Existing toast feedback portal to be updated with floating island design.

### Integration Points
- `src/renderer/src/main.ts`: Theme initialization, ambient backdrop mounting, motion engine boot.

</code_context>

<specifics>
## Specific Ideas

- Apple Pro Display XDR aesthetic: pure monochrome elegance, crisp glass edges, neutral typography, and zero saturated color clutter.

</specifics>

<deferred>
## Deferred Ideas

- None — discussion stayed within phase scope.

</deferred>

---

*Phase: 14-Liquid Dark Glass Design System, Micro-Interactions & Doppelrand Geometry*
*Context gathered: 2026-08-20*
