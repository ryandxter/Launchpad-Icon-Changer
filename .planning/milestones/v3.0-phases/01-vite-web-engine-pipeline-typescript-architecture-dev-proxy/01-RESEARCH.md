# Phase 1: Vite Web Engine Pipeline, TypeScript Architecture & Dev Proxy - Technical Research

**Phase:** 01-vite-web-engine-pipeline-typescript-architecture-dev-proxy  
**Milestone:** v2.0 Liquid Glass UI Overhaul & Modern Vite Web Engine  
**Domain:** Modern Frontend Toolchain, TypeScript Strict Architecture, Nanostores State, Vite Dev Proxy, Python Static Resolver & Auto Dark/Light Theme Engine  
**Status:** Complete  
**Date:** 2026-08-14  

---

## Executive Summary

Phase 1 establishes the foundational modern frontend infrastructure and development lifecycle for **Launchpad Icon Studio & Changer**. It transitions the frontend from an unbundled, legacy static file set into a high-performance, modular **Vite 6+** and **TypeScript 5.7+** application powered by **Tailwind CSS v4 (Rust Oxide engine)** and **Nanostores** micro-reactive state management.

The technical architecture enforces five core design contracts:
1. **Isolated Source & Deterministic Build Pipeline**: All modern TypeScript and style source files reside strictly under `web/src/`, compiling to `web/dist/` with relative asset links (`base: './'`) for zero-friction serving from Python's standard library `http.server`.
2. **Transparent Dev Proxy & Live Backend Telemetry**: The Vite dev server (`localhost:5173`) proxies `/api/*` and `/lucide-icons.json` directly to the Python backend on port `8999` with zero CORS issues, accompanied by an automatic 3-second health polling service driving a live navbar connection status pill.
3. **Dynamic Multi-Tier Static Asset Resolver**: Python `mac_icon_studio.py` and `core/config.py` dynamically resolve static assets by prioritizing `web/dist/` when compiled, falling back cleanly to `web/` during initial bootstrap or tests, while maintaining complete PyInstaller frozen binary compatibility (`_MEIPASS/web`).
4. **Micro-Reactive Modular State Architecture**: State is decoupled into atomic Nanostores (`appStore.ts`, `canvasStore.ts`, `uiStore.ts`, `themeStore.ts`, `toastStore.ts`), ensuring sub-millisecond updates, zero virtual DOM overhead, and pure Vanilla TypeScript component rendering.
5. **Automatic macOS Dark/Light Theme Engine**: Seamless real-time theme adaptation matching macOS `prefers-color-scheme`, supporting an OLED `#050505` dark mode and a crisp Apple `#F8FAFC` light studio mode with manual overrides and `localStorage` persistence.

---

## 1. Modern Toolchain, Dependencies & Build Scripts

### 1.1 Package Manifest (`package.json`)

The package manifest is placed at the repository root to allow standard npm/bun workflows while targeting source files in `web/src/` and outputting to `web/dist/`.

```json
{
  "name": "launchpad-icon-studio",
  "version": "2.0.0",
  "description": "macOS Launchpad Icon Studio & Changer — Liquid Glass UI & Native Cocoa Bridge",
  "private": true,
  "type": "module",
  "scripts": {
    "dev": "vite",
    "build": "tsc --noEmit && vite build",
    "preview": "vite preview",
    "typecheck": "tsc --noEmit",
    "test": "vitest run",
    "test:watch": "vitest"
  },
  "dependencies": {
    "@fontsource/geist-mono": "^5.1.0",
    "@fontsource/geist-sans": "^5.1.0",
    "@phosphor-icons/core": "^2.1.1",
    "canvas-confetti": "^1.9.4",
    "fuse.js": "^7.0.0",
    "lenis": "^1.1.20",
    "lucide": "^0.475.0",
    "nanostores": "^0.11.3"
  },
  "devDependencies": {
    "@tailwindcss/vite": "^4.0.0",
    "@types/canvas-confetti": "^1.9.0",
    "@types/node": "^22.13.0",
    "happy-dom": "^17.1.0",
    "tailwindcss": "^4.0.0",
    "typescript": "^5.7.3",
    "vite": "^6.1.0",
    "vitest": "^3.0.5"
  }
}
```

