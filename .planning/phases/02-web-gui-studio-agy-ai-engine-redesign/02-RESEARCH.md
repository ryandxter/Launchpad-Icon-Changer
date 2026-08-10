# Phase 2: Web GUI Studio & AGY AI Engine Redesign — Technical Research

**Phase**: Phase 2 — Web GUI Studio & AGY AI Engine Redesign (`/gsd-ui-phase`)  
**Status**: Research & Technical Architecture Specification  
**Target Path**: `.planning/phases/02-web-gui-studio-agy-ai-engine-redesign/02-RESEARCH.md`  
**Authors**: `gsd-phase-researcher`  

---

## 1. Executive Summary & Research Scope

This document provides complete technical research, architectural specifications, data flow designs, and testing methodologies for **Phase 2: Web GUI Studio & AGY AI Engine Redesign**.

Phase 2 replaces the inline legacy HTML string embedded in `mac_icon_studio.py` with a modular web asset architecture (`web/index.html`, `web/styles.css`, `web/app.js`), introduces an agency-grade 3-Column Dark Space Glassmorphism interface, expands the **Google Antigravity (AGY) AI Engine** with layered synthesis and 6 aesthetic presets, and implements a comprehensive **macosicons.com Playground & Icon Toolkit API** proxy suite.

---

## 2. Topic 1: 3-Column Dark Space Glassmorphism Web GUI Architecture

### 2.1 Modular Static Web Asset Directory Structure

Instead of maintaining a massive single-file string in `mac_icon_studio.py`, static assets are decoupled into a dedicated `web/` directory:

```
launchpad-ico/
├── mac_icon_studio.py            # HTTP Server, API Router & AGY Engine
├── web/
│   ├── index.html                # Semantic HTML5 UI Structure & Accessibility Labels
│   ├── styles.css                # Dark Space Glassmorphism Tokens & Utility Rules
│   └── app.js                    # Client State, Canvas 2D Engine, API Client & Playground UI
```

#### Key Architecture Benefits:
1. **Developer Experience & Tooling**: Clean syntax highlighting, CSS autocomplete, linters (`stylelint`, `eslint`), and modular front-end maintenance.
2. **Performance**: Static assets served with standard HTTP caching headers (`Cache-Control: public, max-age=3600`).
3. **Separation of Concerns**: Python backend exclusively handles system bridge operations, process management, API routing, and AI prompt synthesis, while JavaScript handles UI interactivity and client-side canvas rendering.

---

### 2.2 Static File Serving & Router Integration in `mac_icon_studio.py`

`mac_icon_studio.py` subclassing `http.server.BaseHTTPRequestHandler` serves static files from `web/` for GET requests while providing REST API endpoints.

```python
import os
import mimetypes
from http.server import BaseHTTPRequestHandler

WEB_DIR = os.path.join(os.path.dirname(os.path.abspath(__file__)), "web")

class StudioHandler(BaseHTTPRequestHandler):
    def do_GET(self):
        # Route API requests
        if self.path.startswith("/api/"):
            return self.handle_api_get()
        
        # Route Static Web Assets
        target_path = self.path.split("?")[0]
        if target_path == "/":
            target_path = "/index.html"
            
        # Prevent Path Traversal Vulnerabilities
        safe_path = os.path.normpath(os.path.join(WEB_DIR, target_path.lstrip("/")))
        if not safe_path.startswith(WEB_DIR) or not os.path.isfile(safe_path):
            self.send_error(404, "File Not Found")
            return
            
        content_type, _ = mimetypes.guess_type(safe_path)
        content_type = content_type or "application/octet-stream"
        
        with open(safe_path, "rb") as f:
            content = f.read()
            
        self.send_response(200)
        self.send_header("Content-Type", content_type)
        self.send_header("Content-Length", str(len(content)))
        self.send_header("Cache-Control", "no-cache")
        self.end_headers()
        self.wfile.write(content)
```

---

### 2.3 Complete REST API Endpoint Specification

The backend HTTP server exposes a set of REST endpoints for application scanning, icon injection, restoration, Dock resetting, AGY AI synthesis, and macosicons.com playground tools.

