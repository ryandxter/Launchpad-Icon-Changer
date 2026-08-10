# Phase 2 Plan: Web GUI Studio & AGY AI Engine Redesign

**Phase**: Phase 2 — Web GUI Studio & AGY AI Engine Redesign (`/gsd-ui-phase`)  
**Status**: Executable Plan  
**Target Path**: `.planning/phases/02-web-gui-studio-agy-ai-engine-redesign/02-PLAN.md`  
**Parent Roadmap Phase**: Phase 2 (Roadmap REQ-F04, REQ-F05, REQ-F06)

---

## Executive Overview

Phase 2 replaces the legacy single-file inline HTML string in `mac_icon_studio.py` with a modular, agency-grade web architecture under `web/` (`index.html`, `styles.css`, `app.js`, `playground.js`), expands the **Google Antigravity (AGY) AI Engine** with 6 dynamic aesthetic presets, and implements an interactive **macosicons.com API Playground & Icon Toolkit** proxy server and client suite.

The plan is divided into 4 sequential, highly actionable tasks designed for wave-based parallel execution and verification.

---

## Dependencies & Baseline Infrastructure

- **Phase 1 Baseline**: Core modules `core/bridge.py`, `core/mac_utils.py`, `core/api_client.py`, `core/config.py` are operational with 100% passing unit tests.
- **Design System Specifications**: Enforced by [02-UI-SPEC.md](file:///Users/chiio/VSCode/launchpad-ico/.planning/phases/02-web-gui-studio-agy-ai-engine-redesign/02-UI-SPEC.md) (Dark Space Glassmorphism, `#0B0D14` background, `#161927` glass panels, `#8B5CF6` purple accent, `#06B6D4` cyan glow).
- **HIG Compliance**: SVG superellipse squircle path mask (`r=22.37%` corner curvature ratio), retina 2x scaling (1024x1024 backing store mapped to 512x512 CSS points), native drop shadows.
- **Single "No Blinking" Protocol**: Group icon operations and trigger `killall Dock Finder` once at batch completion.

---

## Detailed Task Breakdown

### Task 1: Web GUI Modular Architecture & Static Assets
- **Target Files**:
  - `web/index.html`
  - `web/styles.css`
  - `web/app.js`
- **Objective**: Create the client-side modular frontend architecture implementing the Dark Space Glassmorphism design system, 3-column dashboard layout, interactive HTML5 512x512 squircle canvas editor, batch selection action toolbar, live macOS Dock preview shelf, and toast notification engine.

#### Step-by-Step Implementation Instructions:
1. **`web/index.html`**:
   - Establish semantic HTML5 structure with Google Fonts (`Plus Jakarta Sans`, `JetBrains Mono`) and WCAG 2.2 AA ARIA region labels (`role="region"`, `role="radiogroup"`, `role="toolbar"`, `aria-live="polite"`).
   - **Header Bar**: App logo, title `"macOS Launchpad & Icon Studio"`, subtitle `"Powered by Google Antigravity (AGY) AI Engine"`, system status badge, batch progress indicator, `"API Playground"` modal launcher button, and single `"Dock Refresh"` pulse button.
   - **3-Column Dashboard Layout (`.dashboard-grid`)**:
     - **Left Column (340px)**: Search input (`#appSearchInput`), filter pills (`All`, `Custom`, `Native`, `Running`), selection action toolbar with `"Select All"`, `"Select All Native"`, and `"Select All Custom"` quick action buttons, selected app counter badge (`"Selected: 0 / 0"`), and scrollable app list container (`#appList`).
     - **Middle Column (Flex 1)**: High-DPI Canvas frame holding `<canvas id="squircleCanvas" width="1024" height="1024">` (displayed at 512x512 CSS points), property control toolbars (dual gradient pickers `#bgColor1`, `#bgColor2`, angle slider `#gradientAngle`, glass shine opacity slider `#glassOpacity`, vector symbol picker `#symbolSelect`, shadow opacity slider `#shadowOpacity`, shadow blur radius slider `#shadowBlur`), and canvas action buttons (`Reset Canvas`, `Export PNG`, `Export ICNS`, `Inject to Selected App`).
     - **Right Column (380px)**: AGY AI Generator container with prompt textarea (`#aiPromptInput`), character counter, 6 preset chips grid (`3D Glassmorphism`, `Cyberpunk Neon`, `Neumorphism`, `Golden Luxury`, `Minimalist Flat`, `Synthwave Sunset`), primary CTA button `"⚡ Generate Icon with AGY AI"`, and Live macOS Dock Preview shelf (`#dockPreviewShelf`) featuring interactive hover magnification.
   - **Toast Notification Container**: Floating toast host element (`#toastContainer`).

2. **`web/styles.css`**:
   - Define CSS custom properties (`:root`) as specified in `02-UI-SPEC.md` (`--bg-space`, `--bg-card`, `--border-glass`, `--accent-purple`, `--accent-cyan`, `--accent-green`, `--font-sans`, `--font-mono`, etc.).
   - Implement **Doppelrand (Double-Bezel)** container styling for cards (`.glass-card-outer` with `backdrop-filter: blur(20px)` and `.glass-card-inner`).
   - Implement responsive 3-column desktop layout (`grid-template-columns: 340px 1fr 380px; gap: 20px;`) collapsing into responsive stacked tabs on viewports under 1024px.
   - Style preset chips with active glow outlines (`0 0 15px rgba(139, 92, 246, 0.4)`), scale transitions, and keyboard focus states (`outline: 2px solid #8B5CF6`).
   - Style Live macOS Dock shelf with translucent frosted glass fill (`rgba(255, 255, 255, 0.12)`), top specular highlight hairline, and spring hover translation (`transform: scale(1.25) translateY(-8px)`).

3. **`web/app.js`**:
   - Implement reactive client state object (`state.apps`, `state.selectedApps`, `state.filter`, `state.searchQuery`, `state.activeCanvas`, `state.aiPrompt`, `state.activePreset`).
   - Implement `drawSquircleCanvas(canvas, spec)` engine:
     - 1024x1024 internal resolution for retina 2x rendering.
     - SVG superellipse squircle clipping mask path (`r=22.37%` corner curvature ratio: `moveTo(0, 512)`, `bezierCurveTo(0, 76.39, 76.39, 0, 512, 0)` scaled to 1024).
     - Linear gradient background rendering with custom angle math.
     - Glass shine arc specular overlay with adjustable opacity.
     - Center vector symbol / emoji text rendering with drop shadow blur and Y-offset.
   - Implement quick selection helpers: `selectAll()`, `selectAllNative()`, `selectAllCustom()`, `deselectAll()`.
   - Implement search filter matcher `getFilteredApps()` supporting text search and status filter pills (`All`, `Custom`, `Native`, `Running`).
   - Implement toast notification engine `showToast(type, message)` (`success`, `warning`, `error`).
   - Implement Dock preview sync `updateDockPreview()` that reflects canvas modifications in real time.
   - Implement REST API client methods (`fetchApps`, `injectIcon`, `restoreIcon`, `refreshDock`, `generateAI`).

---

### Task 2: AGY AI Engine Module & Studio REST API Server
- **Target Files**:
  - `core/agy_engine.py`
  - `mac_icon_studio.py`
- **Objective**: Create the core AGY AI synthesis engine with 6 dynamic aesthetic presets, and refactor `mac_icon_studio.py` to serve static assets from `web/` securely while serving full REST API endpoints.

#### Step-by-Step Implementation Instructions:
1. **`core/agy_engine.py`**:
   - Create `AGYIconEngine` class.
   - Define 6 dynamic aesthetic presets dictionary:
     1. `3D Glassmorphism`: Deep purple (`#4c1d95`) to cyan (`#0891b2`) gradient, glass opacity `0.45`, shine angle `45°`, shadow opacity `0.5`, blur `24px`.
     2. `Cyberpunk Neon`: Vantablack (`#09090b`) to obsidian (`#18181b`) gradient, cyan/magenta neon symbol, glass opacity `0.20`, shadow opacity `0.85`, blur `30px`.
     3. `Neumorphism`: Soft slate (`#1e293b`) to dark blue-gray (`#0f172a`) gradient, subtle white inset shine, glass opacity `0.15`, shadow opacity `0.35`, blur `16px`.
     4. `Golden Luxury`: Metallic dark amber (`#78350f`) to obsidian (`#0f172a`) gradient, polished gold symbol, glass opacity `0.55`, shadow opacity `0.60`, blur `20px`.
     5. `Minimalist Flat`: Dual-tone indigo (`#3730a3`) to violet (`#5b21b6`) gradient, clean white symbol, zero glass shine, crisp shadow opacity `0.25`, blur `8px`.
     6. `Synthwave Sunset`: Magenta (`#be185d`) to deep purple (`#312e81`) gradient, bright yellow/orange grid sun symbol, glass opacity `0.30`, shadow opacity `0.70`, blur `22px`.
   - Implement `generate_icon_spec(prompt, preset_name, app_name=None)`: Parses input prompt and preset, returning a structured design specification payload dictionary (`bgColor1`, `bgColor2`, `angle`, `glassOpacity`, `shineAngle`, `symbol`, `symbolColor`, `shadowOpacity`, `shadowBlur`).
   - Implement `render_icon_png(spec, size=1024)`: Uses Pillow (`PIL.Image`, `PIL.ImageDraw`) to draw squircle superellipse mask, render base gradient, shine arc, symbol text, and return Base64 PNG data URL or binary bytes.

2. **`mac_icon_studio.py` Refactoring**:
   - Update `StudioHandler(BaseHTTPRequestHandler)` to serve static files from `WEB_DIR = os.path.join(os.path.dirname(__file__), "web")`.
   - Implement path traversal security guard:
     ```python
     safe_path = os.path.normpath(os.path.join(WEB_DIR, target_path.lstrip("/")))
     if not safe_path.startswith(WEB_DIR) or not os.path.isfile(safe_path):
         self.send_error(404, "File Not Found")
         return
     ```
   - Set accurate MIME types (`mimetypes.guess_type`) and `Cache-Control: no-cache` headers.
   - Implement API REST endpoints in `do_GET()` and `do_POST()`:
     - `GET /api/apps`: Invokes `core.mac_utils.scan_all_apps()` and returns JSON array.
     - `GET /api/icon`: Streams PNG icon bytes for given `?path=<app_path>`.
     - `POST /api/inject`: Accepts JSON `{ appPath, iconB64, refresh }`, invokes `core.bridge.set_app_icon`.
     - `POST /api/restore`: Accepts JSON `{ appPath, refresh }`, reverts original `.icns`.
     - `POST /api/refresh-dock`: Invokes `core.mac_utils.refresh_mac_cache()` once ("No Blinking").
     - `POST /api/generate-ai`: Accepts `{ prompt, style, appName }`, invokes `AGYIconEngine.generate_icon_spec()`, returns JSON design spec and preview PNG base64.
     - `POST /api/playground/*`: Proxy router delegating to API Playground toolkit handlers (`/mask`, `/generate`, `/convert`, `/removebg`, `/palette`, `/preview`, `/pack`).

---

### Task 3: Interactive API Playground UI & Code Snippet Generator
- **Target Files**:
  - `web/playground.js`
  - `web/index.html` (Playground Modal Section)
- **Objective**: Build an interactive API Playground modal tool matching `macosicons.com` editor endpoints (`/api/v1/search`, `/api/v1/editor/mask`, `/generate`, `/convert`, `/removebg`, `/palette`, `/preview`, `/pack`), providing live request execution, JSON request editor, response payload viewer, and multi-language code snippet generator.

#### Step-by-Step Implementation Instructions:
1. **`web/index.html` Modal Structure**:
   - Add `#playgroundModal` overlay dialog element toggled by the Header `"API Playground"` button.
   - **Modal Header**: Title `"macosicons.com API Playground & Toolkit"`, subtitle, and close button (`x`).
   - **Modal Body Layout**:
     - **Left Sidebar**: List of selectable API endpoints (`Mask Transformer`, `AI Generator`, `Format Converter`, `Remove Background`, `Palette Extractor`, `Dock Previewer`, `Developer Release Kit Pack`).
     - **Right Main Panel**:
       - Language tab bar selector (`cURL`, `JavaScript (fetch)`, `Python (urllib)`).
       - Code snippet block container (`<pre><code id="snippetCode">...</code></pre>`) with `"Copy Snippet"` button.
       - Interactive JSON Request Payload Editor (`<textarea id="jsonRequestEditor">`).
       - Primary Action Button `"⚡ Execute API Request"`.
       - Response Viewer Box (`<div id="responseViewer">`) for JSON output or rendered image preview.

2. **`web/playground.js`**:
   - Define endpoint schema definitions and default JSON payload templates:
     - `/api/playground/mask`: `{ imageB64: "...", maskType: "squircle", scale: 1.0, dropShadow: true }`
     - `/api/playground/generate`: `{ prompt: "...", preset: "Cyberpunk Neon", count: 1 }`
     - `/api/playground/convert`: `{ imageB64: "...", targetFormat: "icns" }`
     - `/api/playground/removebg`: `{ imageB64: "...", tolerance: 15, trimContent: true }`
     - `/api/playground/palette`: `{ imageB64: "...", colorsCount: 5 }`
     - `/api/playground/preview`: `{ imageB64: "...", previewMode: "dock" }`
     - `/api/playground/pack`: `{ imageB64: "...", appName: "MyCustomApp" }`
   - Implement Code Snippet Generator `generateSnippet(endpoint, language, payload)`:
     - `cURL`: Generates formatted `curl -X POST "http://localhost:8999/api/playground/..." -H "Content-Type: application/json" -d '...'`.
     - `JavaScript`: Generates `fetch('/api/playground/...', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload, null, 2) })`.
     - `Python`: Generates `import urllib.request, json\nreq = urllib.request.Request(...)` code block.
   - Implement live execution handler: Sends POST request to the selected `/api/playground/*` endpoint, handles loading state, renders JSON responses or base64 image outputs in `#responseViewer`.
   - Add clipboard copy utility with toast notification feedback.

---

### Task 4: Pytest & Playwright Test Suite Infrastructure
- **Target Files**:
  - `tests/test_studio_server.py`
  - `tests/test_agy_engine.py`
  - `tests/test_gui_playwright.py`
- **Objective**: Implement automated unit and integration tests with pytest, along with headless browser E2E test scripts with Playwright to validate static asset delivery, security path traversal blocking, REST API endpoints, AGY engine preset generation, and web UI interactivity.

#### Step-by-Step Implementation Instructions:
1. **`tests/test_studio_server.py`**:
   - `test_serve_static_index_html()`: Asserts `GET /` returns `200 OK` with `Content-Type: text/html`.
   - `test_serve_static_css_and_js()`: Asserts `GET /styles.css`, `GET /app.js`, `GET /playground.js` return `200 OK` with correct MIME types.
   - `test_prevent_path_traversal()`: Sends `GET /../../core/config.py` and `GET /%2e%2e/` asserting `404 Not Found` or `403 Forbidden`.
   - `test_api_get_apps()`: Mocks `core.mac_utils.scan_all_apps()` and asserts `GET /api/apps` returns valid JSON array of apps.
   - `test_api_inject_single_and_batch()`: Mocks `core.bridge.set_app_icon()` and asserts `POST /api/inject` succeeds for single and array app paths.
   - `test_api_restore_endpoint()`: Mocks `core.bridge.set_app_icon()` and asserts `POST /api/restore` succeeds.
   - `test_api_refresh_dock_single_pulse()`: Mocks `core.mac_utils.refresh_mac_cache()` and asserts `POST /api/refresh-dock` triggers single pulse execution.
   - `test_api_generate_ai()`: Mocks `AGYIconEngine` and asserts `POST /api/generate-ai` returns JSON spec and preview PNG.
   - `test_api_playground_endpoints()`: Asserts proxy endpoints (`/mask`, `/generate`, `/convert`, `/removebg`, `/palette`, `/preview`, `/pack`) handle requests cleanly and return expected JSON structures.

2. **`tests/test_agy_engine.py`**:
   - `test_agy_preset_prompt_formatting()`: Verifies all 6 aesthetic preset chips (`3D Glassmorphism`, `Cyberpunk Neon`, `Neumorphism`, `Golden Luxury`, `Minimalist Flat`, `Synthwave Sunset`) generate valid prompt modifiers and specs.
   - `test_generate_icon_spec_output_keys()`: Verifies generated spec contains all required Canvas 2D keys (`bgColor1`, `bgColor2`, `angle`, `glassOpacity`, `shineAngle`, `symbol`, `symbolColor`, `shadowOpacity`, `shadowBlur`).
   - `test_render_icon_png_buffer()`: Verifies PNG output generator creates valid, non-empty PNG binary image bytes.

3. **`tests/test_gui_playwright.py`**:
   - Set up Playwright test fixture targeting the running `mac_icon_studio.py` web server.
   - `test_dashboard_3_column_layout_visibility()`: Verifies `.left-column`, `.middle-column`, and `.right-column` are visible on desktop viewports (1280px+).
   - `test_quick_selection_action_buttons()`: Verifies clicking `Select All Native` and `Select All Custom` updates app checkboxes and counter badge.
   - `test_preset_chip_click_updates_prompt()`: Verifies clicking a preset chip updates the AGY AI prompt textarea and active preset chip UI.
   - `test_canvas_element_resolution()`: Verifies squircle canvas element exists and possesses high-DPI width/height attributes (1024x1024).
   - `test_playground_modal_and_snippet_tab_switch()`: Verifies opening `#playgroundModal`, selecting endpoint, and switching language tabs (`cURL`, `JavaScript`, `Python`) updates the code snippet block dynamically.

---

## Verification & Validation Execution Plan

```bash
# 1. Verify Python syntax and compilation
python3 -m py_compile mac_icon_studio.py core/agy_engine.py

# 2. Run backend & API Pytest test suite
pytest tests/test_studio_server.py tests/test_agy_engine.py -v

# 3. Run Playwright E2E Web GUI test suite
pytest tests/test_gui_playwright.py -v

# 4. Security Inspection Audit
grep -rn "shell=True" mac_icon_studio.py core/
grep -rn "ssl.CERT_NONE" mac_icon_studio.py core/
```

---

## Final Acceptance Checklist

- [ ] `web/index.html`, `web/styles.css`, `web/app.js`, `web/playground.js` created and modularized under `web/`.
- [ ] Dark Space Glassmorphism aesthetic `#0B0D14` background, `#161927` glass cards, `#8B5CF6` purple accent, `#06B6D4` cyan glow implemented.
- [ ] 3-Column Studio Dashboard layout rendered cleanly.
- [ ] HTML5 Canvas 2D engine with SVG superellipse squircle path mask (`r=22.37%`) and 2x retina scaling operational.
- [ ] Selection toolbar quick buttons (`Select All`, `Select All Native`, `Select All Custom`) functioning.
- [ ] `core/agy_engine.py` created with 6 aesthetic presets and spec generator.
- [ ] `mac_icon_studio.py` refactored with static file server, path traversal guards, and complete REST API routes (`/api/apps`, `/api/inject`, `/api/restore`, `/api/refresh-dock`, `/api/generate-ai`, `/api/playground/*`).
- [ ] `web/playground.js` and `#playgroundModal` implemented with interactive request execution and dynamic cURL/JS/Python snippet generator.
- [ ] Pytest and Playwright test suites built in `tests/` and passing 100%.
- [ ] Single "No Blinking" Dock refresh batching protocol verified.
