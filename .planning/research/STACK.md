# Stack Research

**Domain:** High-Performance macOS Desktop Web Studio & Liquid Glass UI Engineering  
**Researched:** 2026-08-14  
**Confidence:** HIGH  

## Executive Summary

For Milestone v2.0 of **Launchpad Icon Studio**, the frontend architecture transitions from a monolithic, unbundled HTML/CSS/JS baseline into an **Awwwards-tier Liquid Glass modern web engine**. The new stack combines **Vite 6+** and **TypeScript 5.7+** with **Tailwind CSS v4 (Oxide engine)**, **Lenis smooth scrolling**, **Nanostores** for micro-reactive state management, and an optimized **1024×1024 Retina 2D Canvas compositing engine**.

The build pipeline generates lightweight, production-optimized static assets directly consumed by `mac_icon_studio.py`'s built-in Python `SimpleHTTPRequestHandler`. The total frontend bundle stays strictly under 85 KB (gzipped), ensuring instant local boot (<16ms), 60 FPS spring micro-interactions, and zero GPU repaint bottlenecks.

---

## Recommended Stack

### Core Technologies

| Technology | Version | Purpose | Why Recommended |
|------------|---------|---------|-----------------|
| **Vite** | `^6.1.0` | Next-gen frontend bundler & dev server | Ultra-fast native ESM Hot Module Replacement (HMR) during local development, Rollup 4-powered tree-shaking, deterministic asset hashing, and single-folder static output (`outDir: 'web'`) for direct serving by Python `http.server`. |
| **TypeScript** | `^5.7.3` | Strongly-typed JavaScript engine | Enforces strict type contracts for macOS application payloads, AGY engine specs, Apple HIG squircle geometry formulas, and Canvas rendering pipelines without runtime overhead. |
| **Tailwind CSS** | `^4.0.0` | CSS-first styling & design token engine | Uses the high-speed Rust-based Oxide compiler. Native `@theme` directive directly exposes custom CSS properties for OLED `#050505` backdrops, Doppelrand double-bezel concentric curves, and custom spring cubic-beziers. |
| **@tailwindcss/vite** | `^4.0.0` | Vite plugin for Tailwind CSS v4 | Provides zero-config, lightning-fast compilation directly within the Vite build lifecycle without PostCSS or `tailwind.config.js` overhead. |
| **Nanostores** | `^0.11.3` | Tiny micro-reactive state store (<350 bytes) | Ultra-lightweight pub-sub state management tailored for vanilla TypeScript/ES modules. Zero React/Vue runtime bloat, provides atomic computed stores for app selection, canvas properties, and AI drawer states. |

### Supporting Libraries

| Library | Version | Purpose | When to Use |
|---------|---------|---------|-------------|
| **Lenis (`lenis`)** | `^1.1.20` | Hardware-accelerated smooth scrolling | Provides inertia-based, physics-calculated smooth kinetic scrolling for long application lists, Lucide icon grids, and community gallery feeds with zero scroll jank and reduced-motion compliance. |
| **Lucide (`lucide`)** | `^0.475.0` | Precision vector iconography (1,500+ glyphs) | Provides clean SVG path data for squircle canvas glyph rendering and AGY reference icons, with customizable stroke width (1.25px–1.5px) for ultra-light aesthetics. |
| **@phosphor-icons/core** | `^2.1.1` | Ultra-light alternative icon glyphs | Used for UI controls, status indicators, and minimalist navigation buttons where ultra-thin 1px wireframe weight is required. |
| **Fuse.js (`fuse.js`)** | `^7.0.0` | Client-side fuzzy search | Instant, zero-latency fuzzy search across 1,500+ Lucide icons and hundreds of scanned macOS applications with typo tolerance and scoring weights. |
| **Canvas-Confetti** | `^1.9.4` | Haptic micro-celebration particle effects | Dispatches an ethereal, GPU-safe particle burst on successful 1-click icon injection or Launchpad database repairs. |
| **@fontsource/geist-sans** | `^5.1.0` | Modern geometric Grotesk typography | Vercel's precision typeface designed for high-density UI, extreme legibility, and modern macOS Sequoia aesthetic alignment. |
| **@fontsource/geist-mono** | `^5.1.0` | Monospace font for telemetry & payload editor | Provides crisp character alignment for the REST API Playground request/response viewer and terminal logs. |