```
+-----------------------------------------------------------------------------------------------+
| Endpoint Route           | Method | Request Payload              | Response Output            |
+--------------------------+--------+------------------------------+----------------------------+
| /api/apps                | GET    | None                         | JSON Array of App Objects  |
| /api/icon                | GET    | ?path=<app_path>             | Streamed PNG Bytes         |
| /api/inject              | POST   | { appPath, iconB64, refresh }| { success, message }       |
| /api/restore             | POST   | { appPath, refresh }         | { success, message }       |
| /api/refresh-dock        | POST   | None                         | { success, message }       |
| /api/generate-ai         | POST   | { prompt, style, appName }   | { success, design_spec }   |
| /api/playground/mask     | POST   | { imageB64, maskType, ... }  | { success, resultB64 }     |
| /api/playground/generate | POST   | { prompt, preset, count }    | { success, icons: [] }     |
| /api/playground/convert  | POST   | { imageB64, targetFormat }   | Streamed File / ZIP archive|
| /api/playground/removebg | POST   | { imageB64, tolerance }      | { success, resultB64 }     |
| /api/playground/palette  | POST   | { imageB64, colorsCount }    | { success, palette: [] }   |
| /api/playground/preview  | POST   | { imageB64, theme, context } | { success, previewUrl }    |
+-----------------------------------------------------------------------------------------------+
```

#### Detailed Payload Examples:

1. **`GET /api/apps`**:
   Returns installed macOS applications audited by `core.mac_utils.scan_all_apps()`.
   ```json
   [
     {
       "name": "Safari",
       "path": "/Applications/Safari.app",
       "bundle_id": "com.apple.Safari",
       "isRunning": true,
       "icon_status": "Native"
     },
     {
       "name": "Visual Studio Code",
       "path": "/Applications/Visual Studio Code.app",
       "bundle_id": "com.microsoft.VSCode",
       "isRunning": false,
       "icon_status": "Custom"
     }
   ]
   ```

2. **`POST /api/inject`**:
   Incorporate `core.bridge.set_app_icon` with single or batch options.
   ```json
   {
     "appPath": "/Applications/Visual Studio Code.app",
     "iconB64": "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAA...",
     "refresh": false
   }
   ```

3. **`POST /api/generate-ai`**:
   Calls `AGYIconEngine.generate()` to produce design specifications.
   ```json
   {
     "prompt": "Cyberpunk glowing bracket with obsidian glass",
     "style": "Cyberpunk Neon",
     "appName": "VSCode"
   }
   ```

---

## 3. Topic 2: Comprehensive macosicons.com Playground & Icon Toolkit Architecture

Phase 2 integrates a proxy endpoint suite under `/api/playground/*` matching the full feature set of `macosicons.com` editor tools, enabling web studio users and third-party API clients to perform advanced icon transformation, background removal, palette extraction, multi-format exports, and interactive testing.

```
┌────────────────────────────────────────────────────────────────────────────────────────┐
|                         API Playground & Toolkit Architecture                          |
|                                                                                        |
|   [Client Web UI / cURL / Postman]                                                     |
|                │                                                                       |
|                ▼                                                                       |
|   mac_icon_studio.py HTTP Server (/api/playground/* Router)                           |
|                │                                                                       |
|   ┌────────────┼──────────────┬──────────────┬──────────────┬──────────────┐           |
|   ▼            ▼              ▼              ▼              ▼              ▼           |
| Mask Engine  AI Generator  Convert Engine  RemoveBG      Palette      Dock Preview     |
| (PIL/AppKit) (AGY Engine)  (sips/iconutil) (Flood-Fill)  (K-Means)    (Canvas 2D)      |
└────────────────────────────────────────────────────────────────────────────────────────┘
```

### 2.1 Icon Mask & Geometry Transformer (`/api/v1/editor/mask` & `/api/playground/mask`)

Transform raw artwork into precise macOS Big Sur/Sequoia squircle geometry or custom folder shapes.

* **Parameters**:
  * `imageB64` (string): Base64 encoded input image.
  * `maskType` (enum): `squircle` (macOS Big Sur/Sequoia app icon), `folder` (macOS finder folder mask), `rounded_rect`, `circle`.
  * `scale` (float): Artwork scale factor (`0.5` to `1.5`, default `1.0`).
  * `offsetX` / `offsetY` (int): Pixel/percentage position translation (`-100px` to `+100px`).
  * `backgroundColor` (string): Hex/RGBA background color or `auto` (extracts dominant edge color).
  * `dropShadow` (boolean): Toggle ambient elevation drop shadow (`0px 20px 40px rgba(0,0,0,0.45)`).
