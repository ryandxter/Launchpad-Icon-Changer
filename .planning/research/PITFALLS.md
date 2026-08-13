# Pitfalls Research

**Domain:** macOS System Utility & High-Performance Web GUI (Liquid Glass, Canvas2D, Vite Toolchain, PyInstaller)  
**Researched:** 2026-08-14  
**Confidence:** HIGH  

---

## Critical Pitfalls

### Pitfall 1: GPU Compositing Layer Explosion from Overused `backdrop-filter: blur()`

**What goes wrong:**  
Applying CSS `backdrop-filter: blur(...)` across multiple nested glassmorphism containers (e.g., individual app cards, Lucide picker grid items, modal backdrops, floating toolbars, and dock previews) causes browser rendering engines (WebKit and Chromium) to allocate separate offscreen GPU framebuffer textures for every single blurred element. On Retina/5K displays, this leads to catastrophic frame drops (< 15 fps), GPU memory exhaustion (hundreds of megabytes consumed for compositing tiles), battery drain on MacBooks, and noticeable micro-stutter during scrolling and window resizing.

**Why it happens:**  
Developers chasing modern macOS Sequoia / Apple glass aesthetics often apply `.glass-panel { backdrop-filter: blur(20px); }` globally or to list/grid repeated elements. Unlike standard CSS opacity or color blending, `backdrop-filter` requires the GPU compositor to snapshot all rasterized pixels behind the element's bounding box, run a multi-pass Gaussian convolution shader, and composite it back into the frame on every layout or scroll update.

**How to avoid:**  
1. **Strict Surface Layering Rule:** Limit `backdrop-filter` exclusively to top-level fixed/sticky surfaces (Header Bar, Floating Island Dock Preview, and Modal Backdrop Overlays).
2. **Opaque/Semi-Transparent Card Fallbacks:** For recurring list items (e.g., 100+ app cards in the left column or 60+ Lucide icons in the picker), use solid alpha-blended backgrounds (`background: rgba(22, 25, 39, 0.85);` or `hsl(var(--card) / 0.85)`) without backdrop filters.
3. **CSS Containment:** Apply `contain: paint` or `contain: content` to scrollable containers and cards to prevent blurred layers from invalidating the entire window viewport on hover.
4. **Hardware Acceleration Guardrails:** Use `will-change: transform` strictly during active transitions and remove it once animations complete.

**Warning signs:**  
- Chromium/WebKit DevTools "Rendering > Layer Borders" shows dozens of distinct blue/orange compositing rectangles.
- "Performance" timeline shows persistent "Composite Layers" tasks taking > 16.6ms per frame.
- Mac Activity Monitor shows `WindowServer` or browser helper process GPU usage spiking > 70% during simple list scrolling.

**Phase to address:**  
Phase 2 (Liquid Dark Glass Design System) & Phase 3 (Kinetic Motion & Smooth Scrolling).

---

### Pitfall 2: PyInstaller Frozen Binary Asset Path Resolution Failure with Vite Build Output

**What goes wrong:**  
When packaging Launchpad Icon Studio into a standalone macOS `.app` bundle or CLI binary using PyInstaller, `mac_icon_studio.py` fails to locate frontend assets, throwing HTTP 404/403 errors or crashing on startup. In development, files live in `web/`, while in production, Vite compiles TypeScript/Tailwind into a hashed bundle in `dist/` (e.g., `dist/assets/index-[hash].js`, `dist/assets/index-[hash].css`).

**Why it happens:**  
In `mac_icon_studio.py`, `WEB_DIR` is initialized as `get_resource_path("web")`, which looks for the `web/` folder under `BASE_DIR` in dev or `sys._MEIPASS` in frozen mode. If Vite builds to `web/dist` or root `dist/` without updating `core/config.py` and the PyInstaller `.spec` data mappings, the server tries to serve non-existent raw source files. Additionally, `StudioHandler._serve_static_file` enforces strict path traversal validation (`os.path.normpath` within `norm_web`), which can reject valid nested assets (`/assets/index.abc123.js`, `/fonts/Geist-Variable.woff2`) if path resolution is misconfigured.

**How to avoid:**  
1. **Configurable Web Root Resolution:** Update `core/config.py` to intelligently resolve production build artifacts:
   ```python
   def get_web_dir() -> str:
       # Frozen PyInstaller bundle checks _MEIPASS/web or _MEIPASS/dist
       base = getattr(sys, "_MEIPASS", BASE_DIR)
       if os.path.exists(os.path.join(base, "dist")):
           return os.path.join(base, "dist")
       return os.path.join(base, "web")
   ```
2. **Vite Output Alignment:** Configure `vite.config.ts` to output clean production builds to `dist/` or `web/dist`, and configure PyInstaller `.spec` with `--add-data "dist:dist"` (or `"dist:web"`).
3. **MIME Type Whitelist:** Ensure `StudioHandler._get_mime_type` explicitly supports `.mjs`, `.js`, `.css`, `.woff2`, `.svg`, `.png`, `.webp`, and `.json`.
4. **Automate Build Verification in CI/Pytest:** Include automated tests in `tests/test_studio_server.py` verifying that static routing resolves nested hashed assets (`/assets/*.js`, `/assets/*.css`).

**Warning signs:**  
- Standalone frozen binary starts Python server on `http://127.0.0.1:8999` but browser displays blank screen with 404 console errors for JS/CSS bundles.
- Pytest `test_get_root_serves_index_html` passes in dev repository but fails when run against a built distribution package.

**Phase to address:**  
Phase 1 (Vite Toolchain & Build Architecture).

---

### Pitfall 3: Canvas Subpixel Blurring & Retina DPI Scaling Mismatch (512×512 @2x / @3x)

**What goes wrong:**  
The 512×512 squircle icon canvas editor renders blurry or fuzzy vector glyphs, anti-aliased hairline borders, and pixelated gradients on macOS Retina and ProMotion displays. When exported to `.icns` or `.png`, the icon either loses crisp 1024×1024 master resolution or is incorrectly scaled with clipping anomalies.

**Why it happens:**  
HTML5 Canvas operates with two distinct dimension sets: CSS layout size (`canvas.style.width/height`) and internal backing store buffer size (`canvas.width/height`). If a 512×512 icon is rendered on a `width="512"` canvas on a 2x Retina screen, the browser stretches the 512px raster buffer across 1024 physical device pixels, introducing interpolation blur. Conversely, if the canvas backing store is hardcoded to 1024×1024 while mouse/touch drawing coordinates assume 512×512 without explicit `ctx.scale(dpr, dpr)` or normalized transform matrices, vector paths become offset and clipped.

**How to avoid:**  
1. **Retina Backing Store Architecture:** Lock the internal canvas backing store to a crisp 1024×1024 master resolution (`canvas.width = 1024; canvas.height = 1024;`) while setting CSS display size to responsive viewport dimensions (`width: 100%; aspect-ratio: 1; max-width: 512px;`).
2. **Normalized Coordinate Matrix:** All Path2D transforms (Lucide glyphs, superellipse curves, glass reflections, and inner borders) must calculate offsets relative to the 1024×1024 master coordinate space (`cx = 512, cy = 512, size = 944`).
3. **Subpixel Hairline Alignment:** Align inner border strokes to whole integer pixels (e.g., `ctx.lineWidth = 6` with `squirclePadding + 3`) to prevent half-pixel alpha anti-aliasing fuzz.
4. **Color Space Consistency:** Standardize Canvas 2D context color space with `canvas.getContext('2d', { colorSpace: 'srgb' })` to prevent color banding and gamma shifts between CSS UI tokens and generated PNG/ICNS icon files.

**Warning signs:**  
- Exported `.png` or injected app icon looks soft or blurry in macOS Finder / Launchpad when compared to native Apple system apps.
- Lucide vector glyph strokes appear uneven or fuzzy around 45-degree diagonal lines in the canvas studio preview.

**Phase to address:**  
Phase 4 (High-DPI Squircle Canvas Engine & Live Simulators).

---

### Pitfall 4: Lenis Smooth Scrolling Conflicts with macOS Native Trackpad Inertia and Form Inputs

**What goes wrong:**  
Integrating a JavaScript virtual smooth scroll library (like Lenis) across the application causes severe "double momentum" lag on macOS trackpads, breaks horizontal panning in gallery shelves, interferes with range sliders (`<input type="range">`), and causes scroll jumping / scroll chaining inside nested containers (e.g., App List `#app-list`, Lucide grid `#lucide-grid`).

**Why it happens:**  
macOS already provides hardware-level, high-precision trackpad momentum scrolling. When a JS smooth-scrolling engine intercepts native `wheel` events and applies its own easing curve over already-eased trackpad delta inputs, it creates a rubbery, sluggish feel. Furthermore, virtual scroll listeners attached to `window` or `document.body` capture wheel events originating from inside nested overflow containers (`overflow-y: auto`), preventing smooth local list scrolling.

**How to avoid:**  
1. **Lenis Trackpad Normalization:** Configure Lenis to pass through native touch/trackpad events without aggressive virtual interpolation:
   ```typescript
   const lenis = new Lenis({
     duration: 1.0,
     easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)), // Apple-like spring deceleration
     orientation: 'vertical',
     gestureOrientation: 'vertical',
     smoothWheel: true,
     touchMultiplier: 1.0,
   });
   ```
2. **Container Isolation with `data-lenis-prevent`:** Mark all nested scrollable lists (`#app-list`, `#lucide-icon-grid`, `#macosicons-results`, `.modal-body`) with `data-lenis-prevent` attribute to prevent scroll capture.
3. **Modal Scroll Lock:** Explicitly invoke `lenis.stop()` when opening modals (Lucide Picker, API Playground, AI Synthesis Drawer) and `lenis.start()` upon closing.
4. **Keyboard Accessibility Preservation:** Ensure `PageUp`, `PageDown`, `Home`, `End`, and arrow navigation within text inputs and range sliders are never blocked by scroll event interceptors.

**Warning signs:**  
- Scrolling with a MacBook trackpad feels floaty, unresponsive, or continues moving long after fingers leave the glass.
- Trying to scroll through the installed apps list scrolls the entire dashboard instead.
- Dragging a slider for gradient angle or icon scale triggers page jitter.

**Phase to address:**  
Phase 3 (Kinetic Motion, Lenis Smooth Scrolling & Micro-Interactions).

---

### Pitfall 5: SVG XSS Injection & Malicious AI Prompt Payload Execution

**What goes wrong:**  
Importing custom SVG icons (from macOSIcons community API, user uploads, or AI generation outputs) and injecting them directly into the DOM via `innerHTML` or `DOMParser` allows stored Cross-Site Scripting (XSS). An attacker can embed `<script>`, `<foreignObject>`, `onload=`, or `javascript:` links inside SVG files, allowing arbitrary code execution in the context of the local `http://127.0.0.1:8999` origin. Because the Python server exposes sensitive endpoints (`/api/inject`, `/api/clean-launchpad`), malicious script execution can silently overwrite application binaries or alter Launchpad SQLite databases.

**Why it happens:**  
SVG is not just an image; it is an XML document capable of script execution. Naive sanitizers that only check for `<script>` tags miss HTML event handlers (`<svg onload="...">`), CSS-based script execution (`<style>@import 'javascript:...';</style>`), or entity injection (`<!ENTITY xxe ...>`). In `web/app.js`, `validateSvgPath` checks path strings via regex `/^[mhvlczsqta0-9\s,\.\-]+$/i`, which is safe for path `d` strings, but full SVG document imports bypass this check if rendered directly.

**How to avoid:**  
1. **Strict Path2D Vector Parsing:** For vector symbols and Lucide icons, only store and parse pure `d` attribute strings into Canvas `new Path2D(pathString)` rather than mounting raw SVG elements into the DOM.
2. **DOMPurify for Any SVG Previews:** If full SVG files must be displayed in the UI, sanitize them through `DOMPurify.sanitize(svgString, { USE_PROFILES: { svg: true, svgFilters: false } })` before inserting into DOM.
3. **HTML Output Sanitization:** All text from AI generation outputs (`prompt`, `preset`, `spec`, `app_name`) and community API payloads (`appName`, `author`, `preview_url`) must be escaped with `escapeHtml()` or assigned via `element.textContent`.
4. **Backend Input Validation:** In `mac_icon_studio.py`, strictly validate `app_path`, `bundle_id`, and `icon_url` inputs to reject path traversals, shell metacharacters, and non-HTTP URL schemes (`file://`, `data:text/html`).

**Warning signs:**  
- SVGs containing `<circle onload="fetch('/api/inject', ...)">` execute network calls when previewed.
- AI prompt output displaying `<strong>` tags as raw HTML inside status toasts or badges.

**Phase to address:**  
Phase 5 (App List Grid & Batch Processing) & Phase 6 (AI Generation & Community Browser).

---

### Pitfall 6: CPU Bottlenecks from Dynamic CSS Noise/Grain Filters on Retina Displays

**What goes wrong:**  
Adding dynamic or programmatic noise overlays (e.g., SVG `<feTurbulence>` filter applied to the root body, or generating dynamic noise on a full-screen `<canvas>` every frame) consumes 40%–80% CPU time on macOS, causing high fan noise, sluggish interactions, and degraded canvas drawing performance.

**Why it happens:**  
CSS SVG filters (`filter: url(#noise)`) and per-frame noise generators cannot be easily cached by the GPU compositor. When overlaid across a large Retina screen (3024×1964 or 5120×2880), the browser must recalculate and re-rasterize millions of pseudo-random noise pixels in software on every repaint.

**How to avoid:**  
1. **Static Pre-Rendered Noise Tile:** Generate a tiny (128×128 or 256×256px), pre-rendered transparent monochrome noise PNG/WebP texture with 3%–5% opacity.
2. **CSS Background Repeat:** Apply the noise tile using standard CSS tiling on a fixed, non-scrolling pseudo-element:
   ```css
   body::before {
     content: '';
     position: fixed;
     inset: 0;
     background-image: url('/assets/noise-tile.webp');
     background-repeat: repeat;
     opacity: 0.035;
     pointer-events: none;
     z-index: 9999;
     will-change: auto;
   }
   ```
3. **Zero JavaScript Re-rendering:** Never execute per-frame noise loops or un-cached SVG filter chains over active interactive viewports.

**Warning signs:**  
- DevTools Performance profiler indicates heavy `FilterEffect` or `Rasterize` times during idle state.
- MacBook cooling fan spins up while simply keeping the studio web UI open in Safari or Chrome.

**Phase to address:**  
Phase 2 (Liquid Dark Glass Design System).

---

## Technical Debt Patterns

| Shortcut | Immediate Benefit | Long-term Cost | When Acceptable |
|:---|:---|:---|:---|
| **Hardcoding 1024×1024 Canvas Coordinates in Pixels** | Quick to write canvas drawing logic without responsive math | Breaks when resizing canvas for smaller viewports or responsive sidebars | Acceptable in initial prototype; must be refactored to normalized bounding box coordinates |
| **Using `innerHTML` with String Interpolation** | Fast UI component rendering without DOM node creation | Vulnerable to XSS and causes full DOM tree re-render on every state change | NEVER acceptable for user-generated, API-supplied, or AI-generated strings |
| **Applying `backdrop-filter: blur()` to Every Card** | Instant glassmorphism look with minimal CSS classes | Severe GPU compositing memory footprint and scroll stuttering | NEVER acceptable on repeated list/grid items (> 4 items) |
| **Bypassing Vite Dev Server Proxy in Python Backend** | Keeps Python server simple without reverse proxy logic | Forces developers to run `npm run build` after every single frontend code change | Only acceptable in pure static production release mode |
| **Calling `refresh_mac_cache()` Synchronously per App in Batch** | Simple sequential loop logic | Dock, Finder, and SystemUIServer restart 50 times in a row, freezing the desktop | NEVER acceptable — must batch operations and execute `refresh_mac_cache()` once at the end |

---

## Integration Gotchas

| Integration | Common Mistake | Correct Approach |
|:---|:---|:---|
| **macOS SystemUIServer & Dock Cache** | Triggering `killall Dock` after every individual app icon injection in a batch of 20 apps | Aggregate all icon replacements into a single atomic batch and trigger a single debounced `refresh_mac_cache()` call |
| **macOSIcons REST API** | Requesting large `.icns` files without checking local MD5 disk cache (`~/.mac_icon_cache/`) | Check `get_cached_icon_path(url)` first; only initiate network download if asset does not exist locally |
| **PyInstaller Pytest Fixture** | Hardcoding `http://localhost:8999` in tests without ephemeral port allocation | Use dynamic ephemeral port binding (`PORT=0` or dynamically assigned test port) to prevent test collisions |
| **Lucide Vector Icons JSON** | Loading 1,500+ Lucide SVG definitions into the DOM at once on startup | Implement chunked batch rendering (60 icons per viewport batch) with search token indexing |
| **Google Antigravity (AGY) Engine** | Blocking the HTTP server thread while waiting for AI image synthesis | Execute icon generation asynchronously with loading progress state, or return job UUID with SSE / polling |

---

## Performance Traps

| Trap | Symptoms | Prevention | When It Breaks |
|:---|:---|:---|:---|
| **Unthrottled Canvas Live Re-render on Slider Drag** | Sliders stutter and drop frames when dragging gradient angle or blur controls | Wrap `renderCanvas()` calls in `requestAnimationFrame` with dirty flag debouncing | > 60 updates/sec on high refresh rate ProMotion (120Hz) displays |
| **Un-virtualized Installed Apps Grid** | DOM bloat, high initial render time, memory leaks during search filtering | Implement DOM element recycling or `content-visibility: auto` with `contain-intrinsic-size` | > 150 installed applications on system |
| **Non-Composited Hover Animations** | Animating `box-shadow`, `border-width`, or `filter` on `:hover` | Animate `transform: translateY(-2px)` and `opacity` on pre-rendered pseudo-element drop shadows | > 20 cards rendered on screen simultaneously |
| **Repeated `canvas.toDataURL()` Serialization** | UI thread freezes for 50–100ms when updating live Dock preview | Debounce `canvas.toDataURL()` or use `createImageBitmap()` / `canvas` direct blit to preview context | Multiple rapid changes to gradient or stroke sliders |
| **Full Window Scroll Event Handlers** | High CPU overhead, scroll latency, missed frames | Use passive event listeners (`{ passive: true }`) and sync scroll position via Lenis / RAF loop | Any mouse wheel or trackpad scroll gesture |

---

## Security Mistakes

| Mistake | Risk | Prevention |
|:---|:---|:---|
| **Unsanitized App Path in API Payload** | Path traversal or arbitrary file overwrite outside `/Applications` | Enforce `.endswith('.app')` and verify path resolves inside `/Applications`, `/System/Applications`, or `~/Applications` |
| **Direct Rendering of Lucide / Community SVG Strings** | Remote Code Execution via XSS in local web context | Validate path `d` strings strictly with regex `/^[mhvlczsqta0-9\s,\.\-]+$/i` and use DOMPurify for full SVGs |
| **Unauthenticated API Endpoints on Localhost** | Malicious local websites on other browser tabs calling `http://127.0.0.1:8999/api/inject` | Bind server strictly to `127.0.0.1` (never `0.0.0.0`), validate Origin header, and enforce CORS isolation |
| **Base64 Icon Image Injection without File Type Check** | Writing arbitrary executable files to `/tmp/mac_icon_cache/` | Verify decoded binary header magic bytes (`\x89PNG` for PNG, `icns` for ICNS) before writing to disk |
| **SQL Injection in Launchpad Database Cleanup** | Database corruption or data loss in SQLite Launchpad DB | Use parameterized SQL queries (`db.execute("DELETE FROM apps WHERE bundleid = ?", (bundle_id,))`) exclusively |

---

## UX Pitfalls

| Pitfall | User Impact | Better Approach |
|:---|:---|:---|
| **Unclear Batch Operation Progress** | User clicks "Auto-Fetch All Icons" and thinks the app is frozen when 50 icons take 30 seconds | Display a sticky progress bar with active app name and count (e.g., "Updating Slack.app (12/45)...") |
| **Dock Restart Screen Flash** | Screen briefly flashes or desktop icons flicker when `refresh_mac_cache` kills Dock/Finder | Show informative toast ("Refreshing macOS Dock cache...") and avoid restarting SystemUIServer unless necessary |
| **Loss of Unsaved Canvas Settings** | Switching between apps or tabs clears custom gradient, symbol, and stroke settings | Store active canvas draft in `sessionStorage` or local state tied to selected app bundle ID |
| **Missing High-Contrast Focus States** | Keyboard power users cannot navigate icon grid or controls via Tab/Arrow keys | Implement high-visibility focus rings with `outline: 2px solid var(--primary-purple); outline-offset: 2px;` |
| **Cryptic Error Messages on Icon Injection Failure** | User sees generic "Injection failed" without explanation (e.g. SIP permission error on system apps) | Detect root causes (read-only system volume, SIP protection, missing bundle) and display actionable recovery advice |

---

## "Looks Done But Isn't" Checklist

- [ ] **Retina Canvas Studio:** Often looks crisp on 1x monitor but looks blurry on MacBook built-in Retina display — verify at 200% scaling with sharp 1024×1024 vector rasterization.
- [ ] **Lenis Smooth Scroll:** Often feels smooth with standard mouse wheel but feels floaty and lagging with MacBook trackpad — verify trackpad gesture passthrough and horizontal swipe stability.
- [ ] **Vite Production Bundling:** Works fine with `npm run dev` but fails when launched from Python `mac_icon_studio.py` in standalone mode — verify static asset delivery from `dist/` with zero 404s.
- [ ] **Batch Icon Injection:** Works for 1-2 apps but freezes GUI when running 50 apps — verify asynchronous chunking and single debounced Dock cache refresh at the end.
- [ ] **Lucide Icon Search:** Works for exact names but fails on related queries (e.g., searching "gear" doesn't match "settings") — verify multi-token search index matching tags and categories.
- [ ] **Modal Keyboard Accessibility:** Modal opens on click but cannot be closed with `Escape` or traps focus incorrectly — verify `Escape` listener and focus return to trigger element.
- [ ] **Noise Overlay:** Looks great in screenshots but causes 50% CPU load on 4K display — verify using static 128×128 tiled PNG instead of dynamic SVG filters.

---

## Recovery Strategies

| Pitfall | Recovery Cost | Recovery Steps |
|:---|:---|:---|
| **GPU Layer Explosion Freeze** | LOW | Remove `backdrop-filter` from card CSS classes; replace with `background: rgba(22, 25, 39, 0.85);` and add `contain: paint`. |
| **PyInstaller Asset 404 on Release** | MEDIUM | Update `core/config.py` path fallback to check `_MEIPASS/dist`, rebuild Vite frontend, and re-run PyInstaller build script. |
| **Fuzzy Canvas on High-DPI Displays** | LOW | Set canvas width/height attributes explicitly to `1024` and scale Path2D operations by normalized design ratio `(1024 / 512)`. |
| **Lenis Trackpad Scrolling Stutter** | LOW | Add `data-lenis-prevent` to nested scroll lists, tune `touchMultiplier: 1.0`, and stop Lenis during active modal displays. |
| **Launchpad Ghost Icon Leftovers** | MEDIUM | Trigger `/api/clean-launchpad` with target `ghosts` or `orphans`, purge Launchpad DB table entries, and restart Dock. |

---

## Pitfall-to-Phase Mapping

| Pitfall | Prevention Phase | Verification |
|:---|:---|:---|
| **Vite Build & PyInstaller Asset Path Mismatch** | Phase 1 (Vite Toolchain) | Run `pytest tests/test_studio_server.py` verifying static file serving from built `dist/` bundle. |
| **GPU Compositing Layer Explosion & Noise CPU Load** | Phase 2 (Liquid Glass Design) | Inspect Chrome/Safari DevTools Layer Tree (< 8 active composited layers total during scroll). |
| **Lenis Trackpad Conflicts & Scroll Hijacking** | Phase 3 (Kinetic Motion) | Test dual input methods (MacBook trackpad vs external mouse wheel) across nested app list and modals. |
| **Canvas Retina Blur & Subpixel Coordinate Drifts** | Phase 4 (Canvas Engine) | Inspect 1024×1024 exported PNG bitmap on 2x Retina screen; check crispness of diagonals and borders. |
| **Un-sanitized SVG / AI Prompts & List Bloat** | Phase 5 & Phase 6 (App List & Drawers) | Security fuzz test with XSS payloads and verify batch progress bar responsiveness on 100+ app list. |

---

## Sources

- [Apple Human Interface Guidelines: App Icons & macOS Superellipse Curves](https://developer.apple.com/design/human-interface-guidelines/app-icons)
- [W3C HTML Canvas 2D Context Specification (High DPI & Color Spaces)](https://html.spec.whatwg.org/multipage/canvas.html)
- [Chromium GPU Compositing & Backdrop Filter Layer Memory Architecture](https://www.chromium.org/developers/design-documents/gpu-accelerated-compositing-in-chrome/)
- [Lenis Smooth Scroll GitHub Documentation & Best Practices](https://github.com/darkroomengineering/lenis)
- [PyInstaller Runtime Information & `_MEIPASS` Resource Resolution](https://pyinstaller.org/en/stable/runtime-information.html)
- [OWASP Cross-Site Scripting (XSS) Prevention & SVG Vector Sanitization Cheat Sheet](https://cheatsheetseries.owasp.org/cheatsheets/Cross_Site_Scripting_Prevention_Cheat_Sheet.html)

---
*Pitfalls research for: Launchpad Icon Studio Milestone v2.0 (Liquid Glass UI & Modern Vite Web Engine)*  
*Researched: 2026-08-14*