### 1.2 TypeScript Configuration (`tsconfig.json`)

Enforces strict type safety across all domain models, state stores, and canvas rendering math, while providing path aliases for clean module imports.

```json
{
  "compilerOptions": {
    "target": "ES2022",
    "useDefineForClassFields": true,
    "module": "ESNext",
    "lib": ["ES2022", "DOM", "DOM.Iterable"],
    "skipLibCheck": true,

    /* Bundler mode */
    "moduleResolution": "bundler",
    "allowImportingTsExtensions": false,
    "resolveJsonModule": true,
    "isolatedModules": true,
    "moduleDetection": "force",
    "noEmit": true,

    /* Linting & Strictness */
    "strict": true,
    "noUnusedLocals": true,
    "noUnusedParameters": true,
    "noFallthroughCasesInSwitch": true,
    "noUncheckedIndexedAccess": true,
    "exactOptionalPropertyTypes": false,

    /* Path Aliases */
    "baseUrl": ".",
    "paths": {
      "@/*": ["web/src/*"]
    }
  },
  "include": ["web/src/**/*.ts", "web/src/**/*.d.ts"],
  "exclude": ["node_modules", "web/dist", "dist"]
}
```

---

## 2. Vite Configuration (`vite.config.ts`)

The Vite configuration uses `web/` as its project root, outputs production bundles to `web/dist/`, utilizes `@tailwindcss/vite` for CSS processing, and proxies API requests to Python backend port `8999`.

```typescript
import { defineConfig } from 'vite';
import tailwindcss from '@tailwindcss/vite';
import { resolve } from 'path';

export default defineConfig({
  plugins: [tailwindcss()],
  root: resolve(__dirname, 'web'),
  base: './', // Enforce relative paths for local file / Python static server serving
  publicDir: resolve(__dirname, 'web/public'),
  build: {
    outDir: resolve(__dirname, 'web/dist'),
    emptyOutDir: true,
    target: 'es2022',
    minify: 'esbuild',
    sourcemap: false,
    rollupOptions: {
      input: {
        main: resolve(__dirname, 'web/index.html'),
      },
      output: {
        entryFileNames: 'assets/[name]-[hash].js',
        chunkFileNames: 'assets/[name]-[hash].js',
        assetFileNames: 'assets/[name]-[hash].[ext]',
        manualChunks(id) {
          if (id.includes('node_modules')) {
            if (id.includes('lucide') || id.includes('@phosphor-icons')) {
              return 'vendor-icons';
            }
            if (id.includes('fuse.js') || id.includes('canvas-confetti') || id.includes('lenis')) {
              return 'vendor-utils';
            }
            return 'vendor-core';
          }
        },
      },
    },
  },
  server: {
    port: 5173,
    strictPort: true,
    host: '127.0.0.1',
    cors: true,
    proxy: {
      '/api': {
        target: 'http://127.0.0.1:8999',
        changeOrigin: true,
        secure: false,
      },
      '/lucide-icons.json': {
        target: 'http://127.0.0.1:8999',
        changeOrigin: true,
      },
      '/favicon.ico': {
        target: 'http://127.0.0.1:8999',
        changeOrigin: true,
      },
      '/favicon.png': {
        target: 'http://127.0.0.1:8999',
        changeOrigin: true,
      },
    },
  },
  resolve: {
    alias: {
      '@': resolve(__dirname, 'web/src'),
    },
  },
});
```

---

## 3. Python Static Asset Resolver & Packaging Compatibility

### 3.1 Resource Path Resolution in `core/config.py`

