# Graph Report - /Users/chiio/VSCode/launchpad-ico  (2026-08-11)

## Corpus Check
- cluster-only mode — file stats not available

## Summary
- 504 nodes · 956 edges · 22 communities (18 shown, 4 thin omitted)
- Extraction: 97% EXTRACTED · 3% INFERRED · 0% AMBIGUOUS · INFERRED: 26 edges (avg confidence: 0.5)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `a8ef8fee`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- test_bridge.py
- mac_icon_studio.py
- app.js
- AGYIconEngine
- __init__.py
- _http_request
- TestIndexHtmlDOMStructure
- download_icon
- main
- StudioHandler
- test_launchpad_db.py
- test_mac_utils.py
- APIPlayground
- mac_utils.py
- ensure_app_writable
- get_launchpad_db_path
- is_system_protected_path
- build_app.sh
- _http_request
- studio_server
- test_icon_backup_and_rollback_safety

## God Nodes (most connected - your core abstractions)
1. `StudioHandler` - 31 edges
2. `_http_request()` - 27 edges
3. `initEventListeners()` - 25 edges
4. `main()` - 21 edges
5. `clean_launchpad_ghost_icons()` - 19 edges
6. `refresh_mac_cache()` - 18 edges
7. `AGYIconEngine` - 17 edges
8. `download_and_inject_from_api()` - 17 edges
9. `run_command()` - 17 edges
10. `clean_orphaned_launchpad_records()` - 17 edges

## Surprising Connections (you probably didn't know these)
- `StudioHandler` --uses--> `AGYIconEngine`  [INFERRED]
  mac_icon_studio.py → core/agy_engine.py
- `MockHTTPResponse` --uses--> `StudioHandler`  [INFERRED]
  tests/conftest.py → mac_icon_studio.py
- `TestLucideRoute` --uses--> `StudioHandler`  [INFERRED]
  tests/test_studio_server.py → mac_icon_studio.py
- `TestMacosiconsRoute` --uses--> `StudioHandler`  [INFERRED]
  tests/test_studio_server.py → mac_icon_studio.py
- `TestPathTraversalProtection` --uses--> `StudioHandler`  [INFERRED]
  tests/test_studio_server.py → mac_icon_studio.py

## Import Cycles
- None detected.

## Communities (22 total, 4 thin omitted)

### Community 0 - "test_bridge.py"
Cohesion: 0.06
Nodes (52): backup_app_icon(), CommandResult, ensure_app_writable(), ensure_swift_helper(), get_app_icon_png_path(), _get_bundle_id(), Swift Cocoa AppKit bridge and safe subprocess runner for macOS Launchpad Icon In, Ensures CACHE_DIR exists and writes SWIFT_HELPER_CODE to SWIFT_HELPER_PATH. (+44 more)

### Community 1 - "mac_icon_studio.py"
Cohesion: 0.05
Nodes (38): get_resource_path(), get_secure_ssl_context(), Configuration loader and secure SSL context for macOS Launchpad Icon Injector &, Resolves resource paths under frozen PyInstaller mode (_MEIPASS) or BASE_DIR in, Creates and returns a secure SSL context enforcing certificate verification, LaunchpadTrayApp, macOS Menu Bar Status Item Tray Application for Launchpad Icon Studio. Provides, Fallback tray application when rumps and AppKit are both unavailable. (+30 more)

### Community 2 - "app.js"
Cohesion: 0.11
Nodes (48): applyPresetStyle(), batchInject(), closeLucidePickerModal(), createIconCardElement(), createSquirclePath(), deselectAll(), drawLucideVectorPath(), drawSparkleStar() (+40 more)

### Community 3 - "AGYIconEngine"
Cohesion: 0.07
Nodes (28): AGYIconEngine, Any, AGY AI Generator Engine for macOS Launchpad Icon Injector & Studio. Provides pro, Generates design spec dictionary for Canvas 2D / studio rendering., AGY AI Engine class for formatting prompts and generating 512x512 PNG icon asset, Combines user prompt, optional Lucide icon focal description, and preset descrip, Creates a 512x512 PNG icon asset in /tmp/mac_icon_cache/generated_ai_<hash>.png., Pytest suite for AGYIconEngine prompt formatting, preset palettes, spec generati (+20 more)

### Community 4 - "__init__.py"
Cohesion: 0.08
Nodes (38): clean_app_query_name(), download_and_inject_from_api(), fetch_best_icon_url(), _is_ssl_verify_error(), Any, macOSIcons REST API client & asset loader for macOS Launchpad Icon Injector & St, Normalizes application name by stripping release years (2026, 2025, 2024)     an, Queries macOSIcons API via urllib.request using secure SSL context and HTTP head (+30 more)

### Community 5 - "_http_request"
Cohesion: 0.09
Nodes (12): _http_request(), Pytest suite for StudioHandler HTTP REST API server & static asset delivery. Tar, Helper function to perform HTTP requests using urllib.request., Asserts POST /api/playground/search proxies queries to macosicons.com search API, Asserts POST /api/playground/search handles search errors gracefully by returnin, Asserts POST /api/inject with icon_url downloads icon and calls set_app_icon., TestLucideRoute, TestMacosiconsRoute (+4 more)