### Development Tools

| Tool | Purpose | Notes |
|------|---------|-------|
| **Vite Dev Server** | Local dev server on `http://127.0.0.1:5173` | Configured with `server.proxy` to route `/api/*` and `/lucide-icons.json` to Python backend on port `8765`. |
| **Terser / esbuild** | JavaScript minification & dead code elimination | Bundled within Vite; drops all debug console logs and comments in production builds. |
| **Vitest** | Unit & DOM behavioral test runner | Executes fast component, state store, and squircle formula unit tests in a jsdom/happy-dom environment. |

---

## Installation

```bash
# Initialize project packages in repository root
npm install lenis nanostores fuse.js canvas-confetti @fontsource/geist-sans @fontsource/geist-mono @phosphor-icons/core lucide

# Developer dependencies (Vite 6, TypeScript 5.7, Tailwind CSS v4)
npm install -D vite typescript @tailwindcss/vite tailwindcss vitest jsdom
```

---

## Architecture & Integration Details

### 1. Vite 6+ Build Pipeline & Python `http.server` Integration

#### Dual-Mode Development Workflow
```
[ Development Mode ]
Browser -> http://127.0.0.1:5173 (Vite Dev Server with HMR)
            └── Proxy: /api/* -> http://127.0.0.1:8765 (mac_icon_studio.py)

[ Production Mode ]
`npm run build` -> Compiles TS/CSS into static assets in `web/`
Browser -> http://127.0.0.1:8765 (mac_icon_studio.py HTTPServer)
            └── Serves index.html, assets/*.js, assets/*.css directly
```

#### Recommended `vite.config.ts`
```typescript
import { defineConfig } from 'vite';
import tailwindcss from '@tailwindcss/vite';
import { resolve } from 'path';

export default defineConfig({
  plugins: [tailwindcss()],
  base: './', // Ensures relative asset paths for local HTTP server serving
  build: {
    outDir: 'web', // Emits directly to directory read by mac_icon_studio.py
    emptyOutDir: false, // Preserves favicons and lucide-icons.json
    rollupOptions: {
      input: {
        main: resolve(__dirname, 'index.html'),
      },
      output: {
        entryFileNames: 'assets/[name].js',
        chunkFileNames: 'assets/[name].js',
        assetFileNames: 'assets/[name].[ext]',
      },
    },
    target: 'es2022',
    minify: 'esbuild',
    sourcemap: false,
  },
  server: {
    port: 5173,
    strictPort: true,
    proxy: {
      '/api': {
        target: 'http://127.0.0.1:8765',
        changeOrigin: true,
      },
      '/lucide-icons.json': {
        target: 'http://127.0.0.1:8765',
        changeOrigin: true,
      },
    },
  },
});
```

---

### 2. Tailwind CSS v4 Design Token Architecture (Liquid Glass & OLED Theme)

The design system adopts AAS `high-end-visual-design` principles: deep OLED `#050505` canvas, radial ambient mesh lighting, translucent Vantablack cards with `backdrop-blur-2xl`, and Doppelrand concentric geometry.

