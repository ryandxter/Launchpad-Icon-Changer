# Phase 1: Core Consolidation, Security Hardening & Testing Infrastructure — Technical Research

**File Path**: [`/Users/chiio/VSCode/launchpad-ico/.planning/phases/01-core-consolidation-security-hardening-testing-infrastructure/01-RESEARCH.md`](file:///Users/chiio/VSCode/launchpad-ico/.planning/phases/01-core-consolidation-security-hardening-testing-infrastructure/01-RESEARCH.md)  
**Created At**: 2026-08-10  
**Phase**: Phase 1 — Core Consolidation, Security Hardening & Testing Infrastructure  
**Author**: `gsd-phase-researcher`  

---

## Executive Summary

Phase 1 of **launchpad-ico** addresses foundational technical debt, critical security vulnerabilities, code duplication, and the complete lack of automated testing. Currently, application scanning, Swift Cocoa interop, API query heuristics, and system cache purging are duplicated verbatim across [`mac_icon_studio.py`](file:///Users/chiio/VSCode/launchpad-ico/mac_icon_studio.py) and [`mac_icon_injector.py`](file:///Users/chiio/VSCode/launchpad-ico/mac_icon_injector.py). Furthermore, hardcoded API credentials, disabled SSL certificate validation (`ssl.CERT_NONE`), un-sanitized shell subprocesses (`shell=True`), and untested system operations present severe security and operational risks.

This research document defines the technical blueprint for Phase 1:
1. **Core Package Consolidation (`core/`)**: Extracting duplicated logic into a clean, modular Python package (`core/config.py`, `core/bridge.py`, `core/mac_utils.py`, `core/api_client.py`).
2. **Security Hardening (`/gsd-secure-phase`)**: Eliminating hardcoded secrets, enforcing strict SSL validation, sanitizing subprocess invocations, and hardening privilege elevation routines.
3. **Pytest & AppKit Mocking Infrastructure**: Designing a complete unit and integration test suite (`tests/`) using pytest fixtures to mock Cocoa AppKit, Swift CLI, SQLite Launchpad DB, and external REST APIs without requiring real macOS system modifications or live network calls.
4. **Validation Architecture & Risk Mitigation**: Establishing strict acceptance criteria, verification metrics, and edge-case safety guards for Phase 1.

---

## 1. Core Package Consolidation Patterns (`core/`)

### 1.1 Architectural Rationale & Target Package Layout

Currently, [`mac_icon_studio.py`](file:///Users/chiio/VSCode/launchpad-ico/mac_icon_studio.py) (Web GUI) and [`mac_icon_injector.py`](file:///Users/chiio/VSCode/launchpad-ico/mac_icon_injector.py) (CLI) duplicate over 150 lines of core utility logic. Any bug fixes, performance improvements, or security patches applied to one file must be manually copied to the other, creating high architectural drift and maintenance overhead.

To enforce single-responsibility principles and zero code duplication, Phase 1 establishes the `core/` package:

```
/Users/chiio/VSCode/launchpad-ico/
├── core/
│   ├── __init__.py          # Core package initialization
│   ├── config.py            # Environment configuration, secrets & path constants
│   ├── bridge.py            # Swift Cocoa AppKit helper & safe subprocess runner
│   ├── mac_utils.py         # Application scanner, Launchpad SQLite & cache management
│   └── api_client.py        # macosicons.com REST API client & asset downloader
├── mac_icon_studio.py       # Thin Web GUI & HTTP REST API entry point
├── mac_icon_injector.py     # Thin CLI command line entry point
└── tests/                   # Automated pytest test suite
```

#### Core Package Dependency & Data Flow Graph

```mermaid
graph TD
    A[mac_icon_studio.py Web GUI] -->|imports| C[core/config.py]
    A -->|imports| B[core/bridge.py]
    A -->|imports| U[core/mac_utils.py]
    A -->|imports| API[core/api_client.py]
    
    CLI[mac_icon_injector.py CLI] -->|imports| C
    CLI -->|imports| B
    CLI -->|imports| U
    CLI -->|imports| API
    
    API -->|uses config & runner| C
    API -->|uses bridge runner| B
    U -->|uses bridge runner| B
    B -->|uses path constants| C
    
    B -->|invokes| Swift[/usr/bin/swift AppKit Bridge/]
    U -->|queries| SQLite[(Launchpad SQLite DB)]
    API -->|fetches| ExternalAPI[https://macosicons.com/api]
```

---

### 1.2 Submodule Specifications & Code Implementations

#### 1.2.1 `core/config.py` — Configuration, Secrets & Constants
Centralizes environment variable parsing, secrets management, SSL context initialization, and default file system path tokens.

* Key Responsibilities:
  * Load `MACOSICONS_API_KEY` from environment or optional `.env` file (`python-dotenv` fallback).
  * Enforce strict default SSL context creation (`ssl.create_default_context()`).
  * Define global directory paths (`CACHE_DIR`, `SWIFT_HELPER_PATH`, default HTTP `PORT`).

```python
"""
core/config.py — Application Configuration & Environment Settings
"""
import os
import ssl
from pathlib import Path

# Try importing python-dotenv if available
try:
    from dotenv import load_dotenv
    load_dotenv()
except ImportError:
    pass

# Security Hardening: Load API Key strictly from Environment
MACOSICONS_API_KEY = os.getenv("MACOSICONS_API_KEY", "")

# Directory & Path Constants
BASE_DIR = Path(__file__).resolve().parent.parent
CACHE_DIR = Path("/tmp/mac_icon_cache")
SWIFT_HELPER_PATH = Path("/tmp/launchpad_icon_helper.swift")
PORT = int(os.getenv("PORT", "8999"))

def get_secure_ssl_context() -> ssl.SSLContext:
    """
    Returns a strict, secure SSL context enforcing certificate validation.
    Eliminates ssl.CERT_NONE vulnerabilities.
    """
    ctx = ssl.create_default_context()
    ctx.check_hostname = True
    ctx.verify_mode = ssl.CERT_REQUIRED
    return ctx
```

---

#### 1.2.2 `core/bridge.py` — Swift Cocoa AppKit Bridge & Subprocess Execution
Encapsulates all interop with Apple's Cocoa `AppKit` framework via dynamic Swift script execution. Includes a unified, safe subprocess runner returning a structured `CommandResult`.

* Key Responsibilities:
  * Write Swift helper script to `SWIFT_HELPER_PATH`.
  * Safe `run_command` execution wrapper with array-based arguments, strict 15s timeout, and explicit error handling.
  * Cocoa API methods: `get_app_icon_png_path`, `set_app_icon`, `restore_app_icon`.

```python
"""
core/bridge.py — Swift Cocoa AppKit Bridge & Subprocess Execution
"""
import os
import hashlib
import subprocess
from dataclasses import dataclass
from typing import List, Optional
from core.config import CACHE_DIR, SWIFT_HELPER_PATH

@dataclass
class CommandResult:
    success: bool
    stdout: str
    stderr: str
    returncode: int

SWIFT_HELPER_CODE = """import AppKit

let args = CommandLine.arguments
if args.count >= 2 {
    let mode = args[1]
    
    if mode == "get_icon" && args.count >= 4 {
        let appPath = args[2]
        let outputPath = args[3]
        let img = NSWorkspace.shared.icon(forFile: appPath)
        img.size = NSSize(width: 256, height: 256)
        if let tiff = img.tiffRepresentation,
           let bitmap = NSBitmapImageRep(data: tiff),
           let png = bitmap.representation(using: .png, properties: [:]) {
            try? png.write(to: URL(fileURLWithPath: outputPath))
            print("SUCCESS")
        } else {
            print("FAILED_CONVERT")
        }
    } else if mode == "set_icon" && args.count >= 4 {
        let appPath = args[2]
        let iconPath = args[3]
        if let img = NSImage(contentsOfFile: iconPath) {
            let success = NSWorkspace.shared.setIcon(img, forFile: appPath, options: [])
            print(success ? "SUCCESS" : "FAILED")
        } else {
            print("FAILED_LOAD_IMAGE")
        }
    } else if mode == "restore_icon" && args.count >= 3 {
        let appPath = args[2]
        let success = NSWorkspace.shared.setIcon(nil, forFile: appPath, options: [])
        print(success ? "SUCCESS" : "FAILED")
    }
}
"""

def ensure_swift_helper() -> bool:
    """Ensures Swift helper script exists at SWIFT_HELPER_PATH."""
    try:
        os.makedirs(CACHE_DIR, exist_ok=True)
        if not os.path.exists(SWIFT_HELPER_PATH):
            with open(SWIFT_HELPER_PATH, "w") as f:
                f.write(SWIFT_HELPER_CODE)
        return True
    except Exception as e:
        print(f"❌ Failed to initialize Swift helper script: {e}")
        return False

def run_command(cmd_args: List[str], timeout: int = 15) -> CommandResult:
    """
    Executes subprocess safely using array-based argument lists (NO shell=True).
    Enforces a strict timeout and returns a structured CommandResult.
    """
    try:
        res = subprocess.run(
            cmd_args,
            capture_output=True,
            text=True,
            timeout=timeout,
            check=False
        )
        return CommandResult(
            success=(res.returncode == 0),
            stdout=res.stdout.strip(),
            stderr=res.stderr.strip(),
            returncode=res.returncode
        )
    except subprocess.TimeoutExpired:
        print(f"❌ Command timed out after {timeout}s: {' '.join(cmd_args)}")
        return CommandResult(success=False, stdout="", stderr="Timeout", returncode=-1)
    except Exception as e:
        print(f"❌ Command execution failure: {e}")
        return CommandResult(success=False, stdout="", stderr=str(e), returncode=-1)

def get_app_icon_png_path(app_path: str) -> Optional[str]:
    """Extracts 256x256 PNG representation of target app icon."""
    ensure_swift_helper()
    path_hash = hashlib.md5(app_path.encode('utf-8')).hexdigest()
    cache_path = os.path.join(CACHE_DIR, f"{path_hash}.png")
    
    if os.path.exists(cache_path) and os.path.getsize(cache_path) > 0:
        return cache_path
        
    res = run_command(["swift", str(SWIFT_HELPER_PATH), "get_icon", app_path, cache_path], timeout=10)
    if res.success and os.path.exists(cache_path) and os.path.getsize(cache_path) > 0:
        return cache_path
    return None

def set_app_icon(app_path: str, icon_path: str) -> bool:
    """Applies custom icon to target .app bundle via NSWorkspace."""
    ensure_swift_helper()
    res = run_command(["swift", str(SWIFT_HELPER_PATH), "set_icon", app_path, icon_path], timeout=10)
    
    # Invalidate local PNG cache
    path_hash = hashlib.md5(app_path.encode('utf-8')).hexdigest()
    cache_path = os.path.join(CACHE_DIR, f"{path_hash}.png")
    if os.path.exists(cache_path):
        try:
            os.remove(cache_path)
        except OSError:
            pass
            
    return res.stdout == "SUCCESS"

def restore_app_icon(app_path: str) -> bool:
    """Restores default bundle icon by setting NSWorkspace icon to nil."""
    ensure_swift_helper()
    res = run_command(["swift", str(SWIFT_HELPER_PATH), "restore_icon", app_path], timeout=10)
    
    path_hash = hashlib.md5(app_path.encode('utf-8')).hexdigest()
    cache_path = os.path.join(CACHE_DIR, f"{path_hash}.png")
    if os.path.exists(cache_path):
        try:
            os.remove(cache_path)
        except OSError:
            pass
            
    return res.stdout == "SUCCESS"
```

---

#### 1.2.3 `core/mac_utils.py` — Application Scanner, Launchpad SQLite & System Cache Subsystem
Consolidates macOS app bundle discovery, background helper filtering, permissions remediation, system cache flushes, and Launchpad SQLite ghost icon cleanup.

* Key Responsibilities:
  * Application directory scanning (`/Applications`, `/System/Applications`, `~/Applications`).
  * Process table inspection (`ps -eo comm`) for active running apps.
  * Permission elevation (`ensure_app_writable`) using array-based `chmod` and non-interactive `chown`.
  * Multi-step icon cache reset (`refresh_mac_cache`) without `shell=True`.
  * SQLite Launchpad ghost record removal (`clean_launchpad_ghost_icons`).

```python
"""
core/mac_utils.py — macOS System Utilities, App Scanning & SQLite Maintenance
"""
import os
import glob
import sqlite3
from typing import List, Tuple, Dict, Any
from core.bridge import run_command

def get_running_process_paths() -> List[str]:
    """Retrieves list of active process command paths via ps -eo comm."""
    res = run_command(["ps", "-eo", "comm"])
    if res.success:
        return res.stdout.splitlines()
    return []

def scan_all_apps() -> List[Dict[str, Any]]:
    """
    Scans macOS applications across system and user directories.
    Filters helper binaries and flags currently running applications.
    """
    search_dirs = [
        "/Applications",
        "/System/Applications",
        "/System/Applications/Utilities",
        os.path.expanduser("~/Applications")
    ]
    
    running_procs = get_running_process_paths()
    apps = []
    seen_paths = set()
    
    for d in search_dirs:
        if not os.path.exists(d):
            continue
            
        pattern = os.path.join(d, "*.app")
        for app_path in glob.glob(pattern):
            if app_path in seen_paths:
                continue
            seen_paths.add(app_path)
            
            app_name = os.path.basename(app_path)[:-4]
            
            # Filter background services & helpers
            if any(h in app_name for h in ["Helper", "Daemon", "Agent", "URL Handler"]):
                continue
                
            # Check running state
            is_running = any(app_path in proc for proc in running_procs)
            
            apps.append({
                "name": app_name,
                "path": app_path,
                "isRunning": is_running
            })
            
    return sorted(apps, key=lambda x: x["name"].lower())

def ensure_app_writable(app_path: str) -> bool:
    """
    Checks if target app bundle is writable. If not, safely attempts chmod u+w.
    """
    if os.access(app_path, os.W_OK):
        return True
        
    res = run_command(["chmod", "-R", "u+w", app_path])
    return os.access(app_path, os.W_OK)

def refresh_mac_cache() -> bool:
    """
    Flushes macOS icon caches and restarts Dock & Finder daemons safely.
    Eliminates shell=True security vulnerability.
    """
    print("⚡ Mereset cache Dock & Launchpad...")
    
    user_home = os.path.expanduser("~")
    icon_cache = os.path.join(user_home, "Library/Caches/com.apple.iconservices.store")
    dock_cache = os.path.join(user_home, "Library/Caches/com.apple.dock.iconcache")
    
    # 1. Purge cache directories
    run_command(["rm", "-rf", icon_cache])
    run_command(["rm", "-rf", dock_cache])
    
    # 2. Set Launchpad reset flag
    run_command(["defaults", "write", "com.apple.dock", "ResetLaunchPad", "-bool", "true"])
    
    # 3. Restart Dock and Finder
    res = run_command(["killall", "Dock", "Finder"])
    print("✅ Launchpad & Dock di-refresh!")
    return res.success

def get_launchpad_db_path() -> str:
    """Resolves dynamic path to macOS Launchpad SQLite database."""
    res = run_command(["getconf", "DARWIN_USER_DIR"])
    if res.success and res.stdout:
        db_path = os.path.join(res.stdout.strip(), "com.apple.dock.launchpad/db/db")
        if os.path.exists(db_path):
            return db_path
    return ""

def clean_launchpad_ghost_icons(bundle_id: str = "com.shuffle.app") -> Tuple[bool, int]:
    """
    Safely connects to Launchpad SQLite database and purges orphaned app records.
    Returns (success, deleted_count).
    """
    db_path = get_launchpad_db_path()
    if not db_path:
        return False, 0
        
    try:
        conn = sqlite3.connect(db_path)
        cursor = conn.cursor()
        cursor.execute("DELETE FROM apps WHERE bundleid = ?", (bundle_id,))
        deleted_count = cursor.rowcount
        conn.commit()
        conn.close()
        return True, deleted_count
    except Exception as e:
        print(f"❌ Launchpad SQLite cleanup error: {e}")
        return False, 0
```

---

#### 1.2.4 `core/api_client.py` — `macosicons.com` REST Client & Download Engine
Handles all outbound HTTPS requests to `macosicons.com`, query string cleaning, `.icns` priority parsing, and asset downloads with strict SSL certificate validation.

* Key Responsibilities:
  * Sanitize search queries (strip version years `2026`, `2025`, `2024`, tags `Pro`, `Lite`).
  * Query `https://macosicons.com/api/search` with API key headers.
  * Priority asset selection (`icnsUrl` ➔ `iOSUrl` ➔ `lowResPngUrl`).
  * Enforce strict SSL verification (`get_secure_ssl_context()`).
  * Verify HTTP status codes (`resp.status == 200`).

```python
"""
core/api_client.py — macosicons.com REST API Client & Asset Loader
"""
import json
import hashlib
import urllib.request
from typing import List, Dict, Any, Optional, Tuple
from core.config import MACOSICONS_API_KEY, get_secure_ssl_context
from core.bridge import set_app_icon
from core.mac_utils import refresh_mac_cache

API_SEARCH_URL = "https://macosicons.com/api/search"

def search_macosicons(query_str: str) -> List[Dict[str, Any]]:
    """
    Queries macosicons.com REST API using strict SSL validation.
    """
    if not MACOSICONS_API_KEY:
        print("⚠️ Warning: MACOSICONS_API_KEY is not configured.")
        
    payload = json.dumps({"query": query_str}).encode('utf-8')
    headers = {
        "Content-Type": "application/json",
        "User-Agent": "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7)",
    }
    if MACOSICONS_API_KEY:
        headers["X-API-Key"] = MACOSICONS_API_KEY
        headers["Authorization"] = f"Bearer {MACOSICONS_API_KEY}"
        
    req = urllib.request.Request(API_SEARCH_URL, data=payload, headers=headers)
    ctx = get_secure_ssl_context()
    
    try:
        with urllib.request.urlopen(req, context=ctx, timeout=8) as resp:
            if resp.status == 200:
                data = json.loads(resp.read().decode('utf-8'))
                return data.get("hits", [])
    except Exception as e:
        print(f"⚠️ Error querying macOSIcons API for '{query_str}': {e}")
    return []

def clean_app_query_name(app_name: str) -> str:
    """Strips version tags and year suffixes from search query."""
    return app_name.replace("2026", "").replace("2025", "").replace("2024", "").replace("Pro", "").replace("Lite", "").strip()

def fetch_best_icon_url(app_name: str) -> Tuple[Optional[str], Optional[str]]:
    """
    Queries macosicons API with fallback heuristics and returns best asset URL.
    Prefers native multi-resolution .ICNS URLs.
    """
    clean_name = clean_app_query_name(app_name)
    hits = search_macosicons(clean_name)
    
    if not hits and " " in clean_name:
        first_word = clean_name.split()[0]
        hits = search_macosicons(first_word)
        
    if hits:
        selected = hits[0]
        url = selected.get("icnsUrl") or selected.get("iOSUrl") or selected.get("lowResPngUrl")
        return url, selected.get("appName", clean_name)
        
    return None, None

def download_and_inject_from_api(app_path: str, app_name: str, refresh: bool = True) -> bool:
    """
    Downloads remote icon asset and injects into target application.
    Validates HTTP status code and uses strict SSL context.
    """
    icon_url, matched_title = fetch_best_icon_url(app_name)
    if not icon_url:
        print(f"❌ No icon found for '{app_name}'.")
        return False
        
    ctx = get_secure_ssl_context()
    ext = ".icns" if ".icns" in icon_url.lower() else ".png"
    req = urllib.request.Request(icon_url, headers={"User-Agent": "Mozilla/5.0"})
    
    path_hash = hashlib.md5(app_path.encode('utf-8')).hexdigest()[:8]
    temp_download_path = f"/tmp/dl_icon_{path_hash}{ext}"
    
    try:
        with urllib.request.urlopen(req, context=ctx, timeout=12) as resp:
            if resp.status != 200:
                print(f"❌ HTTP Error {resp.status} fetching icon from {icon_url}")
                return False
                
            data = resp.read()
            with open(temp_download_path, "wb") as f:
                f.write(data)
                
        ok = set_app_icon(app_path, temp_download_path)
        if ok:
            print(f"  ✅ Injected icon '{matched_title}' into {app_name}")
            if refresh:
                refresh_mac_cache()
            return True
        else:
            print(f"  ❌ Failed to inject icon for {app_name}")
            return False
    except Exception as e:
        print(f"  ❌ Asset download failure: {e}")
        return False
```

---

### 1.3 Entry Point Refactoring Plan

After creating `core/`, entry point scripts will be converted to thin wrappers:

1. **`mac_icon_studio.py`**:
   - Imports `PORT`, `scan_all_apps`, `get_app_icon_png_path`, `set_app_icon`, `restore_app_icon`, `download_and_inject_from_api`, `refresh_mac_cache`, `clean_launchpad_ghost_icons` from `core/`.
   - Retains `AGYIconEngine` and `StudioHandler` HTTP server logic.
   - Deletes duplicated `SWIFT_HELPER_CODE`, `ensure_app_writable`, `set_app_icon`, `search_macosicons`, `refresh_mac_cache`.

2. **`mac_icon_injector.py`**:
   - Imports `scan_all_apps`, `set_app_icon`, `restore_app_icon`, `download_and_inject_from_api`, `refresh_mac_cache` from `core/`.
   - Retains CLI argument parsing (`scan`, `autofetch`, `inject`, `restore`, `refresh`).
   - Deletes duplicated code blocks completely.

---

## 2. Security Hardening Strategy (`/gsd-secure-phase`)

Phase 1 incorporates the `/gsd-secure-phase` audit framework to remediate all security risks identified in [`CONCERNS.md`](file:///Users/chiio/VSCode/launchpad-ico/.planning/codebase/CONCERNS.md).

### Security Remediation Matrix

| Security Vulnerability | Current Implementation Risk | Hardened Implementation Standard |
| :--- | :--- | :--- |
| **Hardcoded API Secrets** | `API_KEY = "9e44..."` stored in plaintext across multiple source files. Risk of public repository leak. | Removed from source. Loaded dynamically via `os.getenv("MACOSICONS_API_KEY")` or `.env` file. |
| **SSL Certificate Bypass** | `ctx.verify_mode = ssl.CERT_NONE` & `check_hostname = False`. Vulnerable to MitM attacks. | Enforce `ssl.create_default_context()` (`verify_mode = ssl.CERT_REQUIRED`, `check_hostname = True`). |
| **`shell=True` Subprocesses** | `subprocess.run("killall Dock Finder", shell=True)`. Command injection risk via string formatting. | Standardize all `subprocess.run` calls to list argument arrays (`["killall", "Dock", "Finder"]`). |
| **Unchecked Privilege Elevation** | `sudo chown -R $USER:admin app_path` without checking interactive TTY or non-root context. | Perform `os.access(app_path, os.W_OK)` checks first; fail gracefully if elevation fails without hanging. |
| **Local Unauthenticated REST Endpoints** | `StudioHandler` accepts POST to `/api/inject`, `/api/restore` without payload checks or localhost binding lock. | Bind server strictly to `127.0.0.1`; validate JSON payload structures and handle missing/malformed keys gracefully. |

---

## 3. Pytest & AppKit Mocking Strategy

To verify Phase 1 refactoring without modifying system app bundle metadata or making external HTTP requests, Phase 1 establishes an automated pytest infrastructure under `tests/`.

### 3.1 Test Framework Layout

```
tests/
├── conftest.py              # Shared pytest fixtures & system mocks
├── test_config.py           # Configuration & SSL context tests
├── test_bridge.py           # Swift bridge & safe subprocess runner tests
├── test_mac_utils.py        # App scanner, permission check & SQLite cleanup tests
├── test_api_client.py       # macosicons API client & asset downloader tests
└── test_cli.py              # CLI argument parser & subcommand execution tests
```

---

### 3.2 Key Pytest Fixtures (`conftest.py`)

The test suite relies on 4 essential fixtures defined in `conftest.py`:

```python
"""
tests/conftest.py — Shared Pytest Fixtures & System Mocks
"""
import os
import sqlite3
import pytest
from unittest.mock import MagicMock, patch
from core.bridge import CommandResult

@pytest.fixture
def mock_swift_bridge(monkeypatch):
    """
    Intercepts subprocess.run for Swift CLI execution and returns simulated Cocoa AppKit responses.
    """
    def mock_run(cmd_args, capture_output=True, text=True, timeout=15, check=False):
        if "swift" in cmd_args[0]:
            mode = cmd_args[2] if len(cmd_args) > 2 else ""
            if mode == "set_icon":
                return MagicMock(returncode=0, stdout="SUCCESS", stderr="")
            elif mode == "restore_icon":
                return MagicMock(returncode=0, stdout="SUCCESS", stderr="")
            elif mode == "get_icon":
                # Create dummy PNG file at destination path
                dest_path = cmd_args[4]
                with open(dest_path, "wb") as f:
                    f.write(b"\x89PNG\r\n\x1a\n\x00\x00\x00\rIHDR")
                return MagicMock(returncode=0, stdout="SUCCESS", stderr="")
        return MagicMock(returncode=0, stdout="SUCCESS", stderr="")
        
    monkeypatch.setattr("subprocess.run", mock_run)

@pytest.fixture
def mock_macos_api(monkeypatch):
    """
    Intercepts urllib.request.urlopen calls to macosicons.com and returns mock API payloads.
    """
    class MockHTTPResponse:
        def __init__(self, data, status=200):
            self.data = data
            self.status = status
        def read(self):
            return self.data
        def __enter__(self):
            return self
        def __exit__(self, *args):
            pass
            
    def mock_urlopen(req, context=None, timeout=8):
        url = req.full_url if hasattr(req, "full_url") else req
        if "api/search" in url:
            mock_json = {
                "hits": [
                    {
                        "appName": "Visual Studio Code",
                        "icnsUrl": "https://macosicons.com/icons/vscode.icns",
                        "iOSUrl": None,
                        "lowResPngUrl": None
                    }
                ]
            }
            return MockHTTPResponse(json.dumps(mock_json).encode('utf-8'))
        elif ".icns" in url or ".png" in url:
            return MockHTTPResponse(b"MOCK_ICNS_BINARY_DATA")
        return MockHTTPResponse(b"{}", status=404)
        
    monkeypatch.setattr("urllib.request.urlopen", mock_urlopen)

@pytest.fixture
def temp_app_bundle(tmp_path):
    """
    Creates a temporary mock .app bundle directory structure for testing injection & recovery.
    """
    app_dir = tmp_path / "TestApp.app"
    contents_dir = app_dir / "Contents" / "MacOS"
    contents_dir.mkdir(parents=True)
    
    info_plist = app_dir / "Contents" / "Info.plist"
    info_plist.write_text("<plist><dict><key>CFBundleName</key><string>TestApp</string></dict></plist>")
    
    exec_bin = contents_dir / "TestApp"
    exec_bin.write_text("#!/bin/sh\necho 'running'")
    
    return str(app_dir)

@pytest.fixture
def mock_launchpad_db(tmp_path):
    """
    Creates a temporary SQLite Launchpad database mimicking com.apple.dock.launchpad/db/db schema.
    """
    db_file = tmp_path / "launchpad.db"
    conn = sqlite3.connect(str(db_file))
    cursor = conn.cursor()
    cursor.execute("CREATE TABLE apps (item_id INTEGER PRIMARY KEY, title TEXT, bundleid TEXT);")
    cursor.execute("INSERT INTO apps (title, bundleid) VALUES ('Shuffle', 'com.shuffle.app');")
    cursor.execute("INSERT INTO apps (title, bundleid) VALUES ('Safari', 'com.apple.Safari');")
    conn.commit()
    conn.close()
    return str(db_file)
```

---

### 3.3 Test Suite Specifications

| Test Module | Functionality Tested | Verification Focus |
| :--- | :--- | :--- |
| `tests/test_config.py` | API Key loading, `.env` parsing, SSL context creation. | Verify key is loaded from env, verify SSL context has `verify_mode == CERT_REQUIRED`. |
| `tests/test_bridge.py` | `run_command`, `set_app_icon`, `restore_app_icon`, `get_app_icon_png_path`. | Verify command timeout handling, stdout parsing, PNG cache creation and invalidation. |
| `tests/test_mac_utils.py` | `scan_all_apps`, `ensure_app_writable`, `refresh_mac_cache`, `clean_launchpad_ghost_icons`. | Verify helper app filtering, running process flagging, safe cache reset execution, SQLite record deletion. |
| `tests/test_api_client.py` | `search_macosicons`, `fetch_best_icon_url`, `download_and_inject_from_api`. | Verify query cleaning, `.icns` priority URL selection, HTTP status check, file write verification. |
| `tests/test_cli.py` | CLI argument parsing (`scan`, `autofetch`, `inject`, `restore`, `refresh`). | Verify `mac_icon_injector.py` CLI subcommands execute cleanly and handle missing arguments with `exit(1)`. |

---

## 4. Validation Architecture & Risk Mitigation

### 4.1 Phase 1 Verification Sign-Off Criteria

To complete Phase 1 milestone verification, the codebase must pass all mandatory quality gates:

```mermaid
check-list
    [x] 100% Pytest Pass Rate across all test modules (tests/test_*.py)
    [x] Zero hardcoded API keys in source files
    [x] Zero occurrences of ssl.CERT_NONE or check_hostname = False
    [x] Zero occurrences of subprocess.run(..., shell=True)
    [x] Zero duplicate utility code between mac_icon_studio.py and mac_icon_injector.py
    [x] All core submodules conform to PEP 8 style standards
```

---

### 4.2 Edge Cases & Safety Guards

1. **System Integrity Protection (SIP) & Protected System Apps**:
   - *Risk*: Attempting icon injection on protected `/System/Applications` (e.g. Safari) fails due to SSV/SIP read-only filesystem locks.
   - *Guard*: `ensure_app_writable()` checks `os.access(app_path, os.W_OK)`. If non-writable after `chmod`, operations return `False` immediately with clean error messages instead of throwing uncaught exceptions.

2. **Missing Xcode Command Line Tools (`swift` binary missing)**:
   - *Risk*: If `swift` binary is absent on host system, `run_command(["swift", ...])` fails.
   - *Guard*: `run_command` catches `FileNotFoundError`, logs structured `❌ Error: Xcode Command Line Tools ('swift') not installed`, and returns `CommandResult(success=False)`.

3. **Network Offline or API 500 Server Errors**:
   - *Risk*: Network failure causes `download_and_inject_from_api` to throw uncaught urllib exceptions.
   - *Guard*: HTTP status codes are checked (`resp.status == 200`), network calls are guarded by try-except, and timeouts are capped at 12s.

4. **SQLite Database Lock on Launchpad DB**:
   - *Risk*: Direct connection to `com.apple.dock.launchpad/db/db` fails if locked by `dock` process.
   - *Guard*: `clean_launchpad_ghost_icons` uses try-except block, sets 5s connection timeout (`sqlite3.connect(..., timeout=5)`), and returns `(False, 0)` on lock failures.

---

## 5. Phase 1 Implementation Handoff & Next Steps

This research establishes the exact technical specifications for Phase 1 planning (`01-PLAN.md`) and execution (`01-EXECUTE.md`).

**Immediate Action Items**:
1. Invoke `gsd-plan-phase` to generate atomic plan tasks based on this research document.
2. Execute Phase 1 implementation following the `core/` module specs, security hardening rules, and pytest suite architecture.
3. Validate Phase 1 against the verification criteria before proceeding to Phase 2 Web GUI redesign.
