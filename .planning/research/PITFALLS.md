# Pitfalls Research: Milestone v5.0 Streamlined Icon Manager & Desktop Accessibility Overhaul

**Domain:** macOS Electron Desktop Application / Cocoa NSWorkspace & Swift Sidecar / Subsystem Deprecation / Desktop Accessibility & CSS Scrolling Engine  
**Researched:** 2026-08-20  
**Confidence:** HIGH  

---

## Critical Pitfalls

### Pitfall 1: Dangling Backend Import Dependencies & PyInstaller Packaging Ruptures during AGY Subsystem Deletion

**What goes wrong:**
Deleting `core/agy_engine.py` without updating dependent files causes fatal runtime crashes on backend server boot (`ModuleNotFoundError: No module named 'core.agy_engine'`), breaks PyInstaller executable builds (`launchpad_ico.spec` hiddenimports resolution failure), and produces cascading test failures across `tests/test_lucide_icons.py`, `tests/test_studio_server.py`, and `tests/test_packaging.py`.

**Why it happens:**
`AGYIconEngine` is referenced across multiple backend layers:
1. `mac_icon_studio.py`: line 57 (`from core.agy_engine import AGYIconEngine`), line 334 (`["/api/generate-ai", "/api/agy/generate"]`), and lines 629–650 (`handle_ai_generate`).
2. `launchpad_ico.spec`: line 57 (`'core.agy_engine'` in `hiddenimports`).
3. `tests/test_lucide_icons.py`: line 17 (`from core.agy_engine import AGYIconEngine`) and prompt injection tests (`test_agy_engine_lucide_prompt_injection`, `test_agy_engine_generate_icon_spec_lucide`).
4. `tests/test_studio_server.py`: lines 217 & 274 (monkeypatching `core.agy_engine.AGYIconEngine.generate_icon_asset`).
5. `tests/test_agy_engine.py`: 40 dedicated unit tests.

**How to avoid:**
Execute the backend deprecation in a strict atomic sequence:
1. Remove AI generation routes (`/api/generate-ai`, `/api/agy/generate`) and `handle_ai_generate` handler from `mac_icon_studio.py`.
2. Remove `from core.agy_engine import AGYIconEngine` from `mac_icon_studio.py` and update startup log message (line 911).
3. Remove `'core.agy_engine'` from `hiddenimports` in `launchpad_ico.spec`.
4. Delete `tests/test_agy_engine.py`.
5. Refactor `tests/test_lucide_icons.py` and `tests/test_studio_server.py` to remove `AGYIconEngine` imports and tests.
6. Safely remove `core/agy_engine.py`.
7. Run `pytest` to verify 100% of remaining backend tests pass.

**Warning signs:**
- `pytest` collection error: `ModuleNotFoundError: No module named 'core.agy_engine'`.
- PyInstaller sidecar build script (`./scripts/build_app.sh`) fails during `Analysis` stage.
- Python server exits with code 1 upon spawn by Electron sidecar supervisor.

**Phase to address:**
Phase PURG-01 (Backend Engine & AI Route Deprecation).

---

### Pitfall 2: Dangling Store Subscriptions, Broken Router Links, and Dead UI Triggers after Canvas Studio & AI Purge

**What goes wrong:**
Removing `components/Studio/*` and `components/AI/*` leaves dangling store references (`canvasStore`, `aiStore`), broken router links (`setActiveView('studio')`), unhandled modal triggers (`openModal('ai-drawer')`), and TypeScript compilation errors across 12+ remaining renderer components. Clicking "Edit in Studio" or "Customize in Studio" on an app card will either crash the renderer or navigate into an empty blank view.