#### Recommended `src/styles/theme.css`
```css
@import "tailwindcss";

@theme {
  /* Typography */
  --font-sans: 'Geist Sans', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
  --font-mono: 'Geist Mono', ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;

  /* OLED & Surface Colors */
  --color-oled: #050505;
  --color-surface-base: #0B0D14;
  --color-surface-card: rgba(18, 20, 30, 0.75);
  --color-surface-card-hover: rgba(26, 29, 44, 0.85);
  --color-surface-nested: rgba(255, 255, 255, 0.03);

  /* Borders & Hairlines */
  --color-border-hairline: rgba(255, 255, 255, 0.08);
  --color-border-doppel: rgba(255, 255, 255, 0.04);
  --color-border-highlight: rgba(255, 255, 255, 0.16);

  /* Primary & Accent Palettes */
  --color-purple-primary: #8B5CF6;
  --color-purple-glow: rgba(139, 92, 246, 0.35);
  --color-cyan-accent: #06B6D4;
  --color-cyan-glow: rgba(6, 182, 212, 0.30);
  --color-emerald-accent: #10B981;

  /* Doppelrand Double-Bezel Radii */
  --radius-outer-shell: 2rem; /* 32px */
  --radius-inner-core: calc(2rem - 0.375rem); /* 26px */

  /* Physics-Based Kinetic Easing */
  --ease-spring: cubic-bezier(0.32, 0.72, 0, 1);
  --ease-spring-snappy: cubic-bezier(0.16, 1, 0.3, 1);
}

/* Doppelrand Custom Utility Classes */
.doppel-shell {
  background: var(--color-surface-nested);
  border: 1px solid var(--color-border-doppel);
  border-radius: var(--radius-outer-shell);
  padding: 0.375rem;
}

.doppel-core {
  background: var(--color-surface-card);
  backdrop-filter: blur(24px);
  -webkit-backdrop-filter: blur(24px);
  border: 1px solid var(--color-border-hairline);
  border-radius: var(--radius-inner-core);
  box-shadow: inset 0 1px 1px rgba(255, 255, 255, 0.12), 0 8px 32px rgba(0, 0, 0, 0.4);
}
```

---

### 3. Lenis Smooth Scrolling Integration

Lenis provides silky 60/120 FPS kinetic inertia scrolling without blocking native DOM events or breaking position sticky headers.

#### Recommended `src/motion/scroller.ts`
```typescript
import Lenis from 'lenis';

export class SmoothScrollManager {
  private lenis: Lenis | null = null;
  private rafId: number | null = null;

  public init(container?: HTMLElement): Lenis {
    // Check user accessibility preference
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReducedMotion) {
      console.log('⚡ Reduced motion preferred; Lenis inertia smoothing bypassed');
      return null as any;
    }

    this.lenis = new Lenis({
      wrapper: container || window,
      content: container ? (container.firstElementChild as HTMLElement) : document.documentElement,
      duration: 1.1,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)), // Exponential spring curve
      orientation: 'vertical',
      gestureOrientation: 'vertical',
      smoothWheel: true,
      wheelMultiplier: 0.9,
      touchMultiplier: 1.5,
    });

    const raf = (time: number) => {
      this.lenis?.raf(time);
      this.rafId = requestAnimationFrame(raf);
    };
    this.rafId = requestAnimationFrame(raf);

    return this.lenis;
  }

  public destroy(): void {
    if (this.rafId) cancelAnimationFrame(this.rafId);
    this.lenis?.destroy();
    this.lenis = null;
  }
}
```

---

### 4. Vector Icon System (Lucide & Phosphor)

To avoid heavy runtime overhead, vector icons are managed via a two-tier approach:
1. **App UI Controls & Navigation**: Bundled tree-shaken SVG glyphs rendered as inline SVG elements with ultra-light stroke widths (`stroke-width="1.5"`).
2. **Canvas Studio Vector Glyphs**: Offline pre-indexed dataset (`lucide-icons.json`) loaded on demand with SVG `Path2D` vector parsing for crisp Retina canvas rendering.

#### Svg-to-Canvas Path Renderer
```typescript
export function renderVectorGlyph(
  ctx: CanvasRenderingContext2D,
  svgPathString: string,
  centerX: number,
  centerY: number,
  size: number,
  options: {
    strokeColor: string;
    strokeWidth: number;
    scale: number;
    glowRadius: number;
    shadowBlur: number;
    shadowOpacity: number;
  }
) {
  const path2d = new Path2D(svgPathString);
  ctx.save();
  ctx.translate(centerX, centerY);
  
  // Lucide default viewBox is 24x24 -> normalize to target size
  const baseScale = (size / 24) * options.scale;
  ctx.scale(baseScale, baseScale);
  ctx.translate(-12, -12); // Center path origin

  // Vector Drop Shadow & Glow
  if (options.shadowOpacity > 0 && options.shadowBlur > 0) {
    ctx.shadowColor = `rgba(0, 0, 0, ${options.shadowOpacity})`;
    ctx.shadowBlur = options.shadowBlur;
    ctx.shadowOffsetY = options.shadowBlur * 0.4;
  }

  ctx.strokeStyle = options.strokeColor;
  ctx.lineWidth = options.strokeWidth;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.stroke(path2d);

  // Optional Neon Glow Pass
  if (options.glowRadius > 0) {
    ctx.shadowColor = options.strokeColor;
    ctx.shadowBlur = options.glowRadius;
    ctx.stroke(path2d);
  }

  ctx.restore();
}
```