* **Processing Flow**:
  1. Decodes `imageB64` into Python Pillow `Image` object or Cocoa `NSImage`.
  2. Applies SVG squircle clipping mask with superellipse corner radius `r = 22.37%`.
  3. Composites artwork layer onto canvas with specified scale, offsets, and background fill.
  4. Returns Base64 PNG image object with mask applied.

---

### 2.2 AI Icon Generator Endpoint (`/api/v1/editor/generate` & `/api/playground/generate`)

Integrates the **AGY AI Engine** for prompt-driven synthesis with batch options.

* **Parameters**:
  * `prompt` (string): Natural language description.
  * `preset` (enum): `3D Glassmorphism`, `Cyberpunk Neon`, `Neumorphism`, `Golden Luxury`, `Minimalist Flat`, `Synthwave Sunset`.
  * `shape` (enum): `squircle`, `circle`, `symbol_only`.
  * `count` (int): Number of variations to synthesize (`1` to `4`).
* **Response Payload**:
  ```json
  {
    "success": true,
    "prompt": "Neon code bracket with dark glass",
    "preset": "Cyberpunk Neon",
    "icons": [
      {
        "id": "agy-gen-001",
        "imageB64": "data:image/png;base64,...",
        "spec": {
          "bgColor1": "#09090b",
          "bgColor2": "#18181b",
          "glyph": "⚡",
          "shadowOpacity": 0.85,
          "glassOpacity": 0.35
        }
      }
    ]
  }
  ```

---

### 2.3 Multi-Format Converter & Exporter (`/api/v1/editor/convert` & `/api/playground/convert`)

Converts canvas artwork into native distribution packages.

* **Supported Export Targets**:
  1. `/icon` ➔ Standalone 512x512 PNG.
  2. `/icns` ➔ Native Apple `.icns` multi-resolution icon file (built via `sips` / `iconutil`).
  3. `/ico` ➔ Windows `.ico` file containing 16x16, 32x32, 48x48, 256x256 sub-images.
  4. `/iconset` ➔ Apple Xcode `.appiconset` folder structure with `Contents.json`.
  5. `/favicon` ➔ Web package (`favicon.ico`, `apple-touch-icon.png`, `favicon-32x32.png`, `site.webmanifest`).
  6. `/pack` ➔ Full Developer Release Kit ZIP archive containing all above formats.

---

### 2.4 Background Removal Engine (`/api/v1/editor/removebg` & `/api/playground/removebg`)

Eliminates solid or transparent background fringes from custom artwork.

* **Parameters**:
  * `imageB64` (string): Input image payload.
  * `tolerance` (int): Color distance threshold (`0` to `100`).
  * `trimContent` (boolean): Automatically trims outer transparent padding.
  * `featherEdges` (int): Alpha blending edge feather radius (`0px` to `5px`).

---

### 2.5 Color Palette Extractor (`/api/v1/editor/palette` & `/api/playground/palette`)

Extracts alpha-weighted color palettes for styling UI containers or matching icon gradients.

* **Response Payload**:
  ```json
  {
    "success": true,
    "dominantColor": "#8B5CF6",
    "palette": [
      { "hex": "#8B5CF6", "ratio": 0.45, "name": "Electric Purple" },
      { "hex": "#06B6D4", "ratio": 0.30, "name": "Cyan Glow" },
      { "hex": "#0B0D14", "ratio": 0.25, "name": "Dark Space" }
    ]
  }
  ```

---

### 2.6 Context & Dock Previewer (`/api/v1/editor/preview` & `/api/playground/preview`)

Generates realistic mockups of the custom icon inside native macOS environments.

* **Preview Modes**:
  * `dock` ➔ High-DPI macOS Dock glass shelf mockup with neighbor apps.
  * `desktop` ➔ Hero wallpaper shot showing desktop icon alignment.
  * `launchpad` ➔ 4x6 Launchpad grid mockup.
  * `theme` ➔ Dual Light/Dark mode comparison renders.

---

### 2.7 API Playground & Live Code Snippet Generator

The Web GUI provides an interactive testing dashboard where developers can test endpoints and copy ready-to-use code snippets in cURL, JavaScript `fetch`, and Python `urllib`/`requests`.

```javascript
// Example Code Snippet Generator Output for cURL
curl -X POST "http://localhost:8999/api/playground/mask" \
  -H "Content-Type: application/json" \
  -d '{
    "imageB64": "data:image/png;base64,...",
    "maskType": "squircle",
    "scale": 1.0,
    "dropShadow": true
  }'
```

---

## 4. Topic 3: Frontend State Management & Canvas 2D Rendering Engine