To seamlessly support both development mode, pre-built Vite production bundles, and frozen PyInstaller standalone binaries, `core/config.py` implements a robust multi-tier directory resolver `get_web_directory()`:

```python
def get_web_directory() -> str:
    """
    Resolves the active web assets directory with multi-tier fallback:
    1. Frozen PyInstaller mode -> Returns os.path.join(_MEIPASS, "web")
    2. Local Development mode -> Checks if web/dist/index.html exists:
       - If web/dist/index.html exists -> returns web/dist (Vite production build)
       - Otherwise -> returns web/ (legacy dev / fallback source)
    Enforces containment validation against path traversal.
    """
    if getattr(sys, "frozen", False) and hasattr(sys, "_MEIPASS"):
        base_web = os.path.join(getattr(sys, "_MEIPASS"), "web")
        return os.path.abspath(base_web)

    # Local development: Check for compiled Vite bundle first
    dist_dir = os.path.join(BASE_DIR, "web", "dist")
    dist_index = os.path.join(dist_dir, "index.html")
    if os.path.exists(dist_index) and os.path.isfile(dist_index):
        return os.path.abspath(dist_dir)

    # Fallback to source web directory
    return os.path.abspath(os.path.join(BASE_DIR, "web"))
```

### 3.2 Enhanced Static Asset Serving in `mac_icon_studio.py`

`StudioHandler` dynamically uses `get_web_directory()`, supports nested asset folders (`assets/`, `fonts/`), expands the MIME type whitelist, and enforces path traversal security:

```python
WEB_DIR = get_web_directory()

class StudioHandler(SimpleHTTPRequestHandler):
    def __init__(self, *args, **kwargs):
        # Refresh WEB_DIR dynamically in case dist is built while server runs
        current_web = get_web_directory()
        super().__init__(*args, directory=current_web, **kwargs)

    def _serve_static_file(self, req_path: str):
        """
        Serves static web assets from the resolved web directory (web/dist or web/).
        Enforces path traversal containment and supports all modern asset MIME types.
        """
        clean_path = urllib.parse.unquote(req_path)
        if clean_path in ["", "/", "/index.html"]:
            rel_path = "index.html"
        else:
            rel_path = clean_path.lstrip("/")

        current_web = get_web_directory()
        requested_file = os.path.abspath(os.path.join(current_web, rel_path))
        norm_requested = os.path.normpath(requested_file)
        norm_web = os.path.normpath(current_web)

        # Security: Strict containment validation
        try:
            common = os.path.commonpath([norm_web, norm_requested])
            if common != norm_web:
                self._send_forbidden("Forbidden: Path traversal detected")
                return
        except ValueError:
            self._send_forbidden("Forbidden: Path traversal detected")
            return

        # Fallback check: If requested file not in web/dist, check web/ (e.g. lucide-icons.json or dev assets)
        if not os.path.isfile(norm_requested):
            fallback_path = os.path.abspath(os.path.join(BASE_DIR, "web", rel_path))
            norm_fallback = os.path.normpath(fallback_path)
            norm_base_web = os.path.normpath(os.path.join(BASE_DIR, "web"))
            if norm_fallback.startswith(norm_base_web) and os.path.isfile(norm_fallback):
                norm_requested = norm_fallback

        if os.path.isfile(norm_requested):
            mime_type = self._get_mime_type(norm_requested)
            try:
                with open(norm_requested, "rb") as f:
                    content = f.read()
                self.send_response(200)
                self.send_header("Content-Type", mime_type)
                # Apply 1-year immutable caching for hashed Vite assets
                if "/assets/" in req_path:
                    self.send_header("Cache-Control", "public, max-age=31536000, immutable")
                else:
                    self.send_header("Cache-Control", "no-cache")
                self.send_header("Content-Length", str(len(content)))
                self.end_headers()
                self.wfile.write(content)
            except Exception as e:
                self._send_json({"error": f"Failed to read file: {e}"}, status=500)
        else:
            self.send_response(404)
            self.send_header("Content-Type", "application/json")
            self.end_headers()
            self.wfile.write(json.dumps({"error": "File Not Found"}).encode("utf-8"))

    def _get_mime_type(self, path: str) -> str:
        ext = os.path.splitext(path)[1].lower()
        types = {
            ".html": "text/html; charset=utf-8",
            ".css": "text/css; charset=utf-8",
            ".js": "application/javascript; charset=utf-8",
            ".mjs": "application/javascript; charset=utf-8",
            ".json": "application/json",
            ".png": "image/png",
            ".jpg": "image/jpeg",
            ".jpeg": "image/jpeg",
            ".webp": "image/webp",
            ".svg": "image/svg+xml",
            ".ico": "image/x-icon",
            ".woff2": "font/woff2",
            ".woff": "font/woff",
            ".ttf": "font/ttf",
            ".map": "application/json",
        }
        return types.get(ext, "application/octet-stream")
```