**Why it happens:**
The Studio and AI generator subsystems were deeply integrated into navigation, card hover actions, modals, inspectors, and shortcut handlers:
- `MacShell.ts`: imports, renders, and manages `AgyGeneratorModal`.
- `RightInspector.ts`: imports and renders `AgyGeneratorDrawer`.
- `AppCard.ts`: hover overlay includes `btnStudio` ("Edit in Studio") triggering `setActiveView('studio')`.
- `AppExplorerView.ts`: constructor takes `canvasGetter` callback and stores it on `this.canvasGetter`.
- `BatchWorkbenchView.ts`: constructor takes `canvasGetter` and provides `handleApplyStudioArtwork()`.
- `MacosiconsGallery.ts`: card action includes "Send to Studio Canvas" calling `updateCanvasState` and `setActiveView('studio')`.
- `IconPreviewModal.ts`: footer includes `btn-send-to-studio-canvas` button.
- `DockSimulator.ts`: subscribes to `$canvasState`, imports `drawSuperellipse`, and mirrors active studio artwork.
- `AppMetaInspector.ts`: includes `btn-inspector-customize` ("Customize in Studio") button.
- `NavSidebar.ts`: contains "STUDIO & CREATION" section with "Squircle Canvas" and "AGY AI Generator" items.
- `MainViewportRouter.ts`: imports `CanvasStudioView`, registers `'studio'` in the views map, and wires up `studio.getCanvas()`.
- `HeaderBar.ts`: breadcrumbs mapping includes `studio: 'Squircle Canvas Studio'`.
- `AppContainer.ts`: ⌘2 shortcut is mapped to `setActiveView('studio')`.
- `uiStore.ts`: `StudioView` union type contains `'studio'`, `ModalType` contains `'ai-drawer'` and `'lucide-picker'`.

**How to avoid:**
1. Update `uiStore.ts` to redefine `StudioView` as `'explorer' | 'gallery' | 'batch'` and remove `'ai-drawer'` and `'lucide-picker'` from `ModalType`.
2. Cleanly delete all deprecated files:
   - `src/renderer/src/components/Studio/` (`AngleDial.ts`, `CanvasToolbar.ts`, `GradientEditor.ts`, `LucidePickerModal.ts`, `SquircleCanvas.ts`, `StudioWorkspace.ts`)
   - `src/renderer/src/components/AI/` (`AgyGeneratorDrawer.ts`)
   - `src/renderer/src/components/Modals/AgyGeneratorModal.ts`
   - `src/renderer/src/components/Views/CanvasStudioView.ts`
   - `src/renderer/src/stores/canvasStore.ts`
   - `src/renderer/src/stores/aiStore.ts`
   - `src/renderer/src/api/aiApi.ts`
   - `src/renderer/src/services/exportService.ts`
   - `src/renderer/src/utils/snippetGenerators.ts`
   - `src/renderer/src/types/canvas.ts`, `src/renderer/src/types/lucide.ts`
   - `src/renderer/public/lucide-icons.json` (626 KB static asset)
   - `generate_lucide_dataset.py`
3. Refactor all consumer components:
   - `MacShell.ts`: Remove `agyGeneratorModal` imports, instances, and getter.
   - `RightInspector.ts`: Remove `agyDrawer` and `#agy-ai-generator-panel`.
   - `AppCard.ts`: Replace "Edit in Studio" action with direct Cloud Search or Finder Reveal.
   - `AppExplorerView.ts` & `BatchWorkbenchView.ts`: Remove `canvasGetter` constructor argument and "Apply Studio Artwork" button.
   - `MacosiconsGallery.ts` & `IconPreviewModal.ts`: Remove "Send to Studio" button.
   - `DockSimulator.ts`: Remove `$canvasState` dependency and mirror selected app icon instead.
   - `AppMetaInspector.ts`: Remove "Customize in Studio" button.
   - `NavSidebar.ts`: Streamline sidebar into 3 focused sections: Library (All/Custom/Running), Workbench (macOSIcons Cloud, Batch Workbench), System (Launchpad Doctor, API Playground).
   - `MainViewportRouter.ts`: Mount only 3 views (`explorer`, `gallery`, `batch`).
   - `AppContainer.ts`: Remap shortcuts (⌘1 Explorer, ⌘2 Cloud Gallery, ⌘3 Batch Workbench).
4. Run `npm run test` and `npx tsc --noEmit` to verify zero dangling references.

**Warning signs:**
- TypeScript build fails with `Cannot find module '@/stores/canvasStore'`.
- Clicking card quick actions logs uncaught promise rejections.
- Sidebar contains dead navigation items.

**Phase to address:**
Phase PURG-02 (Canvas Customizer & AI Frontend Deprecation) & Phase STRM-01 (Streamlined Navigation & View Routing).

---

### Pitfall 3: Lenis Momentum Scroll Interception Swallowing Mouse Wheel Events on Inner Overflow Containers

**What goes wrong:**
Mouse wheel scrolling does not work or feels unresponsive/stuck inside `#app-explorer-viewport`, `MacosiconsGallery`, `BatchWorkbenchView`, `RightInspector`, and modal dialogs. Users cannot scroll through installed applications using a standard physical mouse wheel.

