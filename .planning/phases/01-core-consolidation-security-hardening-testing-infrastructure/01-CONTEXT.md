# Phase 1: Core Consolidation, Security Hardening & Testing Infrastructure — Context & Decisions

## Executive Summary
This document records the locked technical decisions and architectural boundaries for **Phase 1**. Downstream agents (`gsd-phase-researcher`, `gsd-planner`, `gsd-executor`) MUST follow these decisions.

---

## Canonical References
- [PROJECT.md](file:///Users/chiio/VSCode/launchpad-ico/.planning/PROJECT.md) — High-level vision and security/UI guidelines
- [REQUIREMENTS.md](file:///Users/chiio/VSCode/launchpad-ico/.planning/REQUIREMENTS.md) — Requirements REQ-F01, REQ-F02, REQ-F03
- [ROADMAP.md](file:///Users/chiio/VSCode/launchpad-ico/.planning/ROADMAP.md) — Phase 1 scope and deliverables
- [STACK.md](file:///Users/chiio/VSCode/launchpad-ico/.planning/codebase/STACK.md) — Technology stack analysis
- [CONCERNS.md](file:///Users/chiio/VSCode/launchpad-ico/.planning/codebase/CONCERNS.md) — Technical debt & security risks audit

---

## Locked Implementation Decisions

### 1. Core Package Architecture (`core/`)
- **Structure**: Create a modular `core/` Python package:
  - `core/config.py`: Configuration loader, environment variable handling, SSL context initialization, paths & constants.
  - `core/bridge.py`: Encapsulated Swift Cocoa AppKit bridge (`NSWorkspace.shared.setIcon`, `icon(forFile:)`), safe subprocess runner with array arguments and 15s timeout.
  - `core/mac_utils.py`: Launchpad SQLite repair engine, system icon cache purge (`iconservices.store`, `dock.iconcache`), Dock/Finder process refresh, app bundle scanners.
  - `core/api_client.py`: `macosicons.com` API client, `.icns` native priority filtering, search query normalization, secure download handlers.
- **Script Refactoring**: Refactor `mac_icon_studio.py` and `mac_icon_injector.py` into thin CLI & Web GUI entry points that import from `core/`.

### 2. Security Hardening Strategy (`/gsd-secure-phase`)
- **Secret Management**: Completely remove hardcoded API key (`6...`). Load `MACOSICONS_API_KEY` from environment variables or `.env` file (`python-dotenv` / fallback reader).
- **SSL Verification**: Eliminate `ssl.CERT_NONE` / `_create_unverified_context`. Enforce `ssl.create_default_context()` for all outbound HTTP requests to `macosicons.com`.
- **Input Sanitization & Privileges**: All system CLI calls must pass arguments as array lists to `subprocess.run` (never string formatting with `shell=True`). Restrict permission modifications to user-owned app bundles (`chmod u+w`).

### 3. Subprocess Safety & Error Handling
- **Execution Helper**: Implement a unified `run_command` helper in `core/bridge.py` returning `CommandResult` dataclass: `(success: bool, stdout: str, stderr: str, returncode: int)`.
- **Timeout & Exception Handling**: Standard 15-second timeout on Swift helper execution with explicit exception catching and structured logging (`❌ Error: ...`).

### 4. Pytest Testing & Mocking Infrastructure
- **Directory Layout**: Create `tests/` directory with `conftest.py`.
- **Fixtures**:
  - `mock_swift_bridge`: Intercepts Swift execution and simulates Cocoa AppKit response.
  - `mock_macos_api`: Intercepts `urllib.request` calls and returns mock `macosicons.com` JSON and `.icns` binary payloads.
  - `temp_app_bundle`: Creates lightweight `.app` bundle structure in `tmp_path` for testing injection and icon recovery.
- **Test Modules**:
  - `tests/test_config.py`
  - `tests/test_bridge.py`
  - `tests/test_api_client.py`
  - `tests/test_mac_utils.py`
  - `tests/test_cli.py`

---

## Code Context & Assets
- `mac_icon_studio.py`: Lines 1–150 (Web GUI server), Lines 790–1090 (Swift CLI helper script string & SQLite cleanup)
- `mac_icon_injector.py`: Lines 1–180 (CLI scanner, autofetch, inject, restore)
- `PANDUAN_CLEANUP_DAN_INJEKSI_IKON_MACOS.md`: System cleanup & Launchpad SQLite repair guidelines

---

## Deferred / Out of Scope for Phase 1
- Web GUI Dark Space glassmorphism redesign (deferred to Phase 2 - `/gsd-ui-phase`)
- Expanded AGY AI Icon Generator canvas synthesis (deferred to Phase 2)
- Standalone PyInstaller App Bundle packaging (deferred to Phase 4)
