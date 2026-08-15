---
status: resolved
trigger: "macOSIcons live search/gallery and AGY AI Generator fetching from real internet fails or causes BrokenPipeError / socket errors in Python backend"
created: 2026-08-16T01:25:38+07:00
updated: 2026-08-16T01:33:30+07:00
---

## Current Focus

hypothesis: Resolved all root causes for BrokenPipeError, macOSIcons API search/domain whitelisting/legacy Back4App URL failover, and AGY AI Generator style preset normalization.
test: Verified Python pytest test suite (164 tests passing) and Vitest suite (59 tests passing).
expecting: Clean console output without BrokenPipeError or socket tracebacks, reliable macOSIcons searching/downloading from real internet, and seamless AGY AI synthesis.
next_action: None (Complete)

## Symptoms

expected: Navigation to macOSIcons gallery should smoothly fetch real internet results from macOSIcons API, and AGY AI Generator should generate icons without socket errors or BrokenPipe tracebacks.
actual: Python sidecar dumped BrokenPipeError tracebacks on do_GET and _handle_get_icon, and user reported fetching from real internet fails.
errors: "BrokenPipeError: [Errno 32] Broken pipe\n  at mac_icon_studio.py line 187 in do_GET\n  at mac_icon_studio.py line 352 in _handle_get_icon"
reproduction: Run `npm run dev`, switch to macOSIcons gallery tab or trigger searches / icon fetching.
started: During live testing in dev app.

## Eliminated

- Eliminated hypothesis that macOSIcons search API endpoint is completely offline (real `https://macosicons.com/api/search` is live and returns 20 hits for queries with SSL fallback).
- Eliminated hypothesis that AGY engine requires external API keys (local synthesis with PIL is self-contained and produces 512x512 PNG assets).

## Evidence

1. **BrokenPipeError in Python HTTP Server**:
   - In `mac_icon_studio.py`, `HTTPServer` was single-threaded by default, causing concurrent icon image requests (`<img src="/api/icon?path=...">`) to queue up.
   - When users scrolled or switched tabs, the browser aborted in-flight image requests.
   - In `_handle_get_icon` and `_serve_static_file`, when `self.wfile.write(content)` raised `BrokenPipeError`, the `except Exception as e` caught it and invoked `self._send_json({"error": ...})`.
   - Calling `_send_json` on a closed socket raised a secondary `BrokenPipeError` that escaped into `do_GET` and Python's server error logger.

2. **macOSIcons Real Internet Fetching Issues**:
   - `core/api_client.py` strictly checked `ALLOWED_ICON_DOMAINS` with only 4 domains. Thousands of community icons hosted on `parsefiles.back4app.com` (Parse Server S3 backend) were rejected with `❌ Untrusted domain: parsefiles.back4app.com`.
   - Furthermore, legacy Back4App direct ICNS URLs return HTTP 403, but the corresponding `iOSUrl` on `s3-new.macosicons.com` is active and downloadable. The backend did not attempt candidate URL fallback.
   - In `mac_icon_studio.py`, `_handle_get_macosicons_search` returned an empty list `[]` when `query` was empty instead of querying popular/recent community icons.

3. **AGY AI Generator Preset Mapping & Asset URL Resolution**:
   - Frontend `AgyGeneratorDrawer.ts` sent style IDs like `saas_glass`, `minimalist_vector`, `cyberpunk`, `clay_3d`, `retro_pixel`, `neumorphic`.
   - `AGYIconEngine` had preset keys like `3D Glassmorphism`, `Cyberpunk Neon`, etc., and didn't normalize frontend alias IDs, causing prompt formatting to miss preset descriptions.
   - In `AgyGeneratorDrawer.ts`, when rendering the result image, `state.resultImageUrl` was used directly without `resolveApiUrl(...)`, causing missing bearer token authentication and wrong host in Electron mode.

## Resolution

root_cause:
1. Missing `BrokenPipeError`/`ConnectionResetError` suppression in `StudioHandler` request handlers, `_send_json`, `_handle_get_icon`, and `_serve_static_file`, compounded by single-threaded `HTTPServer`.
2. Overly restrictive domain whitelisting in `core/api_client.py` and lack of candidate URL fallback (icnsUrl -> iOSUrl -> lowResPngUrl) for legacy/deprecated icon hosting URLs.
3. Lack of style preset alias normalization in `AGYIconEngine` and unauthenticated `resultImageUrl` resolution in `AgyGeneratorDrawer.ts`.

fix:
1. Replaced single-threaded `HTTPServer` with `ThreadedHTTPServer` (inheriting `ThreadingHTTPServer` with daemon threads) in `mac_icon_studio.py`.
2. Added broken pipe / client disconnect suppression across `handle_one_request`, `handle`, `finish`, `do_OPTIONS`, `do_GET`, `do_POST`, `_send_json`, `_handle_get_icon`, and `_serve_static_file`.
3. Implemented `is_trusted_icon_domain(netloc)` in `core/api_client.py` covering `.macosicons.com`, `.back4app.com`, `.back4app.io`, `.amazonaws.com`, `.cloudfront.net`, `.r2.cloudflarestorage.com`, and `.githubusercontent.com`.
4. Added multi-candidate URL failover in `download_and_inject_from_api` and `fetch_best_icon_url` to seamlessly fall back to `iOSUrl` or `lowResPngUrl` if primary `icnsUrl` is unreachable.
5. Added `STYLE_ALIASES` and `normalize_style_preset` in `AGYIconEngine` to map all frontend style IDs (`saas_glass`, `clay_3d`, `cyberpunk`, `minimalist_vector`, etc.) to canonical presets.
6. Imported `resolveApiUrl` in `AgyGeneratorDrawer.ts` to ensure AI generated image URLs include sidecar base URL and authentication token.

verification:
- Pytest suite: 164 / 164 tests passed (including new `TestBrokenPipeHandling` and `TestAGYStyleNormalization`).
- Vitest suite: 59 / 59 tests passed.
- TypeScript typecheck: 0 errors (`npm run typecheck`).
- Live network tests: Verified `search_macosicons` against live `macosicons.com` API and verified multi-domain asset downloads.

files_changed:
- `mac_icon_studio.py`
- `core/api_client.py`
- `core/agy_engine.py`
- `src/renderer/src/components/AI/AgyGeneratorDrawer.ts`
- `tests/test_studio_server.py`
- `tests/test_agy_engine.py`
- `tests/test_macosicons_integration.py`