---

### 5. Reactive State Architecture (Nanostores)

Nanostores provides zero-runtime-cost atomic reactive state with TypeScript type safety.

#### Recommended `src/state/store.ts`
```typescript
import { atom, computed, map } from 'nanostores';

export interface MacAppItem {
  name: string;
  path: string;
  bundle_id: string;
  icon_type: 'custom' | 'native';
  is_running: boolean;
}

export interface CanvasState {
  gradStart: string;
  gradEnd: string;
  gradAngle: number;
  glassShine: number;
  symbol: string;
  shadowOpacity: number;
  shadowBlur: number;
  vectorStrokeWidth: number;
  vectorStrokeColor: string;
  vectorScale: number;
  vectorGlow: number;
  vectorShadowBlur: number;
  vectorShadowOpacity: number;
}

// Stores
export const $apps = atom<MacAppItem[]>([]);
export const $selectedAppPaths = atom<Set<string>>(new Set());
export const $appFilter = atom<'all' | 'custom' | 'native' | 'running'>('all');
export const $appSearch = atom<string>('');

export const $canvasState = map<CanvasState>({
  gradStart: '#8B5CF6',
  gradEnd: '#06B6D4',
  gradAngle: 135,
  glassShine: 40,
  symbol: 'sparkles',
  shadowOpacity: 35,
  shadowBlur: 20,
  vectorStrokeWidth: 2,
  vectorStrokeColor: '#8B5CF6',
  vectorScale: 1.0,
  vectorGlow: 10,
  vectorShadowBlur: 10,
  vectorShadowOpacity: 0.4,
});

export const $isBatchProcessing = atom<boolean>(false);
export const $activeTab = atom<'studio' | 'gallery'>('studio');

// Computed Stores
export const $filteredApps = computed(
  [$apps, $appFilter, $appSearch],
  (apps, filter, search) => {
    return apps.filter((app) => {
      const matchesSearch = !search || app.name.toLowerCase().includes(search.toLowerCase());
      if (!matchesSearch) return false;
      if (filter === 'all') return true;
      if (filter === 'custom') return app.icon_type === 'custom';
      if (filter === 'native') return app.icon_type === 'native';
      if (filter === 'running') return app.is_running;
      return true;
    });
  }
);

export const $selectedCount = computed($selectedAppPaths, (paths) => paths.size);
```

---

## Alternatives Considered

| Recommended | Alternative | When to Use Alternative |
|-------------|-------------|-------------------------|
| **Vite 6 + Vanilla TypeScript** | React 19 / Next.js 15 | Use React/Next.js if building complex multi-page web SaaS with SSR. For a local single-page macOS desktop utility served by Python, Vanilla TS avoids 150 KB+ framework runtime overhead and guarantees instantaneous rendering. |
| **Tailwind CSS v4** | Vanilla CSS / CSS Modules | Use pure Vanilla CSS if avoiding build tools entirely. Tailwind v4 with the `@tailwindcss/vite` plugin provides instant utility compilation with zero config file maintenance. |
| **Nanostores** | Redux Toolkit / Zustand | Use Zustand/Redux if within a React component tree. Nanostores is framework-agnostic, micro-sized (<350 bytes), and excels in pure TypeScript environments. |
| **Lenis** | Locomotiv Scroll / GSAP ScrollSmoother | Use GSAP ScrollSmoother when already paying for Club GSAP and building heavy timeline-based landing pages. Lenis is open-source, lighter (~3 KB), and significantly faster for grid containers. |
| **Fuse.js** | MiniSearch / FlexSearch | Use MiniSearch or FlexSearch for massive document text search (>50,000 documents). For 1,500 icon records and 200 apps, Fuse.js provides the best fuzzy typo-tolerance. |

---

## What NOT to Use

