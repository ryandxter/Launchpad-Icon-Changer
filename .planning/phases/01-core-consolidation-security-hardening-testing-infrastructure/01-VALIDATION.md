# Phase 1: Core Consolidation, Security Hardening & Testing Infrastructure — Validation Strategy

**File Path**: [`.planning/phases/01-core-consolidation-security-hardening-testing-infrastructure/01-VALIDATION.md`](file:///Users/chiio/VSCode/launchpad-ico/.planning/phases/01-core-consolidation-security-hardening-testing-infrastructure/01-VALIDATION.md)  
**Created At**: 2026-08-10  
**Phase**: Phase 1  

---

## 1. Validation Architecture & Test Suite Map

### Automated Test Coverage Target
- **Target Framework**: `pytest`
- **Target Location**: `tests/`
- **Pass Rate Gate**: 100% test pass rate

| Test Module | Coverage Domain | Key Assertion / Verification |
| :--- | :--- | :--- |
| `tests/test_config.py` | `core/config.py` | API Key loaded from env/`.env`, SSL context has `verify_mode == CERT_REQUIRED` |
| `tests/test_bridge.py` | `core/bridge.py` | `run_command` timeout handling, array arguments, AppKit icon set/restore return state |
| `tests/test_mac_utils.py` | `core/mac_utils.py` | App bundle scanner filters helper services, cache reset executes without `shell=True`, SQLite ghost app purge |
| `tests/test_api_client.py` | `core/api_client.py` | `.icns` priority URL selection, HTTP 200 validation, safe icon download & injection |
| `tests/test_cli.py` | `mac_icon_injector.py` | CLI subcommands (`scan`, `autofetch`, `inject`, `restore`, `refresh`) execute cleanly |

---

## 2. Security & Compliance Gates (`/gsd-secure-phase`)

- [ ] **Secret Hardening**: Zero hardcoded API keys in source files (`mac_icon_studio.py`, `mac_icon_injector.py`, `core/*.py`).
- [ ] **SSL Enforcement**: Zero occurrences of `ssl.CERT_NONE` or `check_hostname = False`.
- [ ] **Subprocess Injection Defense**: Zero occurrences of `subprocess.run(..., shell=True)`. All commands use list argument arrays.
- [ ] **Permission Safety**: `ensure_app_writable()` verifies `os.access(app_path, os.W_OK)` before file modifications.

---

## 3. Code Quality & Consolidation Gates

- [ ] **Zero Code Duplication**: Swift helper script code, app scanning, API client logic, and cache reset routines are removed from entry points and consolidated into `core/`.
- [ ] **Thin Entry Points**: `mac_icon_studio.py` and `mac_icon_injector.py` import strictly from `core/`.
- [ ] **PEP 8 Compliance**: Clean python code structure and proper type hinting across `core/`.

---

## 4. Verification Execution Commands

```bash
# 1. Run full pytest test suite
pytest tests/ -v

# 2. Security audit checks
grep -rn "API_KEY = \"6" .
grep -rn "ssl.CERT_NONE" .
grep -rn "shell=True" .

# 3. Validate entry points syntax
python3 -m py_compile mac_icon_studio.py mac_icon_injector.py core/*.py
```
