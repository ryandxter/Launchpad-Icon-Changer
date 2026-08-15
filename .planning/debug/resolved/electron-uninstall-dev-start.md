---
status: resolved
trigger: "npm run dev fails with Error: Electron uninstall at getElectronPath"
created: 2026-08-16T00:44:00+07:00
updated: 2026-08-16T00:46:30+07:00
---

## Current Focus

hypothesis: Electron binary was missing from `node_modules/electron/dist` and `path.txt` was not generated.
test: Executed `node ./node_modules/electron/install.js` and verified `npm run dev`.
expecting: Binary downloaded and dev server starts successfully.
next_action: None (issue resolved).

## Symptoms

expected: Running `npm run dev` builds main and preload bundles, starts Vite dev server for renderer, and spawns the Electron app window.
actual: Main and preload build succeed, dev server starts on http://localhost:5173/, but fails to launch Electron app with Error: Electron uninstall.
errors: "Error: Electron uninstall\n    at getElectronPath (file:///Users/chiio/VSCode/launchpad-ico/node_modules/electron-vite/dist/chunks/lib-ClgyQuZx.js:132:19)\n    at startElectron (file:///Users/chiio/VSCode/launchpad-ico/node_modules/electron-vite/dist/chunks/lib-ClgyQuZx.js:205:26)\n    at createServer (file:///Users/chiio/VSCode/launchpad-ico/node_modules/electron-vite/dist/chunks/lib-B4dCEySN.js:74:14)\n    at async CAC.<anonymous> (file:///Users/chiio/VSCode/launchpad-ico/node_modules/electron-vite/dist/cli.js:67:9)"
reproduction: Run `npm run dev` in project root.
started: Discovered on starting dev server in workspace.

## Eliminated

- electron-vite bug: `electron-vite` expects `path.txt` in the electron module folder, which is the standard electron packaging mechanism.

## Evidence

- `node_modules/electron-vite/dist/chunks/lib-ClgyQuZx.js:120-134` checks for `path.join(electronModulePath, 'path.txt')`. If `path.txt` doesn't exist or is empty, it throws `Error('Electron uninstall')`.
- `node_modules/electron` only contained js/metadata files (`LICENSE`, `README.md`, `abi_version`, `checksums.json`, `cli.js`, `electron.d.ts`, `index.js`, `install.js`, `package.json`).
- `path.txt` and `node_modules/electron/dist/` were missing because `install.js` (the postinstall hook) had not been run during dependency installation.

## Resolution

root_cause: The `electron` package postinstall script (`node install.js`) had not executed, leaving `node_modules/electron/dist` and `node_modules/electron/path.txt` unpopulated. When `electron-vite dev` attempted to resolve the electron binary executable via `path.txt`, it threw `Error: Electron uninstall`.
fix: Executed `node ./node_modules/electron/install.js` to download the matching macOS binary (`v39.8.10`), extract it into `node_modules/electron/dist/Electron.app`, and generate `node_modules/electron/path.txt`.
verification: 1. `node -e "console.log(require('electron'))"` successfully returned the path `/Users/chiio/VSCode/launchpad-ico/node_modules/electron/dist/Electron.app/Contents/MacOS/Electron`.
2. `./node_modules/electron/dist/Electron.app/Contents/MacOS/Electron -v` returned `v39.8.10`.
3. `npm run typecheck`, `npm run compile:app`, and `npm run test` (all 15 test files / 56 tests) passed.
4. `npm run dev` successfully built main & preload bundles, launched the renderer dev server on port 5173, spawned the Electron app window, and initialized the Python sidecar daemon at port 50578.
files_changed: []