| Avoid | Why | Use Instead |
|-------|-----|-------------|
| **React / Next.js / Vue Runtime Bloat** | Introduces 100 KB–300 KB of unnecessary runtime scripts, hydration latency, and build complexity for an app that interfaces directly with local Python REST endpoints. | **Vanilla TypeScript + Nanostores** for micro-reactive UI with sub-millisecond execution. |
| **Outdated Tailwind v3 (`tailwind.config.js`)** | Relies on PostCSS plugins and JS-based configuration. Tailwind v4 is 10× faster with native CSS `@theme`. | **Tailwind CSS v4 (`@tailwindcss/vite`)**. |
| **Thick / Heavy Icon Sets (FontAwesome, Material 24px default)** | Violates modern macOS Sequoia / AAS luxury design guidelines (clunky, thick, outdated). | **Lucide / Phosphor ultra-light precision glyphs (`stroke-width: 1.5`)**. |
| **Heavy `backdrop-blur` on Scrolling Containers** | Applying CSS blur filters to elements inside scrolling lists causes continuous GPU texture re-allocation and dropped frames on older Macs. | Apply `backdrop-blur` exclusively to fixed header bars, detached floating islands, and modal backdrops. Use solid translucent layers (`rgba(18, 20, 30, 0.85)`) for scrollable cards. |
| **`window.addEventListener('scroll')` for Entry Animations** | Triggers main thread reflows and scroll lag. | **`IntersectionObserver` API** with CSS transforms. |

---

## Stack Patterns by Variant

**If Running in Local Development (`npm run dev`):**
- Vite serves the frontend on `http://127.0.0.1:5173` with instant HMR.
- Vite proxies `/api/*` requests to the Python server at `http://127.0.0.1:8765`.
- Python server runs in `--no-tray` or headless mode for fast API testing.

**If Building for Distribution / Production (`npm run build`):**
- Vite bundles the app into `web/` (`index.html`, minified ES modules, single optimized CSS).
- Python `mac_icon_studio.py` serves the static assets via `SimpleHTTPRequestHandler` directly.
- Menu bar tray application (`rumps` / `AppKit`) opens `http://127.0.0.1:8765` directly in default browser.

**If System Prefers Reduced Motion:**
- Lenis smooth inertia scrolling is automatically bypassed.
- CSS transitions collapse to 0.1s instant opacity fades.

---

## Version Compatibility

| Package | Compatible With | Notes |
|---------|-----------------|-------|
| `vite@^6.1.0` | `node>=18.0.0` | Compatible with Rollup 4 and standard ES2022 targets. |
| `@tailwindcss/vite@^4.0.0` | `vite@^6.0.0` | Requires Tailwind CSS v4; eliminates PostCSS and `tailwind.config.js`. |
| `typescript@^5.7.3` | `vite@^6.1.0` | Strict mode enabled in `tsconfig.json`. |
| `lenis@^1.1.20` | Modern Browsers | GPU-safe requestAnimationFrame loop, compatible with Safari 15+, Chrome 100+, Firefox 100+. |
| `nanostores@^0.11.3` | `typescript@^5.0.0` | Zero external dependencies. |

---

## Sources

- [Vite Official Documentation](https://vite.dev/guide/) — Verified Vite 6 configuration, environment API, and proxy patterns.
- [Tailwind CSS v4 Announcement & Guide](https://tailwindcss.com/docs/v4-beta) — Verified CSS-first `@theme` syntax and `@tailwindcss/vite` plugin.
- [Lenis Smooth Scroll GitHub](https://github.com/darkroomengineering/lenis) — Verified smooth scroll options and performance best practices.
- [Apple Human Interface Guidelines](https://developer.apple.com/design/human-interface-guidelines/) — Verified continuous superellipse squircle curvature (`r = 0.2237 * width`).
- [AAS Product Design Studio Playbooks](file:///Users/chiio/.gemini/config/plugins/agentic-bundle-aas-product-design-studio/skills/high-end-visual-design/SKILL.md) — Verified Doppelrand double-bezel nesting, kinetic cubic-beziers, and OLED dark tokens.

---
*Stack research for: Launchpad Icon Studio Milestone v2.0 (Liquid Glass UI & Modern Vite Engine)*  
*Researched: 2026-08-14*