**Why it happens:**
1. `src/renderer/src/services/motionEngine.ts` initializes `new Lenis()` on `window`.
2. In the desktop Electron shell, `html, body` has `overflow: hidden; height: 100vh;` and `#app` has `h-full overflow-hidden`.
3. `window` has `scrollHeight == clientHeight` and never scrolls. Instead, all scrolling occurs inside inner flex children with `overflow-y: auto`.
4. Lenis attaches global wheel event listeners on `window` and intercepts wheel events, attempting to scroll `window` instead of allowing Chromium to dispatch native wheel events to the hovered/focused inner overflow containers.
5. In macOS Electron, Chromium already provides hardware-accelerated momentum scrolling with inertia physics on trackpads and mouse wheels. Running Lenis on top of a multi-pane desktop application creates a severe conflict that swallows wheel events.

**How to avoid:**
- Decommission `MotionEngine` / Lenis scroll interception from `src/renderer/src/main.ts`.
- Rely entirely on native macOS Chromium scrolling:
  - Add standard CSS: `overflow-y: auto; overscroll-behavior: contain; -webkit-overflow-scrolling: touch;`.
  - Provide sleek, non-intrusive macOS overlay scrollbars (`scrollbar-gutter: stable;` or custom subtle glass thumbs) rather than `no-scrollbar` so users have visual scroll feedback.
  - Implement smooth programmatic scrolling using native `element.scrollTo({ behavior: 'smooth' })`.

**Warning signs:**
- Spinning the mouse wheel over `AppGrid` does not move the scroll position.
- Scrolling only works when dragging the invisible scrollbar or using arrow keys.
- Trackpad scrolling works but physical USB/Bluetooth mouse wheel is dead.

**Phase to address:**
Phase A11Y-01 (Mouse Wheel Scroll Engine & Desktop Accessibility).

---

### Pitfall 4: Frameless Window Drag Regions (`-webkit-app-region: drag`) Swallowing Mouse Clicks & Wheel Events

**What goes wrong:**
HeaderBar buttons (sidebar toggle, search pill, theme toggle, dock refresh, inspector toggle), breadcrumbs, and search inputs become unclickable or trigger whole-window dragging. Mouse wheel events over the top 52px of the app are intercepted by the macOS Window Server, preventing scroll initiation near the top border.

**Why it happens:**
In Chromium/Electron on macOS, `-webkit-app-region: drag` hands mouse event routing directly to the OS window manager. Any interactive child element placed inside a draggable container MUST have `-webkit-app-region: no-drag` (`.app-no-drag`). If an interactive control or its pseudo-elements/icons lack `app-no-drag`, or if `pointer-events: none` is used inside a drag region, clicks and wheel events are consumed by the OS window manager.

**How to avoid:**
- Restrict `-webkit-app-region: drag` strictly to non-interactive header whitespace.
- Add `.app-no-drag` (`-webkit-app-region: no-drag`) to all buttons, input fields, breadcrumb spans, segmented controls, and badges inside `HeaderBar.ts`.
- Ensure all interactive elements have explicit click hitboxes (`min-w-[32px] min-h-[32px]`) and `cursor-pointer`.
- Maintain strict 84px left padding (`traffic-light-clearance`) to avoid overlapping native macOS traffic light window controls ({ x: 18, y: 18 }).

**Warning signs:**
- Clicking the search input drags the window instead of placing the text cursor.
- Double-clicking the theme button toggles window maximization instead of switching dark/light mode.
- Mouse wheel does not register when hovering within the top 52px of the viewport.

**Phase to address:**
Phase A11Y-01 (Mouse Wheel Scroll Engine & Desktop Accessibility).

---

### Pitfall 5: Flexbox Parent Height Collapse & Missing `min-h-0` Breaking Nested Scroll Containers

**What goes wrong:**
Application lists or grids (`AppGrid`, `BatchWorkbenchView`, `MacosiconsGallery`) fail to scroll; instead, elements expand indefinitely beyond the bottom of the screen, pushing footers and batch bars off-screen, or generating ugly double scrollbars on the root body.

**Why it happens:**
In CSS Flexbox, flex items default to `min-height: auto`. When a column flex container (`flex flex-col`) contains an `overflow-y: auto` child, but any intermediate flex ancestor lacks `min-h-0` (or fixed `height: 100%`), the flex container will NOT constrain its height to the parent viewport. Instead, it expands to fit the full `scrollHeight` of all cards, completely bypassing `overflow-y: auto`.