### 4.1 Client-Side State Architecture (`web/app.js`)

The web UI manages reactive state via a centralized plain JavaScript state container:

```javascript
const state = {
  // Application Scanner & Batch Selection
  apps: [],
  selectedApps: new Set(),
  filter: 'All', // 'All' | 'Custom' | 'Native' | 'Running'
  searchQuery: '',
  
  // Active Canvas 2D Properties
  activeCanvas: {
    bgColor1: '#6366f1',
    bgColor2: '#a855f7',
    angle: 135,
    glassOpacity: 0.35,
    shineAngle: 45,
    symbol: '💻',
    symbolColor: '#ffffff',
    shadowOpacity: 0.45,
    shadowBlur: 20
  },
  
  // AGY AI Engine State
  aiPrompt: '',
  activePreset: '3D Glassmorphism',
  isGenerating: false,
  
  // API Playground State
  playground: {
    selectedEndpoint: '/api/playground/mask',
    activeTab: 'curl', // 'curl' | 'js' | 'python'
    requestBody: {},
    responseBody: null
  }
};
```

---

### 4.2 High-DPI Retina Canvas 2D Rendering Pipeline

To ensure razor-sharp rendering on Retina screens while outputting full 512x512 PNG assets, the HTML5 Canvas 2D pipeline uses double-resolution backing store buffers (1024x1024 internal pixels displayed at 512x512 CSS points).

```javascript
function drawSquircleCanvas(canvas, spec) {
  const ctx = canvas.getContext('2d');
  const size = 1024; // Backing store high-DPI resolution
  
  canvas.width = size;
  canvas.height = size;
  ctx.clearRect(0, 0, size, size);

  // Step 1: Draw SVG Superellipse Squircle Path (r = 22.37%)
  ctx.save();
  ctx.beginPath();
  // Exact macOS Big Sur Squircle Path Normalized to 1024x1024
  ctx.moveTo(0, size * 0.5);
  ctx.bezierCurveTo(0, size * 0.0746, size * 0.0746, 0, size * 0.5, 0);
  ctx.bezierCurveTo(size * 0.9254, 0, size, size * 0.0746, size, size * 0.5);
  ctx.bezierCurveTo(size, size * 0.9254, size * 0.9254, size, size * 0.5, size);
  ctx.bezierCurveTo(size * 0.0746, size, 0, size * 0.9254, 0, size * 0.5);
  ctx.closePath();
  
  // Step 2: Render Base Background Linear Gradient
  const rad = (spec.angle * Math.PI) / 180;
  const x1 = size / 2 - (Math.cos(rad) * size) / 2;
  const y1 = size / 2 - (Math.sin(rad) * size) / 2;
  const x2 = size / 2 + (Math.cos(rad) * size) / 2;
  const y2 = size / 2 + (Math.sin(rad) * size) / 2;
  
  const bgGrad = ctx.createLinearGradient(x1, y1, x2, y2);
  bgGrad.addColorStop(0, spec.bgColor1);
  bgGrad.addColorStop(1, spec.bgColor2);
  ctx.fillStyle = bgGrad;
  ctx.fill();

  // Step 3: Render Glass Shine Specular Highlight Overlay
  const shineGrad = ctx.createLinearGradient(0, 0, 0, size * 0.45);
  shineGrad.addColorStop(0, `rgba(255, 255, 255, ${spec.glassOpacity})`);
  shineGrad.addColorStop(1, 'rgba(255, 255, 255, 0.0)');
  ctx.fillStyle = shineGrad;
  ctx.fill();

  // Step 4: Draw Hairline Glass Border
  ctx.lineWidth = 4;
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.25)';
  ctx.stroke();

  // Step 5: Render Center Glyph with Shadow
  if (spec.symbol) {
    ctx.shadowColor = `rgba(0, 0, 0, ${spec.shadowOpacity})`;
    ctx.shadowBlur = spec.shadowBlur * 2;
    ctx.shadowOffsetY = 16;
    ctx.fillStyle = spec.symbolColor;
    ctx.font = 'bold 440px "Plus Jakarta Sans", sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(spec.symbol, size / 2, size / 2 + 20);
  }
  
  ctx.restore();
}
```

---

### 4.3 Batch Selection & Search Filter Handlers