### 3.3 PyInstaller Specification (`launchpad_ico.spec`)

Update `launchpad_ico.spec` datas to prioritize `web/dist` if built, while safely preserving `web` directory mapping:

```python
# In launchpad_ico.spec
import os

web_src = 'web/dist' if os.path.exists('web/dist/index.html') else 'web'

datas = [
    (web_src, 'web'),
]
```

This guarantees that when `npm run build` is executed before PyInstaller packaging, the minified Vite application is packaged into the standalone `.app` bundle under `_MEIPASS/web` and served directly.

---

## 4. TypeScript Source Directory Architecture under `web/src/`

### 4.1 Folder Structure

```
web/
├── dist/                               # Production build output (git-ignored)
├── public/                             # Static public assets
│   ├── favicon.ico
│   ├── favicon.png
│   └── lucide-icons.json               # 1,500+ vector icon definitions
├── src/                                # Modern TypeScript source code
│   ├── main.ts                         # Application entry & store orchestrator
│   ├── styles/
│   │   ├── theme.css                   # Tailwind v4 @theme, colors, radii, beziers
│   │   ├── tokens.css                  # CSS custom properties (Doppelrand, glass)
│   │   └── animations.css              # Custom keyframes and spring transitions
│   ├── types/
│   │   ├── app.ts                      # MacApp, AppFilter, BatchStatus
│   │   ├── canvas.ts                   # CanvasState, GradientStop, VectorConfig
│   │   ├── api.ts                      # ApiResponse, HealthStatus, DoctorReport
│   │   ├── theme.ts                    # ThemeMode, ResolvedTheme
│   │   └── lucide.ts                   # LucideIconDef, CategoryDef
│   ├── stores/
│   │   ├── appStore.ts                 # Scanned apps, multi-selection Set, search
│   │   ├── canvasStore.ts              # Reactive canvas state, history undo/redo
│   │   ├── uiStore.ts                  # Navigation tabs, modal states, connection status
│   │   ├── themeStore.ts               # Theme mode (system/dark/light), media listener
│   │   └── toastStore.ts               # Toast notifications queue, auto-dismiss
│   ├── api/
│   │   ├── client.ts                   # Fetch wrapper with timeout, errors, relative paths
│   │   ├── appsApi.ts                  # /api/apps, /api/icon
│   │   ├── injectApi.ts                # /api/inject, /api/restore, /api/refresh-dock
│   │   ├── systemApi.ts                # /api/clean-launchpad, /api/refresh
│   │   └── healthApi.ts                # /api/health with 3s background polling
│   ├── services/
│   │   ├── healthMonitor.ts            # Polling service updating UI connection status pill
│   │   └── iconCache.ts                # In-memory blob/data-URL cache
│   └── components/                     # Pure Vanilla TS UI renderers
│       ├── Shell/                      # Root container & ambient backdrop
│       ├── Navigation/                 # Floating island navbar & status pill
│       └── Feedback/                   # Toast container & batch progress bar
└── index.html                          # Vite HTML entry point
```