**How to avoid:**
Enforce strict `min-h-0` and `min-w-0` on every flex container in the DOM hierarchy:
1. `MacShell` root: `w-screen h-screen flex flex-col overflow-hidden`
2. Middle row (`#mac-shell-viewport`): `w-full h-[calc(100vh-52px)] flex flex-row min-h-0 overflow-hidden`
3. `MainViewportRouter`: `flex-1 flex flex-col min-w-0 min-h-0 h-full overflow-hidden`
4. `AppExplorerView` / `BatchWorkbenchView` / `MacosiconsGallery`: `w-full h-full flex flex-col min-h-0 min-w-0 overflow-hidden`
5. Scrollable Viewport: `flex-1 overflow-y-auto min-h-0 relative`

**Warning signs:**
- Page content overflows below the bottom edge of the screen without a scrollbar appearing.
- The `FloatingBatchBar` or bottom action buttons are pushed completely off-screen on screens with 50+ apps.
- `document.body` shows a scrollbar despite `overflow: hidden`.

**Phase to address:**
Phase A11Y-01 (Mouse Wheel Scroll Engine & Desktop Accessibility).

---

### Pitfall 6: CSS `contain: paint` and `overflow: hidden` Clipping Floating Hover Menus and Action Popovers

**What goes wrong:**
Floating action menus, tooltips, popovers (such as Candidate Swap in Batch Workbench, App Pickers in Cloud Gallery, or quick action menus) are abruptly clipped or sliced in half at card boundaries.

**Why it happens:**
1. `tokens.css:177, 188` defines `.doppel-card` and `.doppel-card-interactive` with `contain: paint layout;`.
2. `AppCard.ts:47` explicitly executes `card.style.contain = 'paint layout';`.
3. `AppExplorerView.ts:86` applies `style.contain = 'paint layout';` to `#app-viewport-content`.
4. In CSS, `contain: paint` specifies that no child element can be rendered outside the bounding box of the element (acting like `overflow: hidden`).
5. Any floating tooltip, dropdown menu, or badge positioned partially outside the card boundary gets clipped by the browser compositor.

**How to avoid:**
- Remove `contain: paint` from `.doppel-card`, `.doppel-card-interactive`, and `AppCard`. Use `contain: layout` if layout isolation is needed, but never `paint` on containers that host floating menus or elevated hover states.
- For floating popovers and dropdowns (like candidate swap or app picker), render them as top-level modal overlays (`fixed inset-0 z-50`) appended to `document.body` rather than inline children inside overflow-clipped card containers.
- Add `hover:z-20` on hovered cards so elevated card shadows and hover borders cleanly overlap adjacent sibling cards in the grid.

**Warning signs:**
- Tooltips or action dropdowns appear with the right or bottom side cut off.
- Action menus look clipped when hovering cards on the bottom or right edges of the grid.
- Hover shadows show rectangular hard clipping edges.

**Phase to address:**
Phase A11Y-02 (Contextual Floating Action Menus & Clipping Fixes).

---

### Pitfall 7: Action Button Flex Shrinking & Button Squishing inside 80px Card Containers

**What goes wrong:**
Hover quick-action buttons inside the 80×80 squircle icon container in `AppCard` are squished into narrow distorted ovals (<16px wide), making them illegible, unclickable, and prone to mis-clicks.

**Why it happens:**
In `AppCard.ts:101-141`, 4 action buttons (`w-7 h-7`, 28px width each) with `gap-1.5` are placed in a horizontal flex container inside an 80px squircle box ($4 \times 28\text{px} + 3 \times 6\text{px} = 130\text{px} > 80\text{px}$). Because flex items shrink by default without wrapping, the browser shrinks all buttons down to ~14px wide ovals.

**How to avoid:**
- With Canvas Studio removed, reduce the card hover actions to 2 or 3 core operations:
  1. Search macOSIcons (`travel_explore`)
  2. Restore Factory Icon (`undo` - visible only if custom)
  3. Reveal in Finder (`folder_open`)
- Use a structured 2×2 grid layout (`grid grid-cols-2 gap-1.5 p-2`) or centered action row with `shrink-0` on each button.
- Ensure all button hit targets meet WCAG 2.2 target size guidelines (minimum 28×28px).
- In List Mode, ensure text metadata blocks have `min-w-0 flex-1 truncate` so long app names never push the right-side action strip off-screen.

