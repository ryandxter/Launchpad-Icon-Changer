# Phase 6: AGY AI Generator Drawer & System Maintenance Hub - Context

**Gathered:** 2026-08-14  
**Status:** Ready for research & planning

<domain>
## Phase Boundary

Phase 6 implements the AI Synthesis Drawer and the macOS System Maintenance Hub:
1. Google Antigravity (AGY) AI icon synthesis engine with 6 curated design presets (`AGYI-01`).
2. Liquid Glass AI Drawer with generation progress streaming, prompt suggestions, and instant canvas/dock loading (`AGYI-02`).
3. Transactional SQLite Launchpad database cleanup for ghost/orphaned records (`SYST-01`).
4. 1-click atomic macOS icon cache refresh (`killall Dock Finder`) with instant visual feedback (`SYST-02`).

</domain>

<decisions>
## Implementation Decisions

### 1. AGY AI Generator Drawer
- **D-01 (6 Design Presets):** `SaaS Glass`, `3D Clay`, `Minimalist Vector`, `Cyberpunk`, `Retro Pixel`, `Neumorphic`.
- **D-02 (Reactivity & Store):** Store prompt, active style, isGenerating, and generated image in `$aiState`.
- **D-03 (Instant Injection to Studio):** Generated PNG can be loaded directly onto the 512×512 squircle canvas with 1 click.

### 2. System Maintenance Hub
- **D-04 (SQLite Ghost Cleaner):** Trigger `POST /api/clean-launchpad` with optimistic progress and detail report.
- **D-05 (Dock & Finder Flush):** Trigger `POST /api/refresh-dock` with haptic/audio feedback and toast notification.

</decisions>

<canonical_refs>
## Canonical References
- `.planning/PROJECT.md` — AI synthesis & system maintenance specs.
- `.planning/REQUIREMENTS.md` § AGYI-01, AGYI-02, SYST-01, SYST-02.
- `core/agy_engine.py` — Antigravity SDK wrapper.
- `core/mac_utils.py` — SQLite database query and cache refresh utilities.
</canonical_refs>