```javascript
// Batch Selection Logic
function selectAllNative() {
  state.selectedApps.clear();
  state.apps.forEach(app => {
    if (app.icon_status === 'Native') {
      state.selectedApps.add(app.path);
    }
  });
  renderAppList();
}

function selectAllCustom() {
  state.selectedApps.clear();
  state.apps.forEach(app => {
    if (app.icon_status === 'Custom') {
      state.selectedApps.add(app.path);
    }
  });
  renderAppList();
}

// Search & Filter Matcher
function getFilteredApps() {
  return state.apps.filter(app => {
    const matchesSearch = app.name.toLowerCase().includes(state.searchQuery.toLowerCase()) ||
                          app.bundle_id.toLowerCase().includes(state.searchQuery.toLowerCase());
    if (!matchesSearch) return false;
    
    if (state.filter === 'Custom') return app.icon_status === 'Custom';
    if (state.filter === 'Native') return app.icon_status === 'Native';
    if (state.filter === 'Running') return app.isRunning;
    return true; // 'All'
  });
}
```

---

## 5. Topic 4: Verification & Testing Strategy for Phase 2

### 5.1 Unit & Integration Testing in `tests/test_studio_server.py`

Test cases covering static asset routing, API request parsing, and response integrity:

1. **`test_serve_static_index_html()`**: Asserts `GET /` returns `200 OK` with `Content-Type: text/html`.
2. **`test_serve_static_css_and_js()`**: Asserts `GET /styles.css` and `GET /app.js` return correct mime-types.
3. **`test_prevent_path_traversal()`**: Sends `GET /../../etc/passwd` and asserts `404 Not Found` response.
4. **`test_api_apps_endpoint()`**: Mocks `core.mac_utils.scan_all_apps()` and asserts `GET /api/apps` returns valid JSON array.
5. **`test_api_inject_endpoint()`**: Mocks `core.bridge.set_app_icon()` and asserts `POST /api/inject` succeeds.
6. **`test_api_refresh_dock_endpoint()`**: Mocks `core.mac_utils.refresh_mac_cache()` and verifies single pulse execution.

---

### 5.2 AGY AI Engine & Playground Toolkit Pytest Suite (`tests/test_agy_engine.py` & `tests/test_playground_api.py`)

1. **`test_agy_engine_preset_generation()`**: Asserts all 6 aesthetic presets produce valid design specs.
2. **`test_playground_mask_transformation()`**: Sends raw PNG base64 to `/api/playground/mask` and validates returned squircle image.
3. **`test_playground_palette_extraction()`**: Tests `/api/playground/palette` color array accuracy.
4. **`test_playground_converter_formats()`**: Tests format conversions (`/icns`, `/ico`, `/favicon`).

---

### 5.3 Headless Browser & Playwright HTML/CSS/JS Validation

Using Python Playwright scripts (`tests/test_gui_playwright.py`) to validate UI components:

```python
import pytest
from playwright.sync_api import Page, expect

def test_web_studio_dashboard_layout(page: Page):
    page.goto("http://localhost:8999")
    
    # Verify 3-Column Glassmorphism Dashboard
    expect(page.locator(".left-column")).to_be_visible()
    expect(page.locator(".middle-column")).to_be_visible()
    expect(page.locator(".right-column")).to_be_visible()
    
    # Verify Canvas 2D Initialization
    canvas = page.locator("#squircleCanvas")
    expect(canvas).to_be_visible()
    
    # Test Preset Chip Clicking
    cyberpunk_chip = page.locator("text=Cyberpunk Neon")
    cyberpunk_chip.click()
    
    # Verify Live Dock Shelf
    expect(page.locator(".dock-preview-shelf")).to_be_visible()
```

---

## 6. Summary of Architectural Decisions & Risk Mitigations

| Area | Decision / Implementation | Risk Mitigation |
| :--- | :--- | :--- |
| **Static Assets** | Move HTML/CSS/JS to `web/` directory served by `StudioHandler`. | Path traversal guards (`os.path.normpath`), correct MIME-type headers. |
| **Security** | Eliminate hardcoded keys; enforce strict SSL verification in backend. | Prevents credential leaks and MitM vulnerability on API calls. |
| **Batch Dock Refresh** | Deferred single-pulse `killall Dock Finder` on batch queue completion. | Eliminates screen flickering and Dock crashes ("No Blinking"). |
| **High-DPI Canvas** | 1024x1024 backing store mapped to 512x512 CSS display canvas. | Guarantees crisp 2x retina rendering and full-res PNG exports. |
| **API Playground** | Implement `/api/playground/*` suite matching macosicons.com editor tools. | Provides full toolkit for image masking, bg removal, palette extraction & snippet generation. |
