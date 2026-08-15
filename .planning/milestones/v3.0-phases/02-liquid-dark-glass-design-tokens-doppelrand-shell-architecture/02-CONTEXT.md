# Phase 2: Liquid Dark Glass Design Tokens & Doppelrand Shell Architecture - Context

**Gathered:** 2026-08-14
**Status:** Ready for planning & UI specification

<domain>
## Phase Boundary

Phase 2 delivers the agency-grade (Awwwards-tier) Liquid Dark Glass design system and shell architecture for Launchpad Icon Studio:
1. Multi-layer ambient radial mesh gradient background with pre-rendered SVG micro-noise texture.
2. Doppelrand double-bezel concentric card and container architecture (`rounded-[2rem]` outer shell + `rounded-[1.625rem]` inner core).
3. Detached floating Island navigation bar with live backend status pill, view tabs (`Studio` / `Gallery`), and Auto Dark/Light theme toggle pill.
4. Glass toast notification system (`ToastSystem.ts` & `toastStore.ts`) providing feedback for system actions.
5. 3-Column responsive workspace layout (`AppContainer.ts`, `WorkspaceLayout.ts`).

</domain>

<decisions>
## Implementation Decisions

### 1. Ambient Lighting & Backdrop
- **D-01 (Radial Mesh Lighting):** Ambient background uses GPU-composited radial gradients with dynamic accent glow reacting to the canvas's current theme color.
- **D-02 (Micro-Noise Texture):** Pre-rendered static noise pattern overlay (fixed, `pointer-events-none`) for physical depth without CPU repainting bottlenecks.

### 2. Doppelrand Concentric Geometry
- **D-03 (Double-Bezel Architecture):** Main containers use outer shell (`rounded-[2rem]`, `p-1.5`, `border border-white/10`) housing an inner core (`rounded-[calc(2rem-0.375rem)]`, `shadow-[inset_0_1px_1px_rgba(255,255,255,0.15)]`).
- **D-04 (GPU Containment):** Repeated list cards enforce `contain: paint` and opaque/alpha-blended backgrounds to prevent layer explosion.

### 3. Floating Island Navigation
- **D-05 (Detached Nav Pill):** Floating navbar detached from window edges (`mt-4`, `mx-auto`, `w-max`, `rounded-full`) with live status indicator pill and 1-click theme mode switch.

### 4. Haptic Toast Notification Subsystem
- **D-06 (Glass Toasts):** Toast stack at bottom-right with spring entry physics (`cubic-bezier(0.32, 0.72, 0, 1)`), auto-dismiss (4s), and action callbacks.

</decisions>

<canonical_refs>
## Canonical References
- `.planning/PROJECT.md` — Project context and design philosophy.
- `.planning/REQUIREMENTS.md` § GLAS-01..04, SYST-03 — Phase 2 requirements.
- `.planning/research/STACK.md` & `ARCHITECTURE.md` — Design tokens and component hierarchy.
- `.planning/research/PITFALLS.md` — GPU blur mitigation and layer management.
</canonical_refs>
