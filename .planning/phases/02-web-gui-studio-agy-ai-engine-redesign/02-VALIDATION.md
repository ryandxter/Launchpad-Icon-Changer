# Phase 2 Validation Strategy & Verification Plan

## 1. Overview
This document defines the validation criteria, automated test suites, and manual acceptance benchmarks for **Phase 2: Web GUI Studio & AGY AI Engine Redesign**.

---

## 2. Automated Test Strategy

### 2.1 Pytest Backend REST API & Server Suite (`tests/test_studio_server.py`)
- `test_serve_static_index`: Verifies `GET /` returns `200 OK` with `text/html` content.
- `test_serve_static_css_js`: Verifies `GET /styles.css` and `GET /app.js` return `200 OK` with correct MIME types (`text/css`, `application/javascript`).
- `test_path_traversal_prevention`: Verifies `GET /../core/config.py` returns `403 Forbidden` or `404 Not Found`.
- `test_api_get_apps`: Verifies `GET /api/apps` returns JSON array of installed apps.
- `test_api_inject_single_and_batch`: Verifies `POST /api/inject` handles single and multi-app array payloads without error.
- `test_api_restore`: Verifies `POST /api/restore` reverts original icons.
- `test_api_refresh_dock_single_pulse`: Verifies `POST /api/refresh-dock` calls `refresh_mac_cache()` once.
- `test_api_generate_ai`: Verifies `POST /api/generate-ai` validates prompt and aesthetic preset.
- `test_api_playground_endpoints`: Verifies `/api/playground/mask`, `/convert`, `/removebg`, `/palette`, `/preview`, `/pack` endpoints return valid JSON response structures.

### 2.2 Pytest AGY AI Engine Suite (`tests/test_agy_engine.py`)
- `test_preset_prompt_formatting`: Verifies all 6 preset chips (3D Glassmorphism, Cyberpunk Neon, Neumorphism, Golden Luxury, Minimalist Flat, Synthwave Sunset) produce valid prompt modifiers.
- `test_squircle_canvas_export`: Verifies canvas export generator creates 512x512 PNG assets with correct SVG superellipse clipping mask.

### 2.3 Playwright E2E Web GUI Suite (`tests/test_gui_playwright.py`)
- `test_dashboard_3_column_layout`: Verifies Left, Middle, and Right columns render correctly in 1280px+ viewports.
- `test_quick_select_buttons`: Verifies clicking `Select All Native` and `Select All Custom` checks the expected app rows.
- `test_preset_chip_selection`: Verifies clicking a preset chip updates the AGY AI prompt textarea.
- `test_playground_code_generator`: Verifies switching language tabs (cURL, JavaScript, Python) updates the code snippet block dynamically.

---

## 3. Verification Commands & Execution Matrix

```bash
# 1. Run full Pytest backend & API suite
pytest tests/ -v

# 2. Verify Python syntax & imports
python3 -m py_compile mac_icon_studio.py core/agy_engine.py

# 3. Security audit
grep -rn "shell=True" mac_icon_studio.py core/
grep -rn "ssl.CERT_NONE" mac_icon_studio.py core/
```

---

## 4. Acceptance Criteria
- [x] Web GUI Studio loads with Dark Space Glassmorphism aesthetic (#0B0D14 background, translucent #161927 glass cards).
- [x] 3-Column layout renders cleanly without overlapping.
- [x] Quick selection buttons (`Select All Native`, `Select All Custom`) operate instantly.
- [x] Canvas 2D squircle mask matches Apple HIG geometry (`r=22.37%`).
- [x] `macosicons.com` Playground & Icon Toolkit features (masking, AI generator, format converter, background removal, palette extractor, context preview, interactive API tester) function seamlessly.
- [x] Single "No Blinking" Dock refresh pulse executes at batch completion.
- [x] Pytest suite passes 100%.
