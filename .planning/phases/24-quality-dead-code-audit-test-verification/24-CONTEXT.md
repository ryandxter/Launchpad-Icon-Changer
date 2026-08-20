# Phase 24: Code Quality, Dead Code Elimination, UI Audit & 100% Test Suite Verification — Context & Implementation Decisions

## Domain Boundary
Execute comprehensive quality assurance, dead code elimination, accessibility audit, and full test suite verification across both Python backend and TypeScript frontend for Milestone v5.0.

---

## Locked Implementation Decisions

### 1. Pytest Backend Test Suite Verification
- **Decision:** Target 100% pass rate with zero test failures or skipped suites. Refactor existing tests (`test_bridge.py`, `test_mac_utils.py`, `test_studio_server.py`, `test_doctor.py`, `test_auth.py`, `test_macosicons.py`) to align with v5.0 backend architecture, confirming all endpoints and Cocoa helpers operate cleanly.

### 2. Vitest Frontend Test Suite Verification
- **Decision:** Target 100% pass rate across all active components (`AppCard`, `AppRow`, `AppExplorerView`, `BatchWorkbenchView`, `MacosiconsGallery`, `DoctorModal`, `IconPreviewModal`, `NavSidebar`, `HeaderBar`, `MainViewportRouter`, `uiStore`, `themeStore`, `toastStore`, `portal`, `tooltip`). Maintain high-fidelity Happy-DOM mocks.

### 3. Static Type Checking (`tsc`)
- **Decision:** Enforce 0 errors on `npx tsc --noEmit` across all 3 build targets (`src/main`, `src/preload`, `src/renderer`) with strict TypeScript configuration.

### 4. UI & Accessibility Audit (`/gsd-ui-review`)
- **Decision:** Conduct a full WCAG 2.2 AA compliance review:
  - Text contrast on liquid dark glass surfaces ($\ge 4.5:1$ normal text, $\ge 3:1$ large text).
  - High-visibility focus indicators on all interactive buttons, inputs, and list rows for keyboard navigators.
  - Minimum touch/click target dimensions of $24\text{px} \times 24\text{px}$ (with generous hover hitboxes).
  - Smooth mouse wheel scrolling and zero horizontal scroll spill.

### 5. Dead Code & Orphaned Asset Audit (`/gsd-code-review`)
- **Decision:** Perform automated and manual codebase scanning with ripgrep to ensure zero dangling imports, unreferenced CSS tokens, obsolete store subscriptions, or unmanaged temporary files.

### 6. Release Build & Packaging Validation
- **Decision:** Execute full `npm run build` to validate production packaging of Electron Main, Preload, and Renderer bundles into the `dist/` release artifact directory.

---

## Canonical References
- `tests/` — Pytest test suite
- `src/renderer/tests/` & `tests/unit/` — Vitest test suites
- `tsconfig.json` & `tsconfig.node.json` — TypeScript compiler configurations
- `electron-builder.ts` — Electron release packaging spec
- `.planning/REQUIREMENTS.md` — Scoped requirements (`QUAL-01`..`QUAL-03`)
