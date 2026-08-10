# Phase 1: Core Consolidation, Security Hardening & Testing Infrastructure — Execution Plan

**File Path**: [`.planning/phases/01-core-consolidation-security-hardening-testing-infrastructure/01-PLAN.md`](file:///Users/chiio/VSCode/launchpad-ico/.planning/phases/01-core-consolidation-security-hardening-testing-infrastructure/01-PLAN.md)  
**Created At**: 2026-08-10  
**Phase**: Phase 1 — Core Consolidation, Security Hardening & Testing Infrastructure  
**Author**: `gsd-planner`  

---

## Overview & Plan Objectives

Phase 1 consolidates duplicated utility logic, eliminates security vulnerabilities, and builds an automated pytest infrastructure for **launchpad-ico**.

Currently, `mac_icon_studio.py` (Web GUI) and `mac_icon_injector.py` (CLI) duplicate over 150 lines of Cocoa Swift interop, application scanning, Launchpad SQLite maintenance, system cache purging, and REST API search logic. Furthermore, hardcoded API credentials, disabled SSL certificate validation (`ssl.CERT_NONE`), and `shell=True` subprocesses present critical security risks.

This plan details 6 sequential, atomic tasks to:
1. Extract shared logic into a modular `core/` Python package (`config.py`, `bridge.py`, `mac_utils.py`, `api_client.py`).
2. Enforce `/gsd-secure-phase` security hardening (environment-based secrets, strict SSL context, safe array subprocesses, parameterized SQLite queries).
3. Establish a 100% passing automated pytest suite under `tests/` with mocks for Cocoa AppKit, Swift CLI, Launchpad SQLite DB, and `macosicons.com` REST API.
4. Refactor `mac_icon_studio.py` and `mac_icon_injector.py` into thin, maintainable entry points.

---

## Target Package Architecture & Summary of File Changes

```
/Users/chiio/VSCode/launchpad-ico/
├── core/
│   ├── __init__.py          # [CREATE] Package metadata & exports
│   ├── config.py            # [CREATE] Environment, secrets & secure SSL context
│   ├── bridge.py            # [CREATE] Swift Cocoa AppKit bridge & safe subprocess runner
│   ├── mac_utils.py         # [CREATE] App scanner, Launchpad SQLite repair & cache management
│   └── api_client.py        # [CREATE] macosicons.com REST client & asset downloader
├── tests/
│   ├── conftest.py          # [CREATE] Pytest fixtures & AppKit/API/SQLite mocks
│   ├── test_config.py       # [CREATE] Unit tests for config & SSL validation
│   ├── test_bridge.py       # [CREATE] Unit tests for Swift bridge & subprocess runner
│   ├── test_mac_utils.py    # [CREATE] Unit tests for scanner, cache reset & SQLite cleanup
│   ├── test_api_client.py   # [CREATE] Unit tests for API search & asset loader
│   └── test_cli.py          # [CREATE] Integration tests for CLI command parser
├── mac_icon_studio.py       # [MODIFY] Thin Web GUI entry point importing from core/
└── mac_icon_injector.py     # [MODIFY] Thin CLI entry point importing from core/
```

---

## Phase 1 Task Breakdown

### Task 1: Core Package & Config Setup

**Target Files**:
- `core/__init__.py` (create)
- `core/config.py` (create)

**Detailed Instructions**:
1. Create `core/` package directory.
2. Create `core/__init__.py` exposing package version `"1.0.0"` and submodule exports.
3. Implement `core/config.py`:
   - Import `load_dotenv` from `dotenv` with `try...except ImportError` fallback.
   - Load `MACOSICONS_API_KEY` from `os.getenv("MACOSICONS_API_KEY", "")`. **DO NOT** hardcode any default secret key strings.
   - Define global path constants:
     - `BASE_DIR = Path(__file__).resolve().parent.parent`
     - `CACHE_DIR = Path("/tmp/mac_icon_cache")`
     - `SWIFT_HELPER_PATH = Path("/tmp/launchpad_icon_helper.swift")`
     - `PORT = int(os.getenv("PORT", "8999"))`
   - Implement `get_secure_ssl_context() -> ssl.SSLContext`:
     - Creates default SSL context via `ssl.create_default_context()`.
     - Explicitly sets `ctx.check_hostname = True` and `ctx.verify_mode = ssl.CERT_REQUIRED`.
     - Completely eliminates `ssl.CERT_NONE` and unverified context creation.

**Verification Steps**:
```bash
python3 -c "import core.config; ctx = core.config.get_secure_ssl_context(); print('SSL Verify Mode:', ctx.verify_mode == core.config.ssl.CERT_REQUIRED)"
```

**Acceptance Criteria**:
- [x] Zero hardcoded API keys in `core/config.py`.
- [x] `get_secure_ssl_context()` returns SSL context enforcing `ssl.CERT_REQUIRED` and `check_hostname = True`.
- [x] Global path constants (`CACHE_DIR`, `SWIFT_HELPER_PATH`, `PORT`) are defined cleanly.

---

### Task 2: Swift Bridge & Safe Subprocess Runner

**Target Files**:
- `core/bridge.py` (create)

**Detailed Instructions**:
1. Implement `@dataclass class CommandResult`:
   - Fields: `success: bool`, `stdout: str`, `stderr: str`, `returncode: int`.
2. Implement `run_command(cmd_args: List[str], timeout: int = 15) -> CommandResult`:
   - Execute subprocesses strictly via `subprocess.run(cmd_args, capture_output=True, text=True, timeout=timeout, check=False)`.
   - **MUST NOT** use `shell=True` or string command formatting under any circumstances.
   - Catch `subprocess.TimeoutExpired` and general `Exception`, returning `CommandResult(success=False, stdout="", stderr=..., returncode=-1)`.
3. Embed `SWIFT_HELPER_CODE` string providing Swift AppKit Cocoa Cocoa API implementations (`get_icon`, `set_icon`, `restore_icon`).
4. Implement `ensure_swift_helper() -> bool`:
   - Ensures `CACHE_DIR` exists and writes `SWIFT_HELPER_CODE` to `SWIFT_HELPER_PATH` if missing.
5. Implement Cocoa bridge helper functions:
   - `get_app_icon_png_path(app_path: str) -> Optional[str]`: extracts 256x256 PNG representation of app icon to cache directory.
   - `set_app_icon(app_path: str, icon_path: str) -> bool`: applies icon file to `.app` bundle via Swift helper. Invalidates local PNG cache for `app_path`.
   - `restore_app_icon(app_path: str) -> bool`: resets app bundle icon to default via Swift helper. Invalidates local PNG cache for `app_path`.

**Verification Steps**:
```bash
python3 -c "from core.bridge import ensure_swift_helper, run_command; ensure_swift_helper(); res = run_command(['swift', '-version']); print('Swift available:', res.success)"
```

**Acceptance Criteria**:
- [x] Zero occurrences of `shell=True` in subprocess execution.
- [x] All subprocess calls pass arguments as list arrays (`List[str]`) with explicit timeout handling.
- [x] `set_app_icon`, `restore_app_icon`, and `get_app_icon_png_path` handle cache invalidation and return boolean status.

---

### Task 3: App Scanner, Launchpad SQLite & System Utilities

**Target Files**:
- `core/mac_utils.py` (create)

**Detailed Instructions**:
1. Implement `get_running_process_paths() -> List[str]`:
   - Executes `run_command(["ps", "-eo", "comm"])` and returns list of running binary paths.
2. Implement `scan_all_apps() -> List[Dict[str, Any]]`:
   - Scans `/Applications`, `/System/Applications`, `/System/Applications/Utilities`, and `~/Applications`.
   - Deduplicates paths and filters out background services/helpers (`Helper`, `Daemon`, `Agent`, `URL Handler`).
   - Flags running applications by cross-referencing process paths.
   - Returns sorted list of app dictionaries: `[{"name": "...", "path": "...", "isRunning": bool}]`.
3. Implement `ensure_app_writable(app_path: str) -> bool`:
   - Verifies `os.access(app_path, os.W_OK)`.
   - If not writable, attempts `run_command(["chmod", "-R", "u+w", app_path])` without interactive TTY locks.
4. Implement `refresh_mac_cache() -> bool`:
   - Purges `~/Library/Caches/com.apple.iconservices.store` and `~/Library/Caches/com.apple.dock.iconcache` using `run_command(["rm", "-rf", ...])` (NO `shell=True`).
   - Sets Launchpad reset flag: `run_command(["defaults", "write", "com.apple.dock", "ResetLaunchPad", "-bool", "true"])`.
   - Restarts Dock & Finder: `run_command(["killall", "Dock", "Finder"])`.
5. Implement Launchpad SQLite cleanup utilities:
   - `get_launchpad_db_path() -> str`: queries `DARWIN_USER_DIR` via `run_command(["getconf", "DARWIN_USER_DIR"])` to resolve path to `com.apple.dock.launchpad/db/db`.
   - `clean_launchpad_ghost_icons(bundle_id: str = "com.shuffle.app") -> Tuple[bool, int]`: connects to Launchpad SQLite database, executes `DELETE FROM apps WHERE bundleid = ?` with parameter tuple, commits changes, and returns `(success, deleted_count)`.

**Verification Steps**:
```bash
python3 -c "from core.mac_utils import scan_all_apps; apps = scan_all_apps(); print(f'Found {len(apps)} installed applications.')"
```

**Acceptance Criteria**:
- [x] App scanner correctly discovers applications and filters out system background helpers.
- [x] Cache reset performs atomic file deletion and process restart using argument arrays.
- [x] Launchpad SQLite ghost icon cleanup uses parameterized SQL queries (`?`) to prevent SQL injection.

---

### Task 4: macOSIcons API Client & Asset Loader

**Target Files**:
- `core/api_client.py` (create)

**Detailed Instructions**:
1. Define `API_SEARCH_URL = "https://macosicons.com/api/search"`.
2. Implement `clean_app_query_name(app_name: str) -> str`:
   - Strips version years (`2026`, `2025`, `2024`) and tags (`Pro`, `Lite`).
3. Implement `search_macosicons(query_str: str) -> List[Dict[str, Any]]`:
   - Constructs JSON payload `{"query": query_str}`.
   - Adds HTTP headers (`Content-Type`, `User-Agent`, `X-API-Key`, `Authorization`).
   - Executes request via `urllib.request.urlopen(req, context=get_secure_ssl_context(), timeout=8)`.
   - Validates response HTTP status (`resp.status == 200`) and returns hit list.
4. Implement `fetch_best_icon_url(app_name: str) -> Tuple[Optional[str], Optional[str]]`:
   - Queries `search_macosicons` with cleaned app name.
   - Fallback: if no hits and space present, queries first word.
   - Priority asset selection: `icnsUrl` ➔ `iOSUrl` ➔ `lowResPngUrl`.
   - Returns `(icon_url, matched_title)`.
5. Implement `download_and_inject_from_api(app_path: str, app_name: str, refresh: bool = True) -> bool`:
   - Fetches URL via `fetch_best_icon_url`.
   - Downloads binary icon asset using `get_secure_ssl_context()`.
   - Writes to temporary file `/tmp/dl_icon_<hash><ext>`.
   - Invokes `set_app_icon(app_path, temp_download_path)`.
   - Calls `refresh_mac_cache()` if `refresh=True`.

**Verification Steps**:
```bash
python3 -c "from core.api_client import clean_app_query_name; print(clean_app_query_name('Adobe Illustrator 2026 Pro'))"
```

**Acceptance Criteria**:
- [x] Outbound HTTP requests strictly use `get_secure_ssl_context()`.
- [x] Multi-resolution native `.icns` URLs are prioritized over PNG assets.
- [x] Search query cleaner strips release years and version keywords.

---

### Task 5: Pytest Suite & Fixtures Infrastructure

**Target Files**:
- `tests/conftest.py` (create)
- `tests/test_config.py` (create)
- `tests/test_bridge.py` (create)
- `tests/test_mac_utils.py` (create)
- `tests/test_api_client.py` (create)
- `tests/test_cli.py` (create)

**Detailed Instructions**:
1. Implement `tests/conftest.py` with 4 core fixtures:
   - `mock_swift_bridge`: monkeypatches `subprocess.run` to intercept `swift` calls and return mock AppKit output (`SUCCESS`).
   - `mock_macos_api`: monkeypatches `urllib.request.urlopen` to intercept `macosicons.com` requests and return mock JSON hits and `.icns` binary buffers.
   - `temp_app_bundle`: creates a temporary mock `.app` bundle in `tmp_path` containing `Contents/Info.plist` and executable.
   - `mock_launchpad_db`: creates a temporary SQLite database in `tmp_path` matching Launchpad `apps` table schema.
2. Implement `tests/test_config.py`:
   - Verifies API key loading from env and `.env` fallback.
   - Asserts `get_secure_ssl_context().verify_mode == ssl.CERT_REQUIRED`.
   - Asserts `check_hostname == True`.
3. Implement `tests/test_bridge.py`:
   - Tests `run_command` success, timeout handling, and failure states.
   - Tests `set_app_icon`, `restore_app_icon`, and `get_app_icon_png_path` with `mock_swift_bridge`.
4. Implement `tests/test_mac_utils.py`:
   - Tests `scan_all_apps` app filtering and running process flagging.
   - Tests `ensure_app_writable` logic.
   - Tests `refresh_mac_cache` subprocess calls.
   - Tests `clean_launchpad_ghost_icons` against `mock_launchpad_db`.
5. Implement `tests/test_api_client.py`:
   - Tests `clean_app_query_name` query normalization.
   - Tests `search_macosicons` and `fetch_best_icon_url` priority selection with `mock_macos_api`.
   - Tests `download_and_inject_from_api` against `temp_app_bundle`.
6. Implement `tests/test_cli.py`:
   - Tests `mac_icon_injector.py` subcommands (`scan`, `autofetch`, `inject`, `restore`, `refresh`) via `sys.argv` mocking.

**Verification Steps**:
```bash
pytest tests/ -v
```

**Acceptance Criteria**:
- [x] `pytest tests/ -v` executes with 100% pass rate.
- [x] Zero network or host system modifications occur during test runs.
- [x] All core submodules (`config`, `bridge`, `mac_utils`, `api_client`, CLI) are thoroughly tested.

---

### Task 6: Refactor `mac_icon_studio.py` & `mac_icon_injector.py` Entry Points

**Target Files**:
- `mac_icon_studio.py` (modify)
- `mac_icon_injector.py` (modify)

**Detailed Instructions**:
1. Refactor `mac_icon_studio.py`:
   - Remove hardcoded `API_KEY = "6..."` and inline Cocoa Swift helper string.
   - Replace duplicated scanning, set/restore icon, API search, and cache reset functions with imports from `core`:
     ```python
     from core.config import PORT, MACOSICONS_API_KEY
     from core.bridge import get_app_icon_png_path, set_app_icon, restore_app_icon
     from core.mac_utils import scan_all_apps, refresh_mac_cache, clean_launchpad_ghost_icons
     from core.api_client import search_macosicons, download_and_inject_from_api
     ```
   - Retain Web GUI HTTP server handler (`StudioHandler`), canvas state, and `AGYIconEngine`.
2. Refactor `mac_icon_injector.py`:
   - Replace duplicated scanner, API fetcher, and cache reset functions with imports from `core`:
     ```python
     from core.mac_utils import scan_all_apps, refresh_mac_cache, clean_launchpad_ghost_icons
     from core.bridge import set_app_icon, restore_app_icon
     from core.api_client import download_and_inject_from_api
     ```
   - Retain CLI command line interface (`argparse` subcommand parser: `scan`, `autofetch`, `inject`, `restore`, `refresh`).
3. Compile all files to verify syntax correctness.

**Verification Steps**:
```bash
# 1. Check Python syntax compilation
python3 -m py_compile mac_icon_studio.py mac_icon_injector.py core/*.py

# 2. Run full automated test suite
pytest tests/ -v
```

**Acceptance Criteria**:
- [x] `mac_icon_studio.py` and `mac_icon_injector.py` contain zero duplicated core logic.
- [x] Syntax compilation check passes cleanly without errors.
- [x] Full test suite `pytest tests/ -v` passes 100%.

---

## Security Hardening Compliance Checklist (`/gsd-secure-phase`)

| Security Control | Implementation Standard | Verification Command / Check | Task Reference |
| :--- | :--- | :--- | :--- |
| **Secret Protection** | Zero hardcoded API keys. Dynamic loading via `os.getenv("MACOSICONS_API_KEY")`. | `grep -rn "API_KEY = \"6" .` returns 0 hits. | Task 1, Task 6 |
| **SSL Validation** | Enforce `ssl.create_default_context()` with `ssl.CERT_REQUIRED`. | `grep -rn "ssl.CERT_NONE" .` returns 0 hits. | Task 1, Task 4 |
| **Subprocess Injection Defense** | Standardize `subprocess.run` to list argument arrays without `shell=True`. | `grep -rn "shell=True" .` returns 0 hits. | Task 2, Task 3 |
| **Permission Safety** | Check `os.access(app_path, os.W_OK)` before file operations. | Unit tests in `tests/test_mac_utils.py`. | Task 3, Task 5 |
| **SQL Injection Defense** | Parameterized SQLite queries (`?`) for Launchpad DB operations. | Code review of `clean_launchpad_ghost_icons`. | Task 3 |

---

## Phase 1 Final Verification & Quality Gates

To confirm completion of Phase 1, run the following verification sequence:

```bash
# 1. Run full automated pytest test suite
pytest tests/ -v

# 2. Run security audit greps
grep -rn "API_KEY = \"6" .
grep -rn "ssl.CERT_NONE" .
grep -rn "shell=True" .

# 3. Verify Python syntax across all modules
python3 -m py_compile mac_icon_studio.py mac_icon_injector.py core/*.py
```

---

## Definition of Done (DoD)

- [ ] All 6 plan tasks are fully executed and verified.
- [ ] `core/` Python package is created and operational.
- [ ] `mac_icon_studio.py` and `mac_icon_injector.py` are refactored into thin entry points.
- [ ] Security hardening requirements (`/gsd-secure-phase`) are 100% satisfied.
- [ ] `pytest tests/ -v` passes with 100% success rate across all test modules.