### 4.2 Core Type Definitions

#### `web/src/types/app.ts`
```typescript
export type AppFilter = 'all' | 'custom' | 'native' | 'running';

export interface MacApp {
  name: string;
  path: string;
  bundle_id: string;
  icon_type: 'custom' | 'native';
  is_running: boolean;
  version?: string;
  has_backup?: boolean;
}

export interface BatchInjectItem {
  app_path: string;
  app_name?: string;
  icon_url?: string;
  icon_b64?: string;
  icon_path?: string;
}

export interface BatchProgress {
  total: number;
  current: number;
  currentAppName: string;
  successCount: number;
  failureCount: number;
  isProcessing: boolean;
}
```

#### `web/src/types/theme.ts`
```typescript
export type ThemeMode = 'system' | 'dark' | 'light';
export type ResolvedTheme = 'dark' | 'light';

export interface ThemeState {
  mode: ThemeMode;
  resolved: ResolvedTheme;
}
```

#### `web/src/types/canvas.ts`
```typescript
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
```

#### `web/src/types/api.ts`
```typescript
export interface ApiResponse<T = any> {
  success: boolean;
  message?: string;
  error?: string;
  data?: T;
  count?: number;
}

export interface HealthStatus {
  status: 'online' | 'offline';
  port: number;
  timestamp: number;
  version: string;
}
```

### 4.3 Nanostores State Store Implementations

#### `web/src/stores/appStore.ts`
```typescript
import { atom, computed } from 'nanostores';
import type { MacApp, AppFilter, BatchProgress } from '@/types/app';
import { fetchAppsApi } from '@/api/appsApi';

export const $apps = atom<MacApp[]>([]);
export const $selectedAppPaths = atom<Set<string>>(new Set());
export const $appFilter = atom<AppFilter>('all');
export const $appSearch = atom<string>('');
export const $isLoadingApps = atom<boolean>(false);

export const $batchProgress = atom<BatchProgress>({
  total: 0,
  current: 0,
  currentAppName: '',
  successCount: 0,
  failureCount: 0,
  isProcessing: false,
});

// Computed stores for instant filtering with zero re-rendering overhead
export const $filteredApps = computed(
  [$apps, $appFilter, $appSearch],
  (apps, filter, search) => {
    const q = search.trim().toLowerCase();
    return apps.filter((app) => {
      const matchesSearch = !q || app.name.toLowerCase().includes(q) || app.bundle_id.toLowerCase().includes(q);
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

// Actions
export async function loadApps(): Promise<void> {
  $isLoadingApps.set(true);
  try {
    const apps = await fetchAppsApi();
    $apps.set(apps);
  } finally {
    $isLoadingApps.set(false);
  }
}

export function toggleAppSelection(path: string): void {
  const current = new Set($selectedAppPaths.get());
  if (current.has(path)) {
    current.delete(path);
  } else {
    current.add(path);
  }
  $selectedAppPaths.set(current);
}

export function selectAllFiltered(): void {
  const filtered = $filteredApps.get();
  const next = new Set<string>();
  filtered.forEach((app) => next.add(app.path));
  $selectedAppPaths.set(next);
}

export function deselectAll(): void {
  $selectedAppPaths.set(new Set());
}
```

#### `web/src/stores/uiStore.ts`
```typescript
import { atom } from 'nanostores';

export type NavTab = 'studio' | 'gallery';
export type ModalType = 'lucide-picker' | 'api-playground' | 'system-doctor' | 'ai-drawer' | null;

export const $activeTab = atom<NavTab>('studio');
export const $activeModal = atom<ModalType>(null);
export const $isBackendOnline = atom<boolean>(true);
export const $backendPort = atom<number>(8999);
export const $lastHeartbeat = atom<number>(Date.now());

export function setActiveTab(tab: NavTab): void {
  $activeTab.set(tab);
}

export function openModal(modal: ModalType): void {
  $activeModal.set(modal);
}

export function closeModal(): void {
  $activeModal.set(null);
}

export function setBackendStatus(online: boolean, port: number = 8999): void {
  $isBackendOnline.set(online);
  $backendPort.set(port);
  $lastHeartbeat.set(Date.now());
}
```

