# Phase 7 Technical Research: Developer API Playground, Polish & End-to-End Validation

**Phase:** 07-developer-api-playground-polish-end-to-end-validation  
**Requirements Covered:** `AGYI-03`, Cross-cutting validation

---

## 1. REST API Catalog & Code Snippet Formulas

```typescript
export interface EndpointSpec {
  id: string;
  name: string;
  method: 'GET' | 'POST';
  path: string;
  description: string;
  defaultPayload?: string;
}

export const ENDPOINT_CATALOG: EndpointSpec[] = [
  {
    id: 'get_apps',
    name: 'Get Scanned Apps',
    method: 'GET',
    path: '/api/apps',
    description: 'Returns array of all installed macOS applications with metadata.',
  },
  {
    id: 'get_icon',
    name: 'Stream App Icon',
    method: 'GET',
    path: '/api/icon?path=/Applications/Safari.app',
    description: 'Extracts and streams native PNG icon binary for given app path.',
  },
  {
    id: 'search_cloud',
    name: 'Search Cloud Icons',
    method: 'GET',
    path: '/api/macosicons/search?query=Xcode',
    description: 'Queries macosicons.com repository with keyword.',
  },
  {
    id: 'post_inject',
    name: 'Inject Icon',
    method: 'POST',
    path: '/api/inject',
    description: 'Sets custom icon for macOS application via NSWorkspace.',
    defaultPayload: JSON.stringify(
      {
        app_path: '/Applications/Safari.app',
        app_name: 'Safari',
        refresh: true,
      },
      null,
      2
    ),
  },
  {
    id: 'post_restore',
    name: 'Restore Factory Icon',
    method: 'POST',
    path: '/api/restore',
    description: 'Rolls back application icon to factory bundle default.',
    defaultPayload: JSON.stringify(
      {
        app_path: '/Applications/Safari.app',
        refresh: true,
      },
      null,
      2
    ),
  },
  {
    id: 'post_refresh',
    name: 'Flush Icon Cache',
    method: 'POST',
    path: '/api/refresh-dock',
    description: 'Restarts Dock and Finder processes to clear macOS iconcache.',
    defaultPayload: '{}',
  },
  {
    id: 'clean_launchpad',
    name: 'Clean Launchpad SQLite',
    method: 'POST',
    path: '/api/clean-launchpad',
    description: 'Transactional SQLite cleanup purging orphaned Launchpad entries.',
    defaultPayload: JSON.stringify({ orphaned_only: true }, null, 2),
  },
  {
    id: 'generate_ai',
    name: 'AGY AI Synthesis',
    method: 'POST',
    path: '/api/generate-ai',
    description: 'Synthesizes custom 1024x1024 squircle artwork with Google Antigravity AI.',
    defaultPayload: JSON.stringify(
      {
        prompt: 'futuristic terminal with glowing neon lines',
        style: 'saas_glass',
      },
      null,
      2
    ),
  },
];
```

---

## 2. Confetti Particle System Physics

```typescript
export interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  color: string;
  rotation: number;
  vRotation: number;
  opacity: number;
}
```
- Gravity: `0.4`
- Drag: `0.98`
- Total particles: 80-120
- Duration: 2.5s RAF loop.

---

## 3. Verification Strategy
- Unit tests in `tests/unit/playground.test.ts`.
- Full build and test verification (`npm test && npm run build && pytest`).
