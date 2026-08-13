# Phase 5: High-Performance App Grid, Fuzzy Search & Cloud Browser - Context

**Gathered:** 2026-08-14  
**Status:** Ready for research & planning

<domain>
## Phase Boundary

Phase 5 implements the installed applications management grid and cloud icon ecosystem:
1. Client-side Fuse.js fuzzy search indexing and filter tabs (`EXPL-01`).
2. 1-click icon injection via NSWorkspace with automatic backup archiving (`EXPL-02`).
3. 1-click factory restore rollback restoring native bundle icons (`EXPL-03`).
4. `macosicons.com` cloud library browser with 10,000+ icons, search debouncing, and direct 1-click injection (`EXPL-04`).

</domain>

<decisions>
## Implementation Decisions

### 1. Fuzzy Search & Virtualization
- **D-01 (Fuse.js Sub-5ms Search):** Index apps using Fuse.js with keys `[{ name: 'name', weight: 0.7 }, { name: 'bundle_id', weight: 0.2 }, { name: 'category', weight: 0.1 }]` and threshold `0.35`.

### 2. App Cards & Action Handlers
- **D-02 (1-Click Injection):** App card "Inject" button sends current canvas PNG (or selected icon) to `POST /api/inject`.
- **D-03 (Factory Restore):** "Restore" button triggers `POST /api/restore` with optimistic badge update and toast confirmation.
- **D-04 (Batch Actions):** "Inject to Selected (N)" toolbar button iterates through selected apps with animated progress bar.

### 3. macOSIcons Cloud Integration
- **D-05 (Backend Proxy & Disk Cache):** Search requests forward to `/api/macosicons/search` with 300ms debounce; downloads prioritize multi-DPI `.icns` blobs.

</decisions>

<canonical_refs>
## Canonical References
- `.planning/PROJECT.md` — Explorer and Gallery requirements.
- `.planning/REQUIREMENTS.md` § EXPL-01..04.
- `core/api_client.py` & `mac_icon_studio.py` — macosicons backend handlers.
</canonical_refs>