**Warning signs:**
- Hovering an app card displays compressed, pill-like button distortions.
- Clicking "Search macOSIcons" accidentally triggers "Restore" due to overlapping hitboxes.
- Long application names (e.g. "Visual Studio Code - Insiders.app") wrap awkwardly and displace list items.

**Phase to address:**
Phase A11Y-02 (Contextual Floating Action Menus & Clipping Fixes).

---

### Pitfall 8: Vitest & Pytest Regression Gaps during Subsystem Purge

**What goes wrong:**
Tests pass locally in cached environments but fail during full clean test runs or CI. Removing studio and AI components without cleanly updating integration tests breaks 10+ test files in Vitest and Pytest.

**Why it happens:**
Over 20 test files in `tests/` and `tests/unit/` reference AI generation, studio canvas stores, or customizer tools:
- Pytest: `test_agy_engine.py` (40 tests), `test_lucide_icons.py` (2 tests), `test_studio_server.py` (2 tests).
- Vitest: `agyGeneratorModal.test.ts`, `aiStore.test.ts`, `angleDial.test.ts`, `canvasStore.test.ts`, `canvasToolbar.test.ts`, `gradientEditor.test.ts`, `lucidePickerModal.test.ts`, `squircleCanvas.test.ts`, `studioWorkspace.test.ts`, `exportService.test.ts`, `e2eIntegrationFlows.test.ts`, `rightInspector.test.ts`, `appCard.test.ts`, `mainViewportRouter.test.ts`, `navSidebar.test.ts`, `uiStore.test.ts`, `dockSimulator.test.ts`, `appExplorerView.test.ts`, `batchWorkbenchView.test.ts`, `macosiconsGallery.test.ts`, `iconPreviewModal.test.ts`.

**How to avoid:**
1. Maintain a strict 2-stage verification protocol: run `npm run test` and `pytest` before and after every phase.
2. Delete the 10 deprecated Vitest test files corresponding to deleted Studio/AI components.
3. Update remaining test files (`e2eIntegrationFlows.test.ts`, `rightInspector.test.ts`, `appCard.test.ts`, `mainViewportRouter.test.ts`, `navSidebar.test.ts`, `uiStore.test.ts`, `dockSimulator.test.ts`, `appExplorerView.test.ts`, `batchWorkbenchView.test.ts`, `macosiconsGallery.test.ts`, `iconPreviewModal.test.ts`) to remove references to studio/AI.
4. Delete `tests/test_agy_engine.py` and update `tests/test_lucide_icons.py` and `tests/test_studio_server.py`.
5. Ensure 100% of remaining tests pass with 0 errors.

**Warning signs:**
- Vitest reports `Failed to resolve import "@/stores/canvasStore"`.
- Pytest reports `ModuleNotFoundError: No module named 'core.agy_engine'`.
- Test suite duration spikes due to unhandled promise rejections.

**Phase to address:**
Phase QUAL-01 (Comprehensive Code Review & 100% Test Verification).

---

## Technical Debt Patterns

Shortcuts that seem reasonable during subsystem deletion but create long-term stability and maintenance problems.

| Shortcut | Immediate Benefit | Long-term Cost | When Acceptable |
|---|---|---|---|
| **Leaving stub/noop methods for Studio/AI** | Avoids modifying consumer components | Dead code accumulation, confusing IDE autocompletion, phantom API endpoints | NEVER — completely purge deprecated subsystems |
| **Using `overflow: hidden` everywhere to fix scroll clipping** | Quickly hides scrollbar leaks | Breaks scrolling completely on nested containers, traps content off-screen | NEVER — use explicit flex bounding (`min-h-0`, `flex-1`, `overflow-y: auto`) |
| **Leaving `contain: paint` on interactive cards** | Marginal paint isolation micro-optimization | Clips floating menus, tooltips, and elevated box shadows | Only on non-interactive static leaf elements |
| **Skipping test cleanup by commenting out assertions** | Faster phase completion | Erroneous false positives, untested regressions, dead assertions | NEVER — delete obsolete test files and update assertions cleanly |
| **Hiding scrollbars with `display: none` (`no-scrollbar`) without custom indicator** | Cleaner visual aesthetics | Users have zero visual feedback on scroll position or whether a view is scrollable | Only when custom scroll indicator or clear scrollable affordance is present |

---

