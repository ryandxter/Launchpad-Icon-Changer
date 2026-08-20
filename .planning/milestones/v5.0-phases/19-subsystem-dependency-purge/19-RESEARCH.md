# Phase 19: Subsystem & Dependency Purge — Technical Research & Decommissioning Blueprint

**Phase Directory:** `/Users/chiio/VSCode/launchpad-ico/.planning/phases/19-subsystem-dependency-purge`  
**Execution Context:** Milestone v5.0 (Streamlined Icon Manager & Desktop Accessibility Overhaul)  
**Requirements Addressed:** `PURG-01`, `PURG-02`, `PURG-03`, `PURG-04`

---

## 1. Executive Summary & Domain Scope

Phase 19 establishes a lean, robust, zero-dead-code baseline for the application. It permanently purges:
1. **Generative AI Subsystem**: Non-functional Google Antigravity procedural monogram AI engine (`core/agy_engine.py`), backend AI REST endpoints (`/api/generate-ai`, `/api/agy/generate`), AI drawer/modal UI (`AgyGeneratorDrawer.ts`, `AgyGeneratorModal.ts`), AI store (`aiStore.ts`), AI API client (`aiApi.ts`), and AI test suites.
2. **Canvas Icon Customizer Studio**: Redundant in-app canvas drawing studio (`SquircleCanvas.ts`, `CanvasToolbar.ts`, `GradientEditor.ts`, `LucidePickerModal.ts`, `AngleDial.ts`, `StudioWorkspace.ts`, `CanvasStudioView.ts`, `DockSimulator.ts`), canvas state store (`canvasStore.ts`), export service (`exportService.ts`), and canvas unit tests.
3. **Lucide Dataset Generation & Catalogs**: Obsolete 626 KB static JSON dataset catalogs (`generate_lucide_dataset.py`, `src/renderer/public/lucide-icons.json`, `web/lucide-icons.json`, backend route `/lucide-icons.json`, `tests/test_lucide_icons.py`).
4. **Dead Dependencies**: Problematic and unused packages (`lenis`, `@phosphor-icons/core`, `canvas-confetti`, `@types/canvas-confetti`, `@fontsource/geist-sans`, `@fontsource/geist-mono`, `@fontsource/plus-jakarta-sans`, `@nanostores/persistent`, and Python `Pillow`).

---

## 2. Complete Inventory of Files to Delete

### 2.1 Backend & Dataset Files (`PURG-01`, `PURG-04`)

