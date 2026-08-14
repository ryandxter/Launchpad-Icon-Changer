# GSD Forensic Investigation Report

**Investigation Date:** 2026-08-15 01:20:00+07:00  
**Investigator:** Antigravity AI  
**Subject:** UI Visual Clutter / Dual DOM Collision & Legacy Script Interference

---

## 1. Problem Statement
The user reported: *"kenapa tampilan masih sangat berantakan? tolong segera perbaiki!"* with visual layout clutter and degradation observed in the running application.

---

## 2. Evidence Gathered

### Anomaly 1: Dual DOM Architecture in `web/index.html`
- **File:** [`web/index.html`](file:///Users/chiio/VSCode/launchpad-ico/web/index.html)
- **Evidence:** `web/index.html` contained 470+ lines of static legacy HTML DOM (`.app-container`, `.header-bar`, `.dashboard-layout`, `.column.left-column`, etc.) inherited from earlier milestones.
- **Root Cause:** When `web/src/main.ts` mounted its modern TypeScript 3-Column Studio Workbench directly into `document.body`, the static DOM was merely hidden with `display: none` on `.app-container` instead of being cleanly replaced.

### Anomaly 2: Concurrent Legacy Script Execution (`app.js` & `playground.js`)
- **File:** [`web/index.html`](file:///Users/chiio/VSCode/launchpad-ico/web/index.html#L491-L494)
- **Evidence:** Lines 491–494 included both the modern entry `<script type="module" src="/src/main.ts"></script>` and legacy scripts `<script src="app.js"></script>` and `<script src="playground.js"></script>`.
- **Root Cause:** `app.js` and `playground.js` executed `DOMContentLoaded` event handlers in parallel with `main.ts`, attempting to bind listeners to overlapping element IDs (`#icon-canvas`, `#status-pill`, `#filter-pills`), triggering double canvas rendering cycles and conflicting DOM mutations.

### Anomaly 3: Legacy CSS Rule Cascade Conflict (`styles.css`)
- **File:** [`web/styles.css`](file:///Users/chiio/VSCode/launchpad-ico/web/styles.css)
- **Evidence:** `<link rel="stylesheet" href="styles.css">` was included in the `<head>` of `web/index.html`.
- **Root Cause:** Global CSS selectors in `styles.css` (e.g. `body`, `button`, `input`, `select`, `.app-container`, `.card`) competed with Tailwind CSS v4 design tokens (`@theme`, `theme.css`, `tokens.css`), resulting in incorrect paddings, border radii, and visual anomalies.

### Anomaly 4: Pytest Static DOM Assertions in `test_gui_playwright.py`
- **File:** [`tests/test_gui_playwright.py`](file:///Users/chiio/VSCode/launchpad-ico/tests/test_gui_playwright.py)
- **Evidence:** Test suite statically parsed raw `index.html` strings looking for legacy IDs from Phase 1.
- **Root Cause:** Prevented previous agents from stripping out legacy static HTML from `web/index.html`.

---

## 3. Diagnostic Summary & Classification

| Anomaly Type | Severity | Impact |
|---|---|---|
| Dual DOM Collision | **High** | Two conflicting layout trees active in DOM |
| Duplicate Script Execution | **High** | `app.js` racing against `main.ts` event loop |
| CSS Cascade Override | **Medium** | `styles.css` overriding Tailwind v4 tokens |
| Stale Test Contract | **Medium** | Static parser coupled to obsolete HTML strings |

---

## 4. Remediation Plan

1. **Clean `web/index.html`**:
   - Provide a clean, modern HTML5 document structure with `<div id="app"></div>` and single module entry `<script type="module" src="/src/main.ts"></script>`.
   - Remove `<link rel="stylesheet" href="styles.css">`, `<script src="app.js">`, and `<script src="playground.js">`.
2. **Mount `main.ts` into `#app`**:
   - Ensure `main.ts` mounts the 3-Column Studio Workbench, TopNavBar, Ambient Backdrop, and Dialogs into `#app` without any legacy interference.
3. **Update `tests/test_gui_playwright.py`**:
   - Align test fixtures with the modern component architecture and modern element IDs (`left-sidebar-column`, `studio-canvas-column`, `right-sidebar-column`, `macosicons-gallery-section`, etc.).
4. **Re-build & Deploy**:
   - Execute `npm test`, `pytest`, `npm run build`.
   - Package and deploy to `/Applications/macOS Icon Studio.app`.
   - Purge build cache and update knowledge graph.