## Integration Gotchas

Common mistakes when managing Cocoa, Python sidecar, macOSIcons API, and Electron IPC.

| Integration | Common Mistake | Correct Approach |
|---|---|---|
| **Python Sidecar Routes** | Deleting Python backend route `/api/generate-ai` but leaving frontend calls in `RightInspector` | Simultaneously remove frontend API clients (`aiApi.ts`) and backend handler methods (`mac_icon_studio.py`) |
| **macOS Frameless Window** | Applying `-webkit-app-region: drag` to whole header bar without `.app-no-drag` on buttons | Explicitly apply `.app-no-drag` to every button, input, pill, and breadcrumb |
| **macOS Traffic Lights** | Placing header buttons within the top-left 0–80px zone | Maintain strict 84px left padding (`traffic-light-clearance`) on macOS frameless header |
| **macOSIcons CDN Download** | Fetching `.icns` or preview images without handling offline/abort errors | Wrap API calls in `try/catch` with 10s timeout, LRU disk/memory caching, and user-facing toast feedback |
| **Dock Cache Refresh** | Triggering `killall Dock` on every single batch item injection | Use `refresh=false` during per-item batch loops and fire 1 atomic Dock restart at the end of the batch |

---

## Performance Traps

Patterns that work on small app counts (<20 apps) but degrade as library scale grows (200–800+ apps).

| Trap | Symptoms | Prevention | When It Breaks |
|---|---|---|---|
| **Lenis Global Scroll Interception** | Physical mouse wheel events dropped, trackpad scrolling stutters | Remove Lenis; use native Chromium hardware-accelerated scrolling | Any scrollable list (>15 apps) |
| **Excessive `backdrop-filter: blur()`** | GPU usage >80%, framerate drops to 15–20 fps during scroll | Restrict blur to top-level fixed chrome; use semi-transparent solid fills for cards | >30 visible cards on Retina 4K/5K displays |
| **Unbounded DOM Card Mounting** | Memory leak and laggy scroll on systems with 600+ apps | Optimize card DOM structure, use lightweight squircle SVG masks, lazy load icons (`loading="lazy"`) | >300 installed applications |
| **Synchronous Icon File Reading** | Main thread freeze during batch asset loading | Asynchronous chunking (chunk size 4) via `BatchService.autoMatchApps` | >20 selected apps in batch workbench |

---

## Security Mistakes

Domain-specific security risks in macOS Cocoa injection and Electron architecture.

| Mistake | Risk | Prevention |
|---|---|---|
| **Unsanitized File Drops** | Path traversal or script execution via malformed dropped file paths | Validate file extensions (`.app`, `.icns`, `.png`, `.jpg`) and verify path existence via `os.path.exists` |
| **Unauthenticated Sidecar Endpoints** | Local processes making unauthorized icon injection requests | Enforce bearer token negotiation generated dynamically during sidecar startup handshake |
| **Arbitrary Command Injection in Python Bridge** | Shell escaping bugs when passing app paths to Cocoa helper | Use `subprocess.run(["swift", helper_path, ...])` with argument arrays; NEVER use `shell=True` |

---

## UX Pitfalls

Common user experience mistakes in macOS icon management and desktop ergonomics.

| Pitfall | User Impact | Better Approach |
|---|---|---|
| **Unresponsive Mouse Wheel** | User cannot scroll through apps using mouse wheel, feeling like app is frozen | Native Chromium scrolling with `overflow-y: auto` and proper flex constraints |
| **Clipped Hover Action Menus** | Quick actions or popovers get cut off at card boundaries | Remove `contain: paint` and render popovers via fixed body portal overlays |
| **Crushed Action Buttons** | 4 buttons crammed in 80px squircle shrink to unclickable slivers | Streamline to 2–3 actions with `shrink-0` or structured 2×2 grid with 28×28px minimum hit targets |
| **Missing Batch Progress Indicator** | User has no idea if batch auto-match or injection is progressing or stuck | Real-time progress bar with current app name, matched count, and cancel button |
| **Unexpected Window Dragging** | Clicking a button or search bar accidentally drags the window across the screen | Strict `-webkit-app-region: no-drag` on all interactive controls |

---

## "Looks Done But Isn't" Checklist

Things that appear complete in quick smoke tests but contain critical hidden bugs.