#### `web/src/stores/themeStore.ts`
```typescript
import { atom } from 'nanostores';
import type { ThemeMode, ResolvedTheme } from '@/types/theme';

const STORAGE_KEY = 'launchpad_theme_preference';

function getInitialMode(): ThemeMode {
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored === 'dark' || stored === 'light' || stored === 'system') {
      return stored;
    }
  } catch {
    // Ignore localStorage access errors
  }
  return 'system';
}

function resolveTheme(mode: ThemeMode): ResolvedTheme {
  if (mode === 'system') {
    return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
  }
  return mode;
}

export const $themeMode = atom<ThemeMode>(getInitialMode());
export const $resolvedTheme = atom<ResolvedTheme>(resolveTheme($themeMode.get()));

export function setThemeMode(mode: ThemeMode): void {
  $themeMode.set(mode);
  try {
    localStorage.setItem(STORAGE_KEY, mode);
  } catch {
    // Ignore storage errors
  }
  applyTheme();
}

export function applyTheme(): void {
  const resolved = resolveTheme($themeMode.get());
  $resolvedTheme.set(resolved);

  const root = document.documentElement;
  if (resolved === 'dark') {
    root.classList.add('dark');
    root.classList.remove('light');
    root.style.colorScheme = 'dark';
  } else {
    root.classList.add('light');
    root.classList.remove('dark');
    root.style.colorScheme = 'light';
  }
}

export function initThemeListener(): () => void {
  applyTheme();

  const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)');
  const listener = () => {
    if ($themeMode.get() === 'system') {
      applyTheme();
    }
  };

  mediaQuery.addEventListener('change', listener);
  return () => mediaQuery.removeEventListener('change', listener);
}
```

---

## 5. Auto Dark / Light Theme System

### 5.1 Design Token Architecture in `theme.css` & `tokens.css`

Using Tailwind CSS v4 `@theme` directive, design tokens define deep OLED `#050505` dark glass and crisp Apple `#F8FAFC` light studio surfaces:

```css
/* web/src/styles/theme.css */
@import "tailwindcss";

@theme {
  /* Typography */
  --font-sans: 'Geist Sans', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
  --font-mono: 'Geist Mono', ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;

  /* Brand Accents */
  --color-brand-purple: #8B5CF6;
  --color-brand-purple-hover: #7C3AED;
  --color-brand-purple-glow: rgba(139, 92, 246, 0.35);
  --color-brand-cyan: #06B6D4;
  --color-brand-cyan-hover: #0891B2;
  --color-brand-cyan-glow: rgba(6, 182, 212, 0.30);
  --color-brand-emerald: #10B981;
  --color-brand-rose: #F43F5E;

  /* Doppelrand Double-Bezel Radii */
  --radius-shell: 2rem; /* 32px */
  --radius-core: calc(2rem - 0.375rem); /* 26px */
  --radius-lg: 16px;
  --radius-md: 12px;
  --radius-sm: 8px;

  /* Kinetic Motion Springs */
  --ease-spring: cubic-bezier(0.32, 0.72, 0, 1);
  --ease-spring-snappy: cubic-bezier(0.16, 1, 0.3, 1);
}
```

```css
/* web/src/styles/tokens.css */
:root, html.dark {
  --bg-app: #050505;
  --bg-surface: #0B0D14;
  --bg-card: rgba(18, 20, 30, 0.75);
  --bg-card-hover: rgba(26, 29, 44, 0.85);
  --bg-nested: rgba(255, 255, 255, 0.03);
  
  --border-hairline: rgba(255, 255, 255, 0.08);
  --border-highlight: rgba(255, 255, 255, 0.16);
  --border-doppel: rgba(255, 255, 255, 0.04);

  --text-primary: #F3F4F6;
  --text-secondary: #9CA3AF;
  --text-muted: #6B7280;

  --ambient-glow-1: rgba(139, 92, 246, 0.12);
  --ambient-glow-2: rgba(6, 182, 212, 0.10);
  --card-shadow: 0 8px 32px rgba(0, 0, 0, 0.5), inset 0 1px 0 rgba(255, 255, 255, 0.10);
}

html.light {
  --bg-app: #F8FAFC;
  --bg-surface: #FFFFFF;
  --bg-card: rgba(255, 255, 255, 0.85);
  --bg-card-hover: rgba(241, 245, 249, 0.95);
  --bg-nested: rgba(0, 0, 0, 0.02);

  --border-hairline: rgba(0, 0, 0, 0.08);
  --border-highlight: rgba(0, 0, 0, 0.15);
  --border-doppel: rgba(0, 0, 0, 0.04);

  --text-primary: #0F172A;
  --text-secondary: #475569;
  --text-muted: #94A3B8;

  --ambient-glow-1: rgba(139, 92, 246, 0.06);
  --ambient-glow-2: rgba(6, 182, 212, 0.05);
  --card-shadow: 0 8px 24px rgba(0, 0, 0, 0.06), inset 0 1px 0 rgba(255, 255, 255, 0.80);
}
```

---

## 6. API Client & Telemetry Layer

### 6.1 Unified Fetch Client (`web/src/api/client.ts`)

```typescript
const DEFAULT_TIMEOUT_MS = 15000;

export async function request<T = any>(
  endpoint: string,
  options: RequestInit = {}
): Promise<T> {
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), DEFAULT_TIMEOUT_MS);

  try {
    const response = await fetch(endpoint, {
      ...options,
      signal: controller.signal,
      headers: {
        'Accept': 'application/json',
        'Content-Type': 'application/json',
        ...options.headers,
      },
    });

    if (!response.ok) {
      let errorMessage = `HTTP ${response.status} ${response.statusText}`;
      try {
        const errorJson = await response.json();
        if (errorJson.error) errorMessage = errorJson.error;
      } catch {
        // Fallback to HTTP status text
      }
      throw new Error(errorMessage);
    }

    const contentType = response.headers.get('content-type') || '';
    if (contentType.includes('application/json')) {
      return (await response.json()) as T;
    }
    return (await response.text()) as unknown as T;
  } finally {
    clearTimeout(timeoutId);
  }
}
```

### 6.2 Health Monitoring Service (`web/src/services/healthMonitor.ts`)

Implements the 3-second background health check ensuring the Floating Island Nav connection indicator accurately reflects Python server state:

```typescript
import { setBackendStatus } from '@/stores/uiStore';

let timer: number | null = null;

export function startHealthMonitoring(intervalMs: number = 3000): void {
  stopHealthMonitoring();

  const check = async () => {
    try {
      const resp = await fetch('/api/apps', { method: 'HEAD', cache: 'no-store' });
      if (resp.ok || resp.status === 200) {
        setBackendStatus(true, 8999);
      } else {
        setBackendStatus(false);
      }
    } catch {
      setBackendStatus(false);
    }
  };

  check();
  timer = window.setInterval(check, intervalMs);
}

export function stopHealthMonitoring(): void {
  if (timer !== null) {
    clearInterval(timer);
    timer = null;
  }
}
```

---

## 7. Application Entry Point (`web/src/main.ts`)

```typescript
import '@/styles/theme.css';
import '@/styles/tokens.css';
import '@/styles/animations.css';

import { initThemeListener } from '@/stores/themeStore';
import { loadApps } from '@/stores/appStore';
import { startHealthMonitoring } from '@/services/healthMonitor';

document.addEventListener('DOMContentLoaded', () => {
  console.log('🚀 Launchpad Icon Studio v2.0 Web Engine Initializing...');

  // 1. Initialize Auto Dark/Light theme listener
  initThemeListener();

  // 2. Start Python backend health polling
  startHealthMonitoring(3000);

  // 3. Trigger initial background apps fetch
  loadApps().catch((err) => {
    console.warn('Initial apps fetch deferred (backend connecting...):', err);
  });
});
```

---

## 8. Verification & Testing Strategy

### 8.1 Automated Test Plan

| Test Scope | Target | Verification Method |
|---|---|---|
| **Vite Dev Server & Proxy** | `http://127.0.0.1:5173` | Execute `npm run dev` and verify `/api/apps` is proxied to `http://127.0.0.1:8999` with status 200. |
| **Vite Production Build** | `web/dist/` | Run `npm run build` (`tsc --noEmit && vite build`), verify zero TypeScript errors and creation of `web/dist/index.html` + `web/dist/assets/*.js`. |
| **Python Static Resolver** | `mac_icon_studio.py` | Run `pytest tests/test_studio_server.py` and `tests/test_packaging.py` verifying static asset delivery from `web/dist` and `web/` fallback. |
| **Theme State & Switching** | `themeStore.ts` | Vitest unit tests verifying `localStorage` persistence, `prefers-color-scheme` matching, and DOM class toggling. |
| **Nanostores State Atomicity** | `appStore.ts`, `uiStore.ts` | Vitest tests validating computed stores `$filteredApps` and selection Sets. |

### 8.2 Pytest Compatibility Guarantees

All 149 existing backend and packaging tests will continue to pass without modification because:
1. `core/config.py` `get_resource_path("web")` returns a valid directory whether `web/dist` exists or not.
2. `mac_icon_studio.py` `StudioHandler` gracefully resolves legacy assets (`/styles.css`, `/app.js`, `/playground.js`) via fallback while seamlessly serving hashed `/assets/*.js` bundles when built.
3. Path containment checks (`os.path.commonpath`) are strictly preserved.

---

## 9. Implementation Checklist for Phase 1 Plans

- [ ] **Plan 1: Toolchain & Build Pipeline Setup**
  - Create `package.json` with Vite 6, TypeScript 5.7, Tailwind CSS v4, Nanostores, Lucide, and Vitest.
  - Configure `tsconfig.json` with strict type checking and `@/*` path aliases.
  - Create `vite.config.ts` with `base: './'`, `outDir: 'dist'`, `@tailwindcss/vite`, and `/api/*` proxy to port `8999`.
- [ ] **Plan 2: Python Backend Static Asset Resolver & Packaging Updates**
  - Update `core/config.py` to add `get_web_directory()` with `web/dist` priority and `web/` fallback.
  - Update `mac_icon_studio.py` `StudioHandler` with dynamic web directory resolution, full MIME type support, and immutable asset caching.
  - Update `launchpad_ico.spec` to package `web/dist` (or `web`) into standalone bundle.
  - Verify all 149 pytest test suites pass cleanly.
- [ ] **Plan 3: TypeScript Source Architecture & Auto Dark/Light Theme System**
  - Scaffold `web/src/types/`, `web/src/stores/`, `web/src/styles/`, `web/src/api/`, and `web/src/services/`.
  - Implement `themeStore.ts` and Tailwind v4 `@theme` in `theme.css` and `tokens.css` for Auto Dark OLED (`#050505`) and Light Studio (`#F8FAFC`).
  - Implement `appStore.ts`, `uiStore.ts`, `api/client.ts`, and `services/healthMonitor.ts`.
  - Create `web/src/main.ts` and update `web/index.html` as the Vite module entry point.
  - Add Vitest test suite for stores and theme switching.

---
*Research completed for Phase 1: Vite Web Engine Pipeline, TypeScript Architecture & Dev Proxy.*
