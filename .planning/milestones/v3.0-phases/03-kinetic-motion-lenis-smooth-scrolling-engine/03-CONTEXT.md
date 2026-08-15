# Phase 3: Kinetic Motion & Lenis Smooth Scrolling Engine - Context

**Gathered:** 2026-08-14  
**Status:** Ready for research & planning

<domain>
## Phase Boundary

Phase 3 implements hardware-accelerated motion choreography, momentum scrolling, and interactive micro-physics for Launchpad Icon Studio:
1. Lenis smooth scrolling engine with RAF loop, trackpad normalization, and `prefers-reduced-motion` compliance (`MOTN-01`).
2. Spring cubic-bezier physics curves and transitions (`MOTN-02`).
3. Magnetic button hover physics and tactile feedback (`MOTN-02`).
4. Staggered GPU-safe `IntersectionObserver` viewport entry animations (`MOTN-03`).

</domain>

<decisions>
## Implementation Decisions

### 1. Momentum & Smooth Scrolling (Lenis)
- **D-01 (Lenis Orchestrator):** Initialize Lenis with `lerp: 0.1`, `duration: 1.2`, `wheelMultiplier: 1.0`, and continuous RAF loop using `requestAnimationFrame`.
- **D-02 (A11y & Reduced Motion):** Automatically detect `window.matchMedia('(prefers-reduced-motion: reduce)')`. If reduced motion is requested, bypass Lenis and use native instant scrolling.
- **D-03 (Scroll Target Exclusions):** Exclude horizontal scroll containers and modal bodies from vertical scroll interception.

### 2. Spring Physics & Magnetic Micro-Interactions
- **D-04 (Magnetic Buttons):** Subtle magnetic pull (`maxOffset: 6px`) towards the mouse cursor on primary CTA buttons (`btn-primary`, `nav-theme-toggle`, `brand-logo-icon`), returning smoothly via `cubic-bezier(0.32, 0.72, 0, 1)`.

### 3. Viewport Entry Choreography
- **D-05 (Staggered Card Entry):** Batch cards using `IntersectionObserver` with a staggered 40ms index delay per visible item (`style.animationDelay = ${index * 40}ms`).

</decisions>

<canonical_refs>
## Canonical References
- `.planning/PROJECT.md` — Kinetic motion and design philosophy.
- `.planning/REQUIREMENTS.md` § MOTN-01..03.
- `.planning/research/STACK.md` § Lenis Integration & Motion.
</canonical_refs>
