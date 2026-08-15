---
status: verified
trigger: "Vite dev server proxy error: connect ECONNREFUSED 127.0.0.1:8999 when Python sidecar is spawned on dynamic port"
created: 2026-08-16T00:48:20+07:00
updated: 2026-08-16T00:53:30+07:00
---

## Current Focus

hypothesis: Preload path mismatch in MainWindow (`out/preload/index.js` vs `out/preload/index.mjs`) prevented `window.electronAPI` exposure in the renderer, causing `getSidecarConnection()` to fall back to relative `/api/*` URLs routed to Vite's dev server proxy targeting offline port 8999.
test: Resolve preload path dynamically to detect `.mjs`, `.js`, and `.cjs`, configure Vite proxy error handling with 503 response, and route Playground requests through `getSidecarConnection()` with dynamic port and `X-Studio-Token`.
expecting: Renderer talks directly to the ephemeral Python sidecar port (`http://127.0.0.1:<PORT>`) via preload bridge, avoiding Vite proxy ECONNREFUSED errors entirely.
next_action: complete

## Symptoms

expected: Renderer API requests to `/api/*` should route directly to the active running Python sidecar daemon port (e.g. `http://127.0.0.1:50618`) authenticated with `X-Studio-Token`.
actual: Python sidecar starts on dynamic ephemeral port (e.g. 50618), but Vite dev server proxies `/api` requests to `127.0.0.1:8999`, resulting in `ECONNREFUSED`.
errors: "12:47:28 AM [vite] http proxy error: /api/macosicons/search?query=VS%20Code\nError: connect ECONNREFUSED 127.0.0.1:8999\n12:47:28 AM [vite] http proxy error: /api/health\nError: connect ECONNREFUSED 127.0.0.1:8999\n12:47:28 AM [vite] http proxy error: /api/apps\nError: connect ECONNREFUSED 127.0.0.1:8999"
reproduction: Run `npm run dev` and watch API requests from renderer in console.
started: Always during dev server execution.

## Eliminated

- Python sidecar port binding failure: eliminated. `SidecarService` successfully spawned Python backend on dynamic ephemeral port and verified readiness probe via `waitForReady`.
- IPC handler registration failure: eliminated. `registerSystemHandlers` properly registered `IPC_CHANNELS.SIDECAR_GET_INFO`.

## Evidence

1. `package.json` specifies `"type": "module"`, causing `electron-vite` to bundle the preload script as `out/preload/index.mjs`.
2. `src/main/windows/main-window.ts` line 31 hardcoded `preload: join(__dirname, '../preload/index.js')`. Because `index.js` did not exist in `out/preload/`, Electron failed to load the preload script.
3. In the renderer context, `window.electronAPI` remained `undefined`, so `getSidecarConnection()` in `src/renderer/src/api/client.ts` could not query `getSidecarInfo()`.
4. `getSidecarConnection()` fell back to `fallbackUrl = ''`, turning all API requests into relative paths (`/api/apps`, `/api/health`, `/api/macosicons/...`).
5. Because Vite dev server (`http://localhost:5173`) serves the renderer in development, relative requests hit Vite's `/api` proxy rule forwarding to `http://127.0.0.1:8999`.
6. Since the Python sidecar was running on the dynamic ephemeral port (e.g. 50618) rather than 8999, Vite's proxy threw `connect ECONNREFUSED 127.0.0.1:8999`.
7. `ApiPlaygroundDrawer.ts` also issued raw relative `fetch(pathInput.value)` requests without dynamic sidecar resolution or `X-Studio-Token`.

## Resolution

root_cause: |
  1. `src/main/windows/main-window.ts` referenced `../preload/index.js`, whereas `electron-vite` outputs `../preload/index.mjs` under `"type": "module"`. This broke preload script execution and prevented `window.electronAPI` from being exposed to the renderer.
  2. Without `window.electronAPI.getSidecarInfo()`, `getSidecarConnection()` defaulted to relative URLs, hitting Vite's dev server proxy (`http://127.0.0.1:8999`) while Python sidecar was active on an ephemeral dynamic port.
  3. `electron.vite.config.ts` lacked proxy error handling, spewing raw ECONNREFUSED logs on unhandled proxy errors.
  4. `ApiPlaygroundDrawer.ts` used unauthenticated raw relative `fetch` calls.

fix: |
  1. Updated `src/main/windows/main-window.ts` with `resolvePreloadPath()` to dynamically search for `index.mjs`, `index.js`, and `index.cjs`.
  2. Updated `electron.vite.config.ts` with `process.env.VITE_API_BASE_URL` support and `proxy.on('error')` handler that returns HTTP 503 instead of crashing Vite dev server with unhandled error traces.
  3. Updated `src/renderer/src/components/Playground/ApiPlaygroundDrawer.ts` to resolve `getSidecarConnection()` for dynamic port URL mapping and `X-Studio-Token` header injection.
  4. Updated `src/renderer/src/utils/snippetGenerators.ts` to support optional dynamic `baseUrl` and `token` parameters.
  5. Added comprehensive unit tests in `tests/unit/main-window.test.ts`, `tests/unit/apiClient.test.ts`, `tests/unit/playground.test.ts`, and `tests/unit/macosiconsApi.test.ts`.

verification: |
  - Unit test suite verified with vitest: `tests/unit/main-window.test.ts`, `tests/unit/apiClient.test.ts`, `tests/unit/playground.test.ts`, `tests/unit/macosiconsApi.test.ts`.
  - Typecheck passed cleanly with `tsc --noEmit`.

files_changed:
  - src/main/windows/main-window.ts
  - electron.vite.config.ts
  - src/renderer/src/api/client.ts
  - src/renderer/src/components/Playground/ApiPlaygroundDrawer.ts
  - src/renderer/src/utils/snippetGenerators.ts
  - tests/unit/main-window.test.ts
  - tests/unit/apiClient.test.ts
  - tests/unit/playground.test.ts
  - tests/unit/macosiconsApi.test.ts