### Community 6 - "TestIndexHtmlDOMStructure"
Cohesion: 0.06
Nodes (19): HTMLParser, IndexHtmlDOMParser, parsed_dom(), Pytest & Playwright GUI test suite for web/index.html DOM structure. Uses Playwr, Validates quick selection buttons (Select All, Select Native, Select Custom, Des, Validates toast container element #toast-container., Validates playground modal dialog structure #api-modal and controls., Validates presence of all 10 Lucide Picker & Vector control DOM elements. (+11 more)

### Community 7 - "download_icon"
Cohesion: 0.07
Nodes (26): download_icon(), Downloads icon asset from URL with domain whitelist validation, SSL verification, mock_launchpad_db(), mock_macos_api(), mock_swift_bridge(), MockHTTPResponse, Shared pytest fixtures for macOS Launchpad Icon Injector & Studio test suite., Monkeypatches subprocess.run to simulate Swift helper execution and macOS CLI to (+18 more)

### Community 8 - "main"
Cohesion: 0.10
Nodes (29): ArgumentParser, clean_orphaned_launchpad_records(), Queries apps table in Launchpad DB, checks filesystem existence of app bundles,, build_parser(), main(), Unit tests for mac_icon_injector.py CLI subcommands (scan, autofetch, inject, re, Tests CLI restore subcommand for all apps., Tests CLI output and exit code when invoked with no arguments. (+21 more)

### Community 9 - "StudioHandler"
Cohesion: 0.16
Nodes (9): Purges Dock & Launchpad icon caches and restarts Dock and Finder., refresh_mac_cache(), Any, Serves static web assets from web/ directory (index.html, styles.css, app.js, pl, Proxy handlers for macosicons.com editor endpoints:         /search, /mask, /gen, REST API and static asset web server handler for macOS Launchpad Icon Studio., Suppress default HTTP logging for cleaner console output., StudioHandler (+1 more)

### Community 10 - "test_launchpad_db.py"
Cohesion: 0.11
Nodes (23): Connection, clean_launchpad_ghost_icons(), _get_launchpad_db_connection(), Connects to SQLite database with timeout=5.0 and sets PRAGMA busy_timeout = 5000, Removes ghost icon entries from Launchpad SQLite database using parameterized qu, mock_sequoia_db(), mock_system_app_bundle(), mock_ventura_db() (+15 more)

### Community 11 - "test_mac_utils.py"
Cohesion: 0.11
Nodes (20): get_running_process_paths(), Any, Returns a list of binary paths for currently running processes., Scans application directories, filters out system helpers/daemons,     and retur, scan_all_apps(), Unit tests for core/mac_utils.py: app scanner, Launchpad SQLite DB maintenance,, Tests clean_launchpad_ghost_icons deleting specified bundle ID entries from Laun, Tests clean_launchpad_ghost_icons returning (False, 0) when Launchpad DB path is (+12 more)

### Community 13 - "mac_utils.py"
Cohesion: 0.40
Nodes (4): _get_table_columns(), App scanner, Launchpad SQLite maintenance, and cache management for macOS Launch, Runs PRAGMA table_info(<table_name>) and returns column name set., Cursor

### Community 14 - "ensure_app_writable"
Cohesion: 0.33
Nodes (6): ensure_app_writable(), Verifies read/write permissions on application bundle.     Returns False immedia, Tests ensure_app_writable returning False immediately for system-protected paths, Tests ensure_app_writable checking and returning write status., test_ensure_app_writable(), test_ensure_app_writable_system_path()

### Community 15 - "get_launchpad_db_path"
Cohesion: 0.33
Nodes (6): get_launchpad_db_path(), Resolves path to Launchpad SQLite database via getconf DARWIN_USER_DIR., Tests get_launchpad_db_path returning empty string when DB does not exist., Tests get_launchpad_db_path resolving valid Launchpad SQLite DB path., test_get_launchpad_db_path_not_found(), test_get_launchpad_db_path_success()

### Community 16 - "is_system_protected_path"
Cohesion: 0.33
Nodes (6): is_system_protected_path(), Returns True if app_path starts with /System/Applications, /System/Library,, Asserts /System/Applications/... returns True and ~/Applications/... returns Fal, test_is_system_protected_path(), Tests is_system_protected_path correctly identifying protected system paths., test_is_system_protected_path()

### Community 19 - "_http_request"
Cohesion: 0.50
Nodes (4): _http_request(), Helper function to perform HTTP requests using urllib.request., Tests POST /api/clean-launchpad endpoint on StudioHandler., test_rest_api_clean_launchpad()

## Knowledge Gaps
- **3 isolated node(s):** `build_app.sh script`, `state`, `elements`
  These have ≤1 connection - possible missing edges or undocumented components.
- **4 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `StudioHandler` connect `StudioHandler` to `mac_icon_studio.py`, `AGYIconEngine`, `_http_request`, `download_icon`, `test_launchpad_db.py`?**
  _High betweenness centrality (0.133) - this node is a cross-community bridge._
- **Why does `AGYIconEngine` connect `AGYIconEngine` to `mac_icon_studio.py`, `__init__.py`, `StudioHandler`?**
  _High betweenness centrality (0.102) - this node is a cross-community bridge._
- **Why does `main()` connect `main` to `test_bridge.py`, `__init__.py`, `StudioHandler`, `test_launchpad_db.py`, `test_mac_utils.py`?**
  _High betweenness centrality (0.073) - this node is a cross-community bridge._
- **Are the 8 inferred relationships involving `StudioHandler` (e.g. with `AGYIconEngine` and `MockHTTPResponse`) actually correct?**
  _`StudioHandler` has 8 INFERRED edges - model-reasoned connections that need verification._
- **Are the 13 inferred relationships involving `initEventListeners()` (e.g. with `closeLucidePickerModal()` and `deselectAll()`) actually correct?**
  _`initEventListeners()` has 13 INFERRED edges - model-reasoned connections that need verification._
- **What connects `build_app.sh script`, `state`, `elements` to the rest of the system?**
  _3 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `test_bridge.py` be split into smaller, more focused modules?**
  _Cohesion score 0.0649895178197065 - nodes in this community are weakly interconnected._