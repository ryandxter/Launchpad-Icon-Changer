# Pitfalls Research: Milestone v4.0 Modern Desktop UI Overhaul & Liquid Studio Experience

**Domain:** macOS Electron Desktop UI / Liquid Glassmorphism / Canvas Studio / Native Icon Injection
**Researched:** 2026-08-20
**Confidence:** HIGH

---

## Critical Pitfalls

### Pitfall 1: Multi-Layer CSS `backdrop-filter` Compounding & Transparent Window GPU Thrashing

**What goes wrong:**
Electron with `transparent: true` and `vibrancy: 'under-window'` combined with nested HTML elements utilizing CSS `backdrop-filter: blur(40px)` or `backdrop-filter: blur(50px)` causes severe framerate drops (plummeting to 15–20 fps during window resizing or list scrolling), excessive GPU memory consumption (600MB–1.5GB VRAM), and visual flickering/shearing on macOS Sequoia Retina displays.

**Why it happens:**
Chromium's Skia rendering engine performs multi-pass Gaussian blur rasterization across every distinct stacking context. When transparent vibrancy is enabled on macOS, every paint invalidation recalculates both the macOS Window Server compositor layers and web render layers. Nesting multiple frosted glass cards inside a scrollable glass container forces the compositor to re-sample and re-blur the background for dozens of moving elements per frame.

**How to avoid:**
- Limit `backdrop-filter: blur(...)` strictly to top-level fixed/sticky shell chrome (such as the collapsible sidebar and top navigation/toolbar).
- Never apply `backdrop-filter` to repeating list or grid items (like `AppCard` or cloud gallery cards). Instead, style inner cards using semi-transparent solid background fills (e.g., `rgba(22, 36, 27, 0.75)` or `--bg-card`) with crisp double-bezel borders (`--border-hairline` and `inset 0 1px 1px 0 rgba(...)`).
- Enforce CSS isolation and GPU containment: add `contain: paint` and `contain: layout` to scrollable containers and cards.
- On low-power mode or high-frequency scrolling, reduce blur radius tokens from `50px` to `20px` or temporarily disable backdrop filters during active scroll events.

**Warning signs:**
- Activity Monitor shows `Google Chrome Helper (GPU)` consuming >80% GPU during app window resizing.
- App list scroll feels jittery or drops below 60fps on 4K/5K external Retina displays.
- Fan speed ramps up when idling on the 3-column studio layout.

**Phase to address:**
Phase DESK-01 (macOS Sequoia Shell & Sidebar Layout) & Phase DESK-02 (Liquid Glass Design Tokens & Doppelrand Geometry).

---

### Pitfall 2: Frameless Drag Region (`-webkit-app-region: drag`) Hijacking Interactive Controls in Sidebar & Titlebar

**What goes wrong:**
Buttons, search inputs, tabs, modal close controls, and sliders placed inside or adjacent to `-webkit-app-region: drag` headers become unclickable, swallow mouse hover/click events, block text selection, or trigger unexpected window dragging and window maximizing on double-click.

**Why it happens:**
In Electron on macOS, `-webkit-app-region: drag` intercepts OS-level mouse events before Chromium dispatches DOM events. Any interactive child element located within a draggable area MUST explicitly have `-webkit-app-region: no-drag` applied. Furthermore, macOS Sequoia enforces strict window tiling and traffic light hit-testing zones (`trafficLightPosition: { x: 18, y: 18 }`), causing misaligned drag bounds to overlap traffic lights or make sidebar navigation links completely dead.

**How to avoid:**
- Isolate draggable areas to dedicated, non-interactive drag strips or empty header padding rather than wrapping entire component trees in `app-drag-region`.
- Add `.app-no-drag` (`-webkit-app-region: no-drag`) to all interactive elements: buttons, search inputs, category filter pills, sidebar nav items, sliders, and color pickers.
- Maintain a strict 84px left padding clearance (`traffic-light-clearance`) on top-left bars to prevent DOM overlays from intercepting native close/minimize/maximize traffic light clicks.
- Avoid applying `drag` to scrollable containers or flex children that dynamically expand.

**Warning signs:**
- Inability to focus or type in the app search input.
- Double-clicking a tab or button maximizes/restores the window instead of executing the button action.
- Cursor fails to change to pointer over buttons in the header area.

**Phase to address:**
Phase DESK-01 (macOS Sequoia Shell & Sidebar Layout).

---

### Pitfall 3: Canvas High-DPI / Retina Blur, Superellipse Path Inaccuracy, and Drop Shadow Clipping Artifacts

**What goes wrong:**
1. Icons rendered on the canvas appear blurry or pixelated when displayed on Retina screens or exported to `.png` / `.icns`.
2. The squircle drop shadow is completely cropped off with a hard rectangular border, or bleeds dark rectangular fills under semi-transparent glass backgrounds.
3. The continuous superellipse shape looks like a generic CSS rounded rectangle or displays sharp corner kinks due to incorrect mathematical exponents ($n=4.5$ vs Apple's standard continuous curvature) or insufficient trigonometric step resolution.

**Why it happens:**
- HTML5 Canvas `width` and `height` attributes govern internal backing store pixel dimensions, while CSS `width` and `height` govern display layout dimensions. Without setting backing store dimensions to high resolution (1024×1024 master backing store) and matching device pixel ratios, the canvas rasterizes at standard 1x and upscales.
- When `ctx.clip()` is applied on a superellipse path, calling `ctx.shadowColor` and `ctx.shadowBlur` inside the clipped region clips out the shadow because the shadow falls *outside* the path boundaries. Conversely, drawing an unclipped shadow on the canvas background without masking leaves a solid dark footprint beneath translucent materials.
- Apple’s continuous squircle requires a parametric Lamé curve formulation ($|x/a|^n + |y/b|^n = 1$) where $x(t) = a \cdot \text{sgn}(\cos t)|\cos t|^{2/n}$ and $y(t) = b \cdot \text{sgn}(\sin t)|\sin t|^{2/n}$, evaluated across at least 128–256 steps.

**How to avoid:**
- Maintain a fixed 1024×1024 high-resolution internal backing store (`canvas.width = 1024; canvas.height = 1024;`) and scale via CSS (`w-64 h-64 md:w-80 md:h-80 object-contain`) for crisp Retina fidelity.
- Execute rendering in a strict multi-pass sequence:
  - **Pass 1 (Shadow):** On unclipped context, draw superellipse path with `shadowColor`, `shadowBlur`, `shadowOffsetY`, and soft fill.
  - **Pass 2 (Content Clip):** `ctx.save()`, create `Path2D` superellipse, `ctx.clip()`, draw background fill (gradient/glass), draw specular top sheen highlight, draw vector SVG glyph (`Path2D(state.iconSvgPath)`), then `ctx.restore()`.
  - **Pass 3 (Specular Bezel):** On unclipped context, stroke superellipse path with semi-transparent specular border gradient.
- Cache `Path2D` instances using data hash checks to prevent re-computing trigonometric curves on every frame.

**Warning signs:**
- Exported PNG files from canvas look blurry at 512×512 or 1024×1024.
- Hard black lines or rectangular shadow cuts at the canvas edges.
- Canvas render latency >16ms during live gradient slider adjustments.

**Phase to address:**
Phase DESK-04 (Enhanced Canvas & Customizer Studio).

---

### Pitfall 4: Electron Sandboxed Drag-and-Drop File Path Resolution & Default Page Navigation Swallowing

**What goes wrong:**
- Dragging an image (`.png`, `.icns`, or `.app`) onto the app window causes Electron to immediately navigate away from the application to display the raw file (e.g. `file:///Users/username/icon.png`), terminating the UI session and losing state.
- In sandboxed Electron (`sandbox: true`, `contextIsolation: true`), accessing `e.dataTransfer.files[0].path` returns an empty string `""` or undefined, causing native Python injection and image loading to silently fail.

**Why it happens:**
- The default web browser behavior for unhandled file drops on `window` or `document` is navigation to the dropped file URI.
- Chromium sandbox security deprecates direct `File.path` access on renderer `File` objects. In Electron 39+, native absolute file paths MUST be obtained via Electron’s `webUtils.getPathForFile(file)` inside the preload script.

**How to avoid:**
- Register global event listeners on `window` to prevent default drag-and-drop navigation:
  ```typescript
  window.addEventListener('dragover', (e) => e.preventDefault(), false);
  window.addEventListener('drop', (e) => e.preventDefault(), false);
  ```
- Expose `getPathForFile: (file: File) => webUtils.getPathForFile(file)` in preload via `contextBridge.exposeInMainWorld('electronAPI', ...)`.
- In dropzone handlers, read `window.electronAPI.getPathForFile(file)` for native backend operations, and fallback to `FileReader.readAsDataURL(file)` for in-memory canvas preview rendering.
- Implement robust drag enter/leave counters to prevent drag highlights from flickering when hovering over nested child DOM elements.

**Warning signs:**
- Dropping an icon replaces the entire UI with the image file.
- Console error: `Cannot read properties of undefined (reading 'path')` or empty string sent to backend API.
- Dropzone highlight ring remains stuck active after drag leaves the window.

**Phase to address:**
Phase DESK-05 (Streamlined 1-Click & Batch Icon Changer Flow).

---

### Pitfall 5: Vanilla TypeScript Event Listener Leaks & NanoStore Zombie Subscriptions on Dynamic Re-renders

**What goes wrong:**
Memory consumption continuously increases as the user searches apps, changes filter pills, switches tabs, or updates canvas settings (rising from 70MB to >700MB in 15 minutes). Multiple duplicate network requests or IPC calls fire for a single button click (e.g., clicking "Inject" once triggers 6 simultaneous injection API calls).

**Why it happens:**
In pure Vanilla TypeScript (without React or Svelte lifecycle management), component instances (`new AppCard()`, `new AppGrid()`) register DOM event listeners (`addEventListener`) and store subscriptions (`$store.subscribe()`). When parent containers clear the DOM with `container.innerHTML = ''` and instantiate new component instances, the previous event listeners and store subscription callbacks remain alive in memory, retaining detached DOM trees and accumulating duplicate trigger handlers.

**How to avoid:**
- Enforce a formal component lifecycle contract on all UI components:
  ```typescript
  export interface UIComponent {
    render(): HTMLElement;
    destroy(): void;
  }
  ```
- Track all store subscription teardown functions in an internal array: `private unsubs: Array<() => void> = []`.
- Always invoke `.destroy()` on child instances before re-rendering or clearing container DOM elements.
- Clean up global window events (`open-api-playground`, `open-maintenance-hub`, resize, keydown) in a centralized teardown registry (`window.__STUDIO_CLEANUP_FN__`).

**Warning signs:**
- Multiple toast alerts appear simultaneously for a single action.
- Chrome DevTools Memory Heap Snapshot shows hundreds of detached `HTMLDivElement` and `CanvasRenderingContext2D` instances.
- UI sluggishness increases proportionally with the number of search queries executed.

**Phase to address:**
Phase DESK-01 (macOS Sequoia Shell & Sidebar Layout) & Phase DESK-03 (Revamped App Explorer Grid).

---

### Pitfall 6: Sequential macOS Dock / Launchpad Cache Thrashing During Batch Icon Injection

**What goes wrong:**
Executing batch icon injection across 10–50 applications causes the macOS Dock to restart repeatedly in a violent crash loop (`killall Dock`), freezes the macOS Window Server, corrupts the Launchpad SQLite database icon table, and leaves apps displaying blank white sheets or stale factory icons.

**Why it happens:**
Each single-app icon injection via Cocoa `NSWorkspace.setIcon:forFile:` typically requests an icon services cache flush (`killall Dock && killall Finder`). In a loop of 50 apps, triggering 50 sequential Dock restarts locks the macOS Window Server, interrupts ongoing icon cache serialization, and triggers macOS permission throttling.

**How to avoid:**
- Decouple asset injection from Dock cache flushing: in batch mode, inject all selected applications with `refresh: false` flag.
- Execute exactly ONE atomic system cache flush (`refresh: true` or `killall Dock`) after the entire batch completes.
- Add progressive throttling (e.g. 50ms delay between app injections) to allow filesystem metadata and extended attributes (`com.apple.ResourceFork`) to settle.
- Provide a clear progress modal with cancel capability and atomic rollback logs.

**Warning signs:**
- Dock blinks repeatedly 10–20 times during batch execution.
- Launchpad icons become generic blank white sheets.
- Background Python process receives `BrokenPipeError` or socket timeout from Cocoa bridge.

**Phase to address:**
Phase DESK-05 (Streamlined 1-Click & Batch Icon Changer Flow).

---

### Pitfall 7: Base64 Canvas Serialization Bottlenecks & IPC / REST Memory Spikes

**What goes wrong:**
Passing 1024×1024 high-DPI canvas graphics as Base64 data URLs (`data:image/png;base64,...`) across Electron IPC or the Python REST server causes 3MB–10MB JSON payloads per frame, resulting in noticeable UI thread freezing (100–300ms jank) during slider adjustments or batch processing.

**Why it happens:**
`canvas.toDataURL('image/png')` is a synchronous operation executed on the main UI thread. For a 1024×1024 canvas, encoding raw RGBA pixels into PNG and serializing to a Base64 string creates heavy V8 garbage collection churn and blocks DOM interaction.

**How to avoid:**
- For real-time canvas mirroring (e.g., in the Live Dock Simulator), never use `toDataURL()`. Draw directly from source state or mirror canvas context using `ctx.drawImage()` or shared parametric math.
- For backend injection and export, generate Base64 only on final action trigger (debounced or on button click), not on continuous slider `input` events.
- For large batch injections from canvas, generate the Base64 string once and distribute it to all selected apps rather than calling `toDataURL()` in a loop.

**Warning signs:**
- Sluggish or lagging slider movement when adjusting gradient angles, sheen, or curvature.
- Chrome DevTools Performance profile shows long tasks (>100ms) spent in `HTMLCanvasElement.toDataURL`.
- Memory spikes during batch injection operations.

**Phase to address:**
Phase DESK-04 (Enhanced Canvas & Customizer Studio) & Phase DESK-05 (Batch Icon Changer Flow).

---

### Pitfall 8: macOS Sequoia Window Vibrancy Incompatibility & White/Black Flash on Launch

**What goes wrong:**
- When the Electron app launches, the window flashes bright white or opaque black for 200–500ms before renderer stylesheets are loaded, destroying the dark glass aesthetic.
- Window corner radii appear square or visually glitch against the native macOS Sequoia rounded desktop.
- Text anti-aliasing against transparent glass backdrops appears blurry, washed out, or suffers from color fringing (Subpixel Font Rendering glitch).

**Why it happens:**
- Setting `backgroundColor: '#00000000'` with `vibrancy: 'under-window'` creates a transparent Cocoa window. If `show: true` is triggered before Vite finishes bundling/loading CSS tokens, the unstyled webview flash is exposed.
- Transparent Chromium surfaces disable subpixel anti-aliasing by default, causing thin font weights on dark glass backgrounds.

**How to avoid:**
- Configure `BrowserWindow` with `show: false`, `backgroundColor: '#00000000'`, `vibrancy: 'under-window'`, and `visualEffectState: 'active'`. Show the window only on the `ready-to-show` event.
- Inline critical dark theme tokens and baseline background styles (`background-color: transparent; color-scheme: dark;`) directly in `<head>` inside `index.html` to eliminate Flash of Unstyled Content (FOUC).
- Enforce `-webkit-font-smoothing: antialiased` and `text-rendering: optimizeLegibility` globally across all typography tokens.

**Warning signs:**
- White or black rectangle visible for a split second when opening the app.
- Text rendered on dark glass looks smudged or has jagged edges.
- Window corners appear rectangular rather than smoothly rounded.

**Phase to address:**
Phase DESK-01 (macOS Sequoia Shell & Sidebar Layout) & Phase DESK-02 (Liquid Glass Design Tokens).

---

## Technical Debt Patterns

| Shortcut | Immediate Benefit | Long-term Cost | When Acceptable |
|---|---|---|---|
| **Direct `innerHTML = ''` without `destroy()`** | Fast dynamic DOM replacement in Vanilla TS | Memory leaks, zombie event listeners, duplicate network/IPC calls | **Never** — always invoke `.destroy()` on child instances |
| **`canvas.toDataURL()` on every slider tick** | Simple reactive data binding | UI thread freezing, GC churn, 100ms+ input latency | **Never** — use parametric canvas redraws; export on commit |
| **Flushing Dock cache (`killall Dock`) per app in loop** | Reuses single-app injection endpoint | Dock crash loop, window server freeze, corrupted cache | **Never** — batch injections must flush once atomically |
| **Hardcoding 1x canvas dimensions (512x512)** | Simpler canvas coordinate math | Blurry, low-res icons on Retina/4K displays and Big Sur+ icons | **Never** — use 1024x1024 master backing store |
| **Polling backend health with unmanaged `setInterval`** | Quick status check implementation | Background timer leak, CPU drain when window is hidden/minimized | Acceptable only in initial prototype; must clean up on unmount |
| **Using `e.dataTransfer.files[0].path` in renderer** | Standard web API usage | Fails in sandboxed Electron 39+ (returns empty string) | **Never** — must use `electronAPI.getPathForFile(file)` |

---

## Integration Gotchas

| Integration | Common Mistake | Correct Approach |
|---|---|---|
| **macosicons.com REST API** | Requesting raw search without debounce, causing HTTP 429 rate limits or unhandled CORS in dev mode | Debounce search inputs by 300ms, use Vite dev server proxy for CORS bypass, and prioritize multi-resolution `.icns` downloads with `.png` fallback |
| **Cocoa NSWorkspace Bridge (`core/bridge.py`)** | Attempting icon injection on System Integrity Protection (SIP) protected apps (e.g. `/System/Applications/Finder.app`) | Check write permissions on target `.app` bundle first; display informative user toast for SIP-protected system bundles |
| **Python Sidecar Process Supervisor** | Hardcoding fixed port 3000 causing `EADDRINUSE` conflicts if prior instance was force-closed | Dynamic port negotiation via `port-service.ts`, passing allocated port via CLI flags, and polling `/api/health` before UI handshake |
| **Google Antigravity (AGY) AI Engine** | Passing unformatted non-square image generation prompts without squircle cropping | Wrap generated AI artwork in standard 1024x1024 continuous superellipse mask with subtle drop shadow before injecting |
| **Electron Context Bridge IPC** | Passing non-serializable objects (DOM nodes, functions) over `ipcRenderer.invoke` | Pass only plain JSON-serializable primitives and buffers; use typed channel contracts in `shared/ipc-config.ts` |

---

## Performance Traps

| Trap | Symptoms | Prevention | When It Breaks |
|---|---|---|---|
| **Unvirtualized App List with 500+ Apps** | High memory usage, slow search filtering, DOM reflow lag | Use CSS `contain: paint`, debounced fuzzy search (Bitap/Fuse), and lazy image loading with fallback cache | Breaks at >250 installed apps |
| **Multiple Nested `backdrop-filter` Blurs** | Framerate drops below 20fps during window resize and scroll | Apply backdrop blur only to top shell/sidebar; use solid translucent card backgrounds with double-bezel borders | Breaks immediately on 4K/Retina displays |
| **Unthrottled Live Canvas Repaints** | Canvas inspector slider lag and high CPU utilization | Render to 1024x1024 canvas using cached `Path2D` instances; throttle mirror updates with `requestAnimationFrame` | Breaks during rapid slider dragging |
| **Full Gallery DOM Rendering (10,000+ Icons)** | Browser tab memory crash (>1GB), unresponsive scrolling | Implement pagination (24–48 items per page), IntersectionObserver lazy loading, and recycle card elements | Breaks at >100 loaded gallery items |
| **Multi-Megabyte Base64 IPC Floods** | UI thread stuttering, high IPC serialization latency | Generate Base64 only on user export/inject; transfer binary Uint8Array buffers where possible | Breaks when batching >10 custom icons |

---

## Security Mistakes

| Mistake | Risk | Prevention |
|---|---|---|
| **Renderer Direct File System Access** | Arbitrary file read/write vulnerability if webview content is compromised | Enforce `contextIsolation: true`, `sandbox: true`, and strictly expose whitelisted IPC channels in Preload |
| **Unsanitized App Path Injection in Backend** | Command injection vulnerability if app paths contain shell metacharacters (`;&\|`) | Use Python `subprocess.run(['command', arg], shell=False)` without shell interpolation, and validate paths with `os.path.exists()` |
| **Unvalidated AI Synthesis Prompts** | Prompt injection or excessive backend API billing | Sanitize prompt inputs, clamp max prompt length to 500 characters, and validate response image formats |
| **Overwriting Application Bundles Without Backup** | Irreversible loss of original application factory icons | Store non-destructive `.icns` backups in `~/.launchpad-icon-changer/backups/` before applying modifications |

---

## UX Pitfalls

| Pitfall | User Impact | Better Approach |
|---|---|---|
| **No Factory Icon Backup / Rollback** | Users cannot restore original application icons if they dislike the custom icon | Automatically backup factory icons on first injection and provide a 1-click "Restore Default" action on every app card |
| **Dock Flashing Jarringly During Batch Operations** | Users perceive app as crashing or unstable | Show a clear batch progress dialog, notify that Dock will restart once at completion, and provide smooth feedback toasts |
| **Ambiguous Drag-and-Drop Zones** | Users drop an image but don't know whether it applies to the studio canvas, a single app, or all apps | Highlight the specific hovered card with an active double-bezel glow ring (`ring-2 ring-primary`) and display dropzone text hints |
| **Silent Failures on Protected System Apps** | User clicks "Inject", nothing happens, leaving user confused | Catch permission errors in Cocoa bridge, show an informative toast explaining macOS SIP restrictions, and guide user |
| **Disorienting Collapsible Sidebar State** | Navigating between views in compact mode loses context | Retain clear active tab indicators, tooltips on collapsed icon buttons, and smooth transition physics |

---

## "Looks Done But Isn't" Checklist

- [ ] **Retina Backing Store:** Verify canvas is crisp at 200% scaling on Apple Silicon Retina displays without pixelation.
- [ ] **Drag-and-Drop Global Guard:** Verify that dropping an image file anywhere outside dropzones does NOT navigate Electron away from the app.
- [ ] **Memory Stability on App Search:** Verify memory remains steady under 120MB after typing 30 rapid search queries in AppGrid.
- [ ] **Sidebar Drag Clearance:** Verify window can be dragged smoothly by empty sidebar header space while all buttons/search inputs remain 100% clickable.
- [ ] **Single Atomic Dock Restart in Batch:** Verify that batch-injecting 5 apps only causes the macOS Dock to restart once at the end.
- [ ] **Clean App Startup:** Verify zero white or black flash when the window first appears on macOS Sequoia dark mode.
- [ ] **Process Teardown on Cmd+Q:** Verify that the background Python sidecar server process exits immediately when closing or quitting Electron.
- [ ] **Continuous Superellipse Geometry:** Verify icon corners follow Apple's true continuous superellipse ($n=4.5$) rather than generic CSS rounded rectangles.

---

## Recovery Strategies

| Pitfall | Recovery Cost | Recovery Steps |
|---|---|---|
| **Backdrop Blur Lag on Low-Spec Mac** | LOW | Detect framerate drops via `requestAnimationFrame` delta; automatically toggle low-power mode class `.reduce-glass-blur` to disable backdrop filters. |
| **Accidental Overwrite of System Icon** | MEDIUM | Trigger native restore endpoint `POST /api/restore` using cached factory icon asset from local backup repository. |
| **Corrupted Launchpad SQLite Database** | MEDIUM | Use built-in Maintenance Hub (`POST /api/repair-launchpad`) to vacuum database, re-index records, and purge orphaned ghost tiles. |
| **Sidecar Process Port Conflict on Startup** | LOW | Electron supervisor detects port collision, kills dead zombie process on port, or automatically renegotiates to next available ephemeral port. |
| **Window Drag Region Blocking Controls** | LOW | Audit DOM hierarchy to ensure all interactive elements and parents possess `.app-no-drag` class with `user-select: none`. |

---

## Pitfall-to-Phase Mapping

| Pitfall | Prevention Phase | Verification |
|---|---|---|
| **Backdrop Blur GPU Thrashing** | Phase DESK-01 / DESK-02 | Activity Monitor GPU usage <15% during continuous app list scrolling |
| **Drag Region Hijacking Clicks** | Phase DESK-01 | All sidebar nav items, search inputs, and window controls respond instantly to clicks |
| **Canvas Retina Blur & Shadow Clipping** | Phase DESK-04 | 1024x1024 exported PNGs have sharp vector lines and unclipped soft drop shadows |
| **Drag-and-Drop File Navigation Swallowing** | Phase DESK-05 | Dropping images onto canvas and app cards updates icons without page reloads |
| **Vanilla TS Memory Leaks** | Phase DESK-01 / DESK-03 | Heap snapshot shows zero detached DOM nodes after 50 app filter transitions |
| **Batch Injection Dock Thrashing** | Phase DESK-05 | Batch-injecting 10 apps shows smooth progress bar and exactly 1 Dock restart |
| **Base64 Serialization Bottlenecks** | Phase DESK-04 | Canvas inspector sliders maintain steady 60fps during live adjustments |
| **macOS Sequoia Window Startup Flash** | Phase DESK-01 / DESK-02 | App opens with instantaneous transparent dark glass under-window vibrancy |

---

## Sources

- Apple Human Interface Guidelines (macOS Sequoia, AppKit `NSVisualEffectView`, App Icons continuous curvature)
- Electron 39+ Documentation (Frameless Windows, Vibrancy, `webUtils.getPathForFile`, Context Isolation & Sandbox)
- Chromium Graphics Architecture & Skia `backdrop-filter` GPU Compositing Specifications
- macOS Launchpad Database Architecture & Cocoa `NSWorkspace.setIcon:forFile:` Reference
- Tailwind CSS v4 Engine & Modern Vanilla TypeScript Component Architecture Guidelines

---
*Pitfalls research for: Launchpad Icon Studio & Changer Desktop UI Overhaul (Milestone v4.0)*
*Researched: 2026-08-20*
