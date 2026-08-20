# Phase 18: macOSIcons Cloud Gallery, AGY AI Synthesis Drawer & Launchpad Doctor - Context

**Gathered:** 2026-08-20
**Status:** Ready for planning

<domain>
## Phase Boundary

Integrate the expanded cloud ecosystem into the studio, including the 10,000+ community icon gallery, Google Antigravity (AGY) 3D generative AI modal, SQLite Launchpad database repair & icon cache purging hub, and comprehensive quality verification.

</domain>

<decisions>
## Implementation Decisions

### macOSIcons Community Gallery
- **D-01:** Full-Featured Community Gallery: High-resolution card grid with instant fuzzy search, tag chips (`Apps`, `Games`, `Minimal`, `Retro`), author metadata, and direct 1-Click "Apply to Selected App" action. — **Reversibility:** reversible
- **D-02:** Local LRU Image Caching with Mandatory Exit Purge: Cache downloaded community icon thumbnails in an in-memory/temp-disk LRU store for 0ms re-scroll rendering, with automated cleanup/purge when the application quits to prevent disk clutter. — **Reversibility:** reversible

### Google Antigravity (AGY) AI Engine
- **D-03:** 6 Curated 3D macOS Style Presets: Support `3D Frosted Glass`, `Claymorphism`, `Minimal Flat Line`, `Cyberpunk Neon`, `Golden Luxury`, and `Retro Synthwave` alongside custom prompt inputs, generation progress telemetry, and prompt history. — **Reversibility:** reversible
- **D-04:** Expanded Focus Modal UI: Render the AGY AI Synthesis studio exclusively as a full-featured focused modal dialog (`AgyGeneratorModal`) triggered from the sidebar and toolbar, keeping the main workbench clean. — **Reversibility:** reversible

### Maintenance Hub & SQLite Doctor
- **D-05:** Full SQLite Doctor & Deep Icon Cache Purge: Comprehensive anomaly scanner detecting orphaned/ghost Launchpad database records, repairing SQLite database tables, and executing deep system icon cache purging (`lsregister -kill`, `iconcache` removal, Dock refresh). — **Reversibility:** costly — Directly interfaces with macOS SQLite databases.

### Quality Verification Gate
- **D-06:** Comprehensive Quality & Security Gate: Execute full test verification across Vitest UI unit test suites (56+ tests) and Pytest backend suites (149 tests), followed by UI Reviewer visual audits and Security Auditor checks before final milestone sign-off. — **Reversibility:** reversible

### Claude's Discretion
- LRU cache capacity threshold (e.g. 200 items / 50MB memory ceiling).
- Specific visual layout for Launchpad database anomaly preview cards.

</decisions>

<canonical_refs>
## Canonical References

**Downstream agents MUST read these before planning or implementing.**

### Cloud & AI Specifications
- `.planning/research/FEATURES.md` §Differentiators (macOSIcons Gallery & AGY AI Drawer)
- `.planning/research/ARCHITECTURE.md` §1 — Island Modals & System Maintenance Hub
- `.planning/research/PITFALLS.md` §6 — Sequential Cache Invalidation & SQLite Safety
- `.planning/REQUIREMENTS.md` §Cloud Gallery & AI Drawers — Requirements `CLOD-01`, `CLOD-02`, `CLOD-03`

</canonical_refs>

<code_context>
## Existing Code Insights

### Reusable Assets
- `src/renderer/src/components/Gallery/MacosiconsGallery.ts`: Gallery view to refactor with high-res grid and LRU cache.
- `src/renderer/src/components/AI/AgyGeneratorDrawer.ts`: AI generator to refactor into full `AgyGeneratorModal`.
- `src/renderer/src/components/System/MaintenanceHub.ts`: SQLite repair and cache purging modal.
- `src/renderer/src/api/macosiconsApi.ts`: REST client for macosicons.com.
- `src/renderer/src/api/aiApi.ts`: AGY AI synthesis endpoints.
- `src/renderer/src/api/systemApi.ts`: System maintenance and cache reset API.

### Integration Points
- `src/preload/index.ts`: Native dialogs and system commands.
- Python Backend (`core/agy_engine.py`, `core/mac_utils.py`): AI generation and SQLite repair engine.

</code_context>

<specifics>
## Specific Ideas

- Follow Figma reference: clean community gallery browsing, full-focus AI studio modal with 6 3D presets, and foolproof 1-click system icon cache doctor with automatic cache purge on app quit.

</specifics>

<deferred>
## Deferred Ideas

- None — discussion stayed within phase scope.

</deferred>

---

*Phase: 18-macOSIcons Cloud Gallery, AGY AI Synthesis Drawer & Launchpad Doctor*
*Context gathered: 2026-08-20*
