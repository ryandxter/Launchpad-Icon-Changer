# Phase 1: Core Consolidation, Security Hardening & Testing Infrastructure — Discussion Log

## Overview
This document records the user selections and discussion choices gathered during the `/gsd-discuss-phase 1` session.

---

## Discussion Items & Selections

### Area 1: Core Module Architecture
- **Options Presented**:
  1. (Recommended) 4-Module Core: `core/bridge.py` (Swift/Cocoa), `core/mac_utils.py` (Launchpad/Dock), `core/config.py` (Settings/Env), `core/api_client.py` (macOSIcons API)
  2. 2-Module Core: `core/system.py` (Bridge & OS utils) + `core/api.py` (API & Config)
- **User Selection**: Option 1 — 4-Module Core Architecture.

### Area 2: Secret & Security Strategy (`/gsd-secure-phase`)
- **Options Presented**:
  1. (Recommended) Env Var + `.env` file with strict SSL enabled by default (no hardcoded keys)
  2. Env Var only (fail if MACOSICONS_API_KEY is not set)
- **User Selection**: Option 1 — Env Var + `.env` file with strict SSL enabled by default.

### Area 3: Subprocess Safety & Error Handling
- **Options Presented**:
  1. (Recommended) Array-based subprocess execution (no `shell=True`), explicit timeouts (15s), structured return objects (`CommandResult`), user-owned permission fixes
  2. Basic subprocess wrapper with logging and default exceptions
- **User Selection**: Option 1 — Array-based subprocess execution with timeouts and structured return objects.

### Area 4: Testing Strategy & Mocking
- **Options Presented**:
  1. (Recommended) `tests/` directory with `conftest.py` fixtures mocking Swift CLI execution, AppKit NSWorkspace, and HTTP API calls
  2. Minimal unit tests without external dependency mocks
- **User Selection**: Option 1 — `tests/` directory with `conftest.py` fixtures.

---

## Summary of Outcomes
All implementation decisions for Phase 1 are locked in [`01-CONTEXT.md`](file:///Users/chiio/VSCode/launchpad-ico/.planning/phases/01-core-consolidation-security-hardening-testing-infrastructure/01-CONTEXT.md). Downstream agents will proceed with research and planning based on these decisions.