- [ ] **AGY AI Purge:** Verify `core/agy_engine.py` is deleted AND `launchpad_ico.spec` no longer lists `core.agy_engine` in `hiddenimports`.
- [ ] **Pytest 100% Pass:** Verify `pytest` runs with 0 errors, 0 warnings, and 0 missing module references.
- [ ] **TypeScript Build Clean:** Verify `npm run build` and `npx tsc --noEmit` succeed with 0 errors.
- [ ] **Mouse Wheel Scrolling:** Test physical mouse wheel scrolling over App Explorer grid, macOSIcons cloud gallery, Batch Workbench table, and Right Inspector panel.
- [ ] **Header Button Drag Immunity:** Click, double-click, and drag directly on the search input, theme toggle, and dock refresh buttons to verify they never trigger window drag.
- [ ] **Card Hover Action Ergonomics:** Hover over cards in Grid mode and List mode to verify buttons are strictly 28×28px+, non-distorted, and fully clickable.
- [ ] **Candidate Swap Popover:** In Batch Workbench, click "Swap Candidate Match" to verify popover opens above all layers without being clipped by table overflow.
- [ ] **Traffic Light Clearance:** Verify top-left window traffic lights ({ x: 18, y: 18 }) have at least 84px clearance and are not overlapped by sidebar or header elements.

---

## Recovery Strategies

When pitfalls occur despite prevention, how to recover swiftly.

| Pitfall | Recovery Cost | Recovery Steps |
|---|---|---|
| **Broken PyInstaller Build after Engine Deletion** | LOW | Edit `launchpad_ico.spec`, remove `'core.agy_engine'` from `hiddenimports`, and re-run `./scripts/build_app.sh`. |
| **TypeScript Compilation Errors from Dangling Stores** | MEDIUM | Run `npx tsc --noEmit`, identify all files importing `canvasStore` / `aiStore`, and remove unused imports and handlers. |
| **Mouse Wheel Scrolling Blocked in Viewports** | LOW | Remove `motionEngine.init()` from `main.ts`, check parent containers for `min-h-0`, and add `overflow-y: auto`. |
| **Action Popover Clipped by Card Container** | LOW | Remove `contain: paint` from card CSS and mount popover to `document.body` with `fixed inset-0 z-50`. |
| **Pytest Failing on Deleted Subsystems** | LOW | Delete `test_agy_engine.py`, update `test_lucide_icons.py` / `test_studio_server.py`, and run `pytest -v`. |

---

## Pitfall-to-Phase Mapping

How roadmap phases prevent and verify against each pitfall.

| Pitfall | Prevention Phase | Verification |
|---|---|---|
| Dangling backend imports & PyInstaller build failure | Phase PURG-01 | `pytest` passes 100%; `launchpad_ico.spec` builds standalone binary with zero missing imports |
| Dangling frontend store subscriptions & broken routes | Phase PURG-02 & STRM-01 | `npm run build` passes with zero errors; navigation operates smoothly across all 3 views |
| Lenis momentum scroll blocking mouse wheel | Phase A11Y-01 | Physical mouse wheel and trackpad scroll smoothly across all containers and modals |
| Header drag regions swallowing clicks | Phase A11Y-01 | Every button, input, and control in `HeaderBar` responds to click and focus without window drag |
| Flexbox height collapse & missing `min-h-0` | Phase A11Y-01 | Scroll containers constrain height to viewport; no content leaks below window bounds |
| `contain: paint` clipping floating menus | Phase A11Y-02 | Candidate swap popovers, tooltips, and action menus render above cards without clipping |
| Button squishing inside 80px cards | Phase A11Y-02 | Card quick actions render at full 28×28px dimensions without oval distortion or overlap |
| Vitest & Pytest regressions | Phase QUAL-01 | `npm run test` (Vitest) and `pytest` (Pytest) achieve 100% passing test suites |

---

## Sources

- macOS Sequoia Human Interface Guidelines (Window Dragging & Traffic Light Placement)
- Chromium & Electron Issue Tracker: `-webkit-app-region: drag` mouse event interception semantics
- W3C CSS Containment Module Level 2 (`contain: paint` vs stacking context clipping)
- WCAG 2.2 Target Size (Minimum) Level AA (24×24px minimum, 28×28px+ recommended)
- Launchpad Icon Studio Milestone v4.0 code audit and test suite telemetry

---
*Pitfalls research for: Milestone v5.0 Streamlined Icon Manager & Desktop Accessibility Overhaul*  
*Researched: 2026-08-20*