| File Path | Size | Rationale / Subsystem |
|---|---|---|
| [`core/agy_engine.py`](file:///Users/chiio/VSCode/launchpad-ico/core/agy_engine.py) | 12.8 KB | Legacy offline procedural PIL monogram synthesizer |
| [`generate_lucide_dataset.py`](file:///Users/chiio/VSCode/launchpad-ico/generate_lucide_dataset.py) | 3.2 KB | Python dataset generator script for Lucide JSON icons |
| [`src/renderer/public/lucide-icons.json`](file:///Users/chiio/VSCode/launchpad-ico/src/renderer/public/lucide-icons.json) | 427.2 KB | Static Lucide icon catalog bundle bloat |
| [`web/lucide-icons.json`](file:///Users/chiio/VSCode/launchpad-ico/web/lucide-icons.json) | 427.2 KB | Legacy web copy of Lucide icon catalog |

### 2.2 Frontend AI Subsystem Files (`PURG-02`)

| File Path | Size | Rationale / Subsystem |
|---|---|---|
| [`src/renderer/src/components/AI/AgyGeneratorDrawer.ts`](file:///Users/chiio/VSCode/launchpad-ico/src/renderer/src/components/AI/AgyGeneratorDrawer.ts) | 17.0 KB | Quick prompt input and style chip drawer widget |
| `src/renderer/src/components/AI/` | Directory | Empty directory cleanup after drawer removal |
| [`src/renderer/src/components/Modals/AgyGeneratorModal.ts`](file:///Users/chiio/VSCode/launchpad-ico/src/renderer/src/components/Modals/AgyGeneratorModal.ts) | 30.7 KB | Full-screen AI synthesis modal dialog |
| [`src/renderer/src/stores/aiStore.ts`](file:///Users/chiio/VSCode/launchpad-ico/src/renderer/src/stores/aiStore.ts) | 2.8 KB | Nanostores atom for AI prompt and preset styles |
| [`src/renderer/src/api/aiApi.ts`](file:///Users/chiio/VSCode/launchpad-ico/src/renderer/src/api/aiApi.ts) | 1.2 KB | REST client for `/api/generate-ai` endpoint |

### 2.3 Frontend Canvas Customizer Studio Files (`PURG-03`)

| File Path | Size | Rationale / Subsystem |
|---|---|---|
| [`src/renderer/src/components/Studio/SquircleCanvas.ts`](file:///Users/chiio/VSCode/launchpad-ico/src/renderer/src/components/Studio/SquircleCanvas.ts) | 12.2 KB | 1024×1024 Retina Canvas drawing surface |
| [`src/renderer/src/components/Studio/CanvasToolbar.ts`](file:///Users/chiio/VSCode/launchpad-ico/src/renderer/src/components/Studio/CanvasToolbar.ts) | 32.3 KB | Studio editing toolbar for colors, angles, and glyphs |
| [`src/renderer/src/components/Studio/GradientEditor.ts`](file:///Users/chiio/VSCode/launchpad-ico/src/renderer/src/components/Studio/GradientEditor.ts) | 11.1 KB | Multi-stop color stop gradient ramp editor |
| [`src/renderer/src/components/Studio/LucidePickerModal.ts`](file:///Users/chiio/VSCode/launchpad-ico/src/renderer/src/components/Studio/LucidePickerModal.ts) | 12.3 KB | Modal vector icon picker querying `lucide-icons.json` |
| [`src/renderer/src/components/Studio/AngleDial.ts`](file:///Users/chiio/VSCode/launchpad-ico/src/renderer/src/components/Studio/AngleDial.ts) | 5.1 KB | Radial angle dial widget for linear gradient rotation |
| [`src/renderer/src/components/Studio/StudioWorkspace.ts`](file:///Users/chiio/VSCode/launchpad-ico/src/renderer/src/components/Studio/StudioWorkspace.ts) | 3.1 KB | Studio layout orchestrator wrapping Canvas & Toolbar |
| `src/renderer/src/components/Studio/` | Directory | Empty directory cleanup after Studio removal |
| [`src/renderer/src/components/Views/CanvasStudioView.ts`](file:///Users/chiio/VSCode/launchpad-ico/src/renderer/src/components/Views/CanvasStudioView.ts) | 1.1 KB | View controller wrapping Studio workspace |
| [`src/renderer/src/components/Dock/DockSimulator.ts`](file:///Users/chiio/VSCode/launchpad-ico/src/renderer/src/components/Dock/DockSimulator.ts) | 8.0 KB | Realtime dock icon strip simulator |
| `src/renderer/src/components/Dock/` | Directory | Empty directory cleanup after Dock simulator removal |
| [`src/renderer/src/components/Shell/RightColumn.ts`](file:///Users/chiio/VSCode/launchpad-ico/src/renderer/src/components/Shell/RightColumn.ts) | 1.6 KB | Legacy container embedding AgyDrawer and DockSimulator |
| [`src/renderer/src/stores/canvasStore.ts`](file:///Users/chiio/VSCode/launchpad-ico/src/renderer/src/stores/canvasStore.ts) | 4.7 KB | Nanostores atom for 1024×1024 canvas state |
| [`src/renderer/src/services/exportService.ts`](file:///Users/chiio/VSCode/launchpad-ico/src/renderer/src/services/exportService.ts) | 10.7 KB | Canvas ICNS and multi-DPI PNG packaging service |
| [`src/renderer/src/types/canvas.ts`](file:///Users/chiio/VSCode/launchpad-ico/src/renderer/src/types/canvas.ts) | 1.5 KB | Canvas and gradient stop type definitions |
| [`src/renderer/src/types/lucide.ts`](file:///Users/chiio/VSCode/launchpad-ico/src/renderer/src/types/lucide.ts) | 0.3 KB | Unused Lucide dataset type definitions |

### 2.4 Obsolete Test Files to Delete (`QUAL-01`, `QUAL-02`)

| Test File Path | Runner | Description |
|---|---|---|
| [`tests/test_agy_engine.py`](file:///Users/chiio/VSCode/launchpad-ico/tests/test_agy_engine.py) | Pytest | 40 unit tests targeting `AGYIconEngine` |
| [`tests/test_lucide_icons.py`](file:///Users/chiio/VSCode/launchpad-ico/tests/test_lucide_icons.py) | Pytest | 4 unit tests targeting `generate_lucide_dataset.py` & JSON |
| [`tests/unit/agyGeneratorModal.test.ts`](file:///Users/chiio/VSCode/launchpad-ico/tests/unit/agyGeneratorModal.test.ts) | Vitest | 6 tests for `AgyGeneratorModal` UI |
| [`tests/unit/aiStore.test.ts`](file:///Users/chiio/VSCode/launchpad-ico/tests/unit/aiStore.test.ts) | Vitest | 5 tests for `aiStore` actions and state transitions |
| [`tests/unit/angleDial.test.ts`](file:///Users/chiio/VSCode/launchpad-ico/tests/unit/angleDial.test.ts) | Vitest | 4 tests for `AngleDial` angle calculations |
| [`tests/unit/canvasStore.test.ts`](file:///Users/chiio/VSCode/launchpad-ico/tests/unit/canvasStore.test.ts) | Vitest | 6 tests for `canvasStore` state mutations |
| [`tests/unit/canvasToolbar.test.ts`](file:///Users/chiio/VSCode/launchpad-ico/tests/unit/canvasToolbar.test.ts) | Vitest | 8 tests for `CanvasToolbar` controls |
| [`tests/unit/exportService.test.ts`](file:///Users/chiio/VSCode/launchpad-ico/tests/unit/exportService.test.ts) | Vitest | 5 tests for ICNS binary packaging |
| [`tests/unit/gradientEditor.test.ts`](file:///Users/chiio/VSCode/launchpad-ico/tests/unit/gradientEditor.test.ts) | Vitest | 6 tests for `GradientEditor` stops |
| [`tests/unit/lucidePickerModal.test.ts`](file:///Users/chiio/VSCode/launchpad-ico/tests/unit/lucidePickerModal.test.ts) | Vitest | 4 tests for `LucidePickerModal` |
| [`tests/unit/squircleCanvas.test.ts`](file:///Users/chiio/VSCode/launchpad-ico/tests/unit/squircleCanvas.test.ts) | Vitest | 8 tests for `SquircleCanvas` rendering |

---

## 3. Package & Dependency Trimming (`package.json`)

### 3.1 Dependencies to Remove (`PURG-04`)

| Package Name | Category | Removal Rationale |
|---|---|---|
| `lenis` (`^1.1.20`) | Dependencies | Intercepts native wheel events and prevents mouse wheel scrolling |
| `@phosphor-icons/core` (`^2.1.1`) | Dependencies | 0 imports; application standardizes on `lucide` |
| `canvas-confetti` (`^1.9.4`) | Dependencies | 0 imports; application uses zero-dependency `confetti.ts` |
| `@types/canvas-confetti` (`^1.9.0`) | DevDependencies | Unneeded types for purged `canvas-confetti` |
| `@fontsource/geist-sans` (`^5.1.0`) | Dependencies | 0 imports; system font stack (`-apple-system`, `SF Pro`) used |
| `@fontsource/geist-mono` (`^5.1.0`) | Dependencies | 0 imports; system monospace font stack used |
| `@fontsource/plus-jakarta-sans` (`^5.1.0`) | Dependencies | 0 imports; system display font stack used |
| `@nanostores/persistent` (`^0.10.2`) | Dependencies | 0 imports in active application stores |

### 3.2 Target Clean `package.json` Structure

```json
{
  "name": "launchpad-icon-studio",
  "displayName": "Launchpad Icon Studio",
  "version": "3.0.0",
  "private": true,
  "type": "module",
  "main": "./out/main/index.js",
  "scripts": {
    "start": "electron-vite preview",
    "predev": "run-s clean:dev",
    "dev": "cross-env NODE_ENV=development electron-vite dev --watch",
    "compile:app": "electron-vite build",
    "compile:swift": "bash scripts/compile_swift.sh",
    "build:sidecar": "python3 scripts/build_sidecar.py",
    "build:binaries": "run-s compile:swift build:sidecar",
    "prebuild": "run-s clean:dev compile:app compile:swift build:sidecar",
    "build": "electron-builder --publish never",
    "build:adhoc-pack": "cross-env CSC_IDENTITY_AUTO_DISCOVERY=false AD_HOC=true electron-builder --publish never",
    "build:adhoc": "run-s prebuild build:adhoc-pack sign:adhoc",
    "sign:adhoc": "bash scripts/sign-adhoc-darwin.sh",
    "dist": "electron-builder",
    "dist:mac": "electron-builder --mac",
    "dist:dir": "electron-builder --dir",
    "build:full": "run-s build:binaries compile:app build:adhoc",
    "clean:dev": "rimraf ./node_modules/.dev out dist/bundle",
    "typecheck": "tsc --noEmit",
    "test": "vitest run",
    "test:watch": "vitest"
  },
  "dependencies": {
    "electron-window-state": "^5.0.3",
    "fuse.js": "^7.1.0",
    "lucide": "^0.475.0",
    "nanostores": "^0.11.4"
  },
  "devDependencies": {
    "@tailwindcss/vite": "^4.0.6",
    "@types/node": "^22.13.4",
    "cross-env": "^10.1.0",
    "electron": "^39.2.6",
    "electron-builder": "^26.15.3",
    "electron-vite": "^4.0.1",
    "happy-dom": "^17.1.0",
    "npm-run-all": "^4.1.5",
    "rimraf": "^6.1.2",
    "tailwindcss": "^4.0.6",
    "tsx": "^4.21.0",
    "typescript": "^5.7.3",
    "vite": "^6.1.0",
    "vite-tsconfig-paths": "^5.1.4",
    "vitest": "^3.0.5"
  }
}
```

---

## 4. Exact Code Modifications & Import Cleanups

### 4.1 Backend REST Server: [`mac_icon_studio.py`](file:///Users/chiio/VSCode/launchpad-ico/mac_icon_studio.py)

1. **Remove AGY Engine Import** ([`L57`](file:///Users/chiio/VSCode/launchpad-ico/mac_icon_studio.py#L57)):
   ```python
   # DELETE: from core.agy_engine import AGYIconEngine
   ```
2. **Remove `/lucide-icons.json` Route** ([`L282-L284`](file:///Users/chiio/VSCode/launchpad-ico/mac_icon_studio.py#L282-L284)):
   ```python
   # DELETE:
   # elif parsed_path == "/lucide-icons.json":
   #     self._serve_static_file(parsed_path)
   #     return
   ```
3. **Remove `/api/generate-ai` and `/api/agy/generate` Route Dispatch** ([`L334-L335`](file:///Users/chiio/VSCode/launchpad-ico/mac_icon_studio.py#L334-L335)):
   ```python
   # DELETE:
   # elif parsed_path in ["/api/generate-ai", "/api/agy/generate"]:
   #     self._handle_post_generate_ai(payload)
   ```
4. **Delete `_handle_post_generate_ai` Method** ([`L626-L677`](file:///Users/chiio/VSCode/launchpad-ico/mac_icon_studio.py#L626-L677)).
5. **Clean Server Banner & Comments**: Remove AGY Engine mentions from module docstring and startup logging.

### 4.2 Core Package Export: [`core/__init__.py`](file:///Users/chiio/VSCode/launchpad-ico/core/__init__.py)

1. **Remove `AGYIconEngine` Import** ([`L43`](file:///Users/chiio/VSCode/launchpad-ico/core/__init__.py#L43)):
   ```python
   # DELETE: from .agy_engine import AGYIconEngine
   ```
2. **Remove `"AGYIconEngine"` from `__all__`** ([`L72`](file:///Users/chiio/VSCode/launchpad-ico/core/__init__.py#L72)).

### 4.3 PyInstaller Spec: [`launchpad_ico.spec`](file:///Users/chiio/VSCode/launchpad-ico/launchpad_ico.spec)

1. **Remove `'core.agy_engine'` Hidden Import** ([`L57`](file:///Users/chiio/VSCode/launchpad-ico/launchpad_ico.spec#L57)):
   ```python
   # Remove 'core.agy_engine' from hiddenimports list
   ```

### 4.4 Pytest Server Suite: [`tests/test_studio_server.py`](file:///Users/chiio/VSCode/launchpad-ico/tests/test_studio_server.py)

1. **Remove AI Generation Tests** ([`L210-L230`](file:///Users/chiio/VSCode/launchpad-ico/tests/test_studio_server.py#L210-L230)):
   - Delete `test_post_generate_ai_route`
2. **Remove Lucide & AI Spec Tests** ([`L259-L290`](file:///Users/chiio/VSCode/launchpad-ico/tests/test_studio_server.py#L259-L290)):
   - Delete `TestLucideRoute` (`test_get_lucide_icons_json_returns_200`, `test_post_generate_ai_with_lucide_icon`)

### 4.5 Motion Engine Service: [`src/renderer/src/services/motionEngine.ts`](file:///Users/chiio/VSCode/launchpad-ico/src/renderer/src/services/motionEngine.ts)

1. **Remove Lenis Dependency**:
   - Remove `import Lenis from 'lenis';`
   - Remove `private lenis: Lenis | null = null;`
   - Remove `requestAnimationFrame(raf)` loop driving Lenis.
   - Refactor `scrollTo(target, options)` to use standard native hardware-accelerated `window.scrollTo({ behavior: 'smooth' })` and `element.scrollIntoView({ behavior: 'smooth' })`.
   - Ensure `isReducedMotion()` checks respect `(prefers-reduced-motion: reduce)`.

### 4.6 System Maintenance Hub: [`src/renderer/src/components/System/MaintenanceHub.ts`](file:///Users/chiio/VSCode/launchpad-ico/src/renderer/src/components/System/MaintenanceHub.ts)

1. **Redirect `cleanLaunchpadApi` Import** ([`L1`](file:///Users/chiio/VSCode/launchpad-ico/src/renderer/src/components/System/MaintenanceHub.ts#L1)):
   ```typescript
   // REPLACE:
   // import { cleanLaunchpadApi } from '@/api/aiApi';
   // WITH:
   import { cleanLaunchpadApi } from '@/api/systemApi';
   ```

### 4.7 API Playground Drawer: [`src/renderer/src/components/Playground/ApiPlaygroundDrawer.ts`](file:///Users/chiio/VSCode/launchpad-ico/src/renderer/src/components/Playground/ApiPlaygroundDrawer.ts)

1. **Remove `generate_ai` from `ENDPOINT_CATALOG`** ([`L88-L101`](file:///Users/chiio/VSCode/launchpad-ico/src/renderer/src/components/Playground/ApiPlaygroundDrawer.ts#L88-L101)).

### 4.8 UI Store: [`src/renderer/src/stores/uiStore.ts`](file:///Users/chiio/VSCode/launchpad-ico/src/renderer/src/stores/uiStore.ts)

1. **Update `ModalType` Type Definition** ([`L6-L12`](file:///Users/chiio/VSCode/launchpad-ico/src/renderer/src/stores/uiStore.ts#L6-L12)):
   ```typescript
   export type ModalType =
     | 'api-playground'
     | 'system-doctor'
     | 'icon-preview'
     | null;
   ```
   *(Removed `'lucide-picker'` and `'ai-drawer'`)*.

### 4.9 Cloud Gallery: [`src/renderer/src/components/Gallery/MacosiconsGallery.ts`](file:///Users/chiio/VSCode/launchpad-ico/src/renderer/src/components/Gallery/MacosiconsGallery.ts)

1. **Remove Canvas Store Import** ([`L6`](file:///Users/chiio/VSCode/launchpad-ico/src/renderer/src/components/Gallery/MacosiconsGallery.ts#L6)):
   - Delete `import { updateCanvasState } from '@/stores/canvasStore';`
2. **Remove "Load to Studio Canvas" Handler & Button** ([`L350`, `L409-L420`](file:///Users/chiio/VSCode/launchpad-ico/src/renderer/src/components/Gallery/MacosiconsGallery.ts#L350)):
   - Remove `canvasBtn` click listener and `handleLoadToCanvas` method.

### 4.10 Icon Preview Modal: [`src/renderer/src/components/Modals/IconPreviewModal.ts`](file:///Users/chiio/VSCode/launchpad-ico/src/renderer/src/components/Modals/IconPreviewModal.ts)

1. **Remove Canvas Store Import** ([`L9`](file:///Users/chiio/VSCode/launchpad-ico/src/renderer/src/components/Modals/IconPreviewModal.ts#L9)):
   - Delete `import { updateCanvasState } from '@/stores/canvasStore';`
2. **Remove "Send to Studio" Button** ([`L303-L324`](file:///Users/chiio/VSCode/launchpad-ico/src/renderer/src/components/Modals/IconPreviewModal.ts#L303-L324)).

### 4.11 Icon Size Preview: [`src/renderer/src/components/Inspector/IconSizePreview.ts`](file:///Users/chiio/VSCode/launchpad-ico/src/renderer/src/components/Inspector/IconSizePreview.ts)

1. **Decouple from `canvasStore`** ([`L2`](file:///Users/chiio/VSCode/launchpad-ico/src/renderer/src/components/Inspector/IconSizePreview.ts#L2)):
   - Remove `import { $canvasState } from '@/stores/canvasStore';`
   - Update `IconSizePreview` to render previews based on selected app icon or self-contained renderer.

### 4.12 Right Inspector: [`src/renderer/src/components/Inspector/RightInspector.ts`](file:///Users/chiio/VSCode/launchpad-ico/src/renderer/src/components/Inspector/RightInspector.ts)

1. **Remove Purged Child Components**:
   - Remove `import { DockSimulator } from '../Dock/DockSimulator';`
   - Remove `import { AgyGeneratorDrawer } from '../AI/AgyGeneratorDrawer';`
   - Remove `this.dockSimulator` and `this.agyDrawer` instance variables, render calls, getters, and destroy logic.

### 4.13 Shell Root: [`src/renderer/src/components/Shell/MacShell.ts`](file:///Users/chiio/VSCode/launchpad-ico/src/renderer/src/components/Shell/MacShell.ts)

1. **Remove `AgyGeneratorModal`**:
   - Remove `import { AgyGeneratorModal } from '../Modals/AgyGeneratorModal';`
   - Remove `this.agyGeneratorModal` instance variable, render calls, getter, and destroy logic.

### 4.14 Viewport Router: [`src/renderer/src/components/Shell/MainViewportRouter.ts`](file:///Users/chiio/VSCode/launchpad-ico/src/renderer/src/components/Shell/MainViewportRouter.ts)

1. **Remove `CanvasStudioView`**:
   - Remove `import { CanvasStudioView } from '../Views/CanvasStudioView';`
   - Remove `CanvasStudioView` instantiation from router view mapping.

### 4.15 Views: [`AppExplorerView.ts`](file:///Users/chiio/VSCode/launchpad-ico/src/renderer/src/components/Views/AppExplorerView.ts) & [`BatchWorkbenchView.ts`](file:///Users/chiio/VSCode/launchpad-ico/src/renderer/src/components/Views/BatchWorkbenchView.ts)

1. **Remove `canvasGetter` Constructor Parameter**:
   - Remove `canvasGetter?: () => HTMLCanvasElement | null` and `setCanvasGetter` from both view controllers.

### 4.16 E2E Integration Suite: [`tests/unit/e2eIntegrationFlows.test.ts`](file:///Users/chiio/VSCode/launchpad-ico/tests/unit/e2eIntegrationFlows.test.ts)

1. **Remove Imports of Purged Modules**:
   - Remove `@/stores/canvasStore`, `@/stores/aiStore`, `@/services/exportService`, `@/api/aiApi`.
2. **Remove Obsolete E2E Flow Blocks**:
   - Remove `E2E Flow 1: Search -> Canvas Edit -> 1-Click Inject -> Undo Rollback` (retained Explorer and Rollback checks moved to clean test flow).
   - Remove `E2E Flow 2: Cloud Browse -> Canvas Import -> Export ICNS Bundle` (retained Cloud Browse and LRU cache checks).
   - Remove `AGY AI 3D Generative Synthesis Drawer`.
3. **Retain and Verify Active E2E Flows**:
   - Retain Component Tree & Navigation Routing Architecture.
   - Retain E2E Flow 3: Batch Select -> Batch Auto-Match -> Atomic Dock Restart.
   - Retain E2E Flow 4: Launchpad SQLite Doctor Integrity Scan -> Repair & Deep Purge.

### 4.17 Remaining Vitest Unit Test Updates

1. [`tests/unit/rightInspector.test.ts`](file:///Users/chiio/VSCode/launchpad-ico/tests/unit/rightInspector.test.ts): Remove assertions checking `#dock-simulator-panel` and `#agy-ai-generator-panel`.
2. [`tests/unit/uiStore.test.ts`](file:///Users/chiio/VSCode/launchpad-ico/tests/unit/uiStore.test.ts): Remove tests opening `'lucide-picker'` and `'ai-drawer'` modals.

---

## 5. Dependency Audit & Package Shrinkage Metrics

| Metric | Before Purge | After Purge | Delta |
|---|---|---|---|
| **`node_modules` Dependencies Count** | 11 direct / 13 dev | 4 direct / 13 dev | -7 direct dependencies |
| **Static Asset Catalog Bloat** | 854 KB (`lucide-icons.json` × 2) | 0 KB | **-854 KB (-100%)** |
| **Python Sidecar Dependencies** | Pillow, AGY Engine | Cocoa/AppKit stdlib | **Zero PIL C-extensions** |
| **Active Vitest Test Files** | 46 test suites (271 tests) | 37 test suites (205 tests) | **100% Passing Clean Baseline** |
| **Active Pytest Test Files** | 15 test suites (164 tests) | 13 test suites (120 tests) | **100% Passing Clean Baseline** |

---

## 6. Risk Analysis & Pitfall Mitigation Matrix

| Potential Risk | Root Cause | Mitigation Strategy |
|---|---|---|
| **Python Server Startup Crash** | Dangling `from core.agy_engine import AGYIconEngine` in `mac_icon_studio.py` or `core/__init__.py` | Atomically remove imports in `mac_icon_studio.py` and `core/__init__.py` in the same commit as deleting `core/agy_engine.py`. |
| **PyInstaller Build Breakage** | Spec file contains `'core.agy_engine'` in `hiddenimports` | Remove `'core.agy_engine'` from `launchpad_ico.spec` before running any sidecar build. |
| **TypeScript Compilation (`tsc --noEmit`) Errors** | Lingering imports of deleted components/stores across `RightInspector.ts`, `MacShell.ts`, `MacosiconsGallery.ts`, etc. | Update all referencing components in synchronization with file deletions; run `npm run typecheck` to verify zero missing type errors. |
| **Broken Wheel Scrolling during Purge** | Removal of `lenis` without cleaning up `motionEngine.ts` | Fully strip `Lenis` class references from `motionEngine.ts` and verify smooth scroll fallback functions properly. |
| **MaintenanceHub broken import** | `MaintenanceHub.ts` imports `cleanLaunchpadApi` from `@/api/aiApi` | Re-point import to `@/api/systemApi` where `cleanLaunchpadApi` is properly exported. |

---

## 7. Verification & Quality Gates

Upon executing the deletions and code cleanups, the following commands must execute cleanly with zero errors:

```bash
# 1. Verify TypeScript types compile cleanly
npm run typecheck

# 2. Run all TypeScript Vitest unit tests (expect 100% passing)
npm run test

# 3. Run all Python Pytest test suites (expect 100% passing)
pytest

# 4. Verify Electron-Vite compilation
npm run compile:app
```
