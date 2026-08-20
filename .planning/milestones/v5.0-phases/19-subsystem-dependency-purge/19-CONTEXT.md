# Phase 19: Subsystem & Dependency Purge — Context & Implementation Decisions

## Domain Boundary
Permanently remove the non-functional generative AI subsystem (`core/agy_engine.py`, AI endpoints, AI modals/drawers, AI stores, and AI test fixtures), the redundant Canvas Icon Customizer Studio (`CanvasStudioView.ts`, `SquircleCanvas.ts`, `GradientEditor.ts`, `LucidePickerModal.ts`, `AngleDial.ts`, `StudioWorkspace.ts`, `canvasStore.ts`, `exportService.ts`, and canvas tests), Lucide dataset generation files (`generate_lucide_dataset.py`, `lucide-icons.json`), and purge problematic packages (`lenis`, AI deps, Pillow) to establish a clean, lightweight baseline.

---

## Locked Implementation Decisions

### 1. Backend Route & File Removal Strategy
- **Decision:** Completely delete route definitions (`/api/generate-ai`, `/api/agy/generate`, `/lucide-icons.json`) from `mac_icon_studio.py` and delete `core/agy_engine.py`.
- **Rationale:** Keeps the backend codebase compact, readable, and free of legacy stub routes.

### 2. Lucide Dataset & Icon Tooling
- **Decision:** Delete `generate_lucide_dataset.py`, `tests/test_lucide_icons.py`, `assets/lucide-icons.json`, `src/renderer/public/lucide-icons.json`.
- **Rationale:** Saves 626 KB of bundle bloat. Application UI iconography relies directly on the typed `lucide` npm package and local SVG helper.

### 3. Package & Dependency Trimming
- **Decision:** Remove `lenis` (which intercepts wheel events) and AI dependencies (including Python `Pillow` from sidecar if not needed for core icon conversion). Retain supporting font/icon packages as requested.

### 4. Frontend Studio & AI Component Deletion
- **Decision:** Completely delete `src/renderer/src/components/Studio/*`, `src/renderer/src/components/AI/*`, `src/renderer/src/components/Modals/AgyGeneratorModal.ts`, `src/renderer/src/stores/canvasStore.ts`, `src/renderer/src/stores/aiStore.ts`, `src/renderer/src/api/aiApi.ts`, and `src/renderer/src/services/exportService.ts`.

### 5. PyInstaller Packaging Spec (`launchpad_ico.spec`)
- **Decision:** Remove `core.agy_engine` and unnecessary PIL hiddenimports from `launchpad_ico.spec` so the compiled darwin binary is lightweight, fast, and builds without warnings.

### 6. Test Suite Integrity
- **Decision:** Permanently remove obsolete test files (`tests/test_agy_engine.py`, `tests/unit/agyGeneratorModal.test.ts`, `tests/unit/aiStore.test.ts`, `tests/unit/canvasStore.test.ts`, `tests/unit/canvasStudioView.test.ts`, `tests/unit/squircleCanvas.test.ts`, etc.) and ensure remaining active test suites pass 100%.

---

## Canonical References
- `mac_icon_studio.py` — Backend REST API entrypoint
- `launchpad_ico.spec` — PyInstaller executable spec
- `package.json` — Frontend dependencies
- `.planning/research/SUMMARY.md` — Synthesized research blueprint
- `.planning/REQUIREMENTS.md` — Scoped requirements (`PURG-01`..`PURG-04`)
