# Phase 19 Discussion Log: Subsystem & Dependency Purge

## Date: 2026-08-20

### Questions & Decisions
1. **Backend Route Deletion**: Complete removal of `/api/generate-ai` and `/api/agy/generate` from `mac_icon_studio.py`.
2. **Lucide Dataset Deletion**: Deletion of `lucide-icons.json` (626 KB) and generator script `generate_lucide_dataset.py`.
3. **Dependency Trimming**: Removal of `lenis` and AI dependencies, retaining supporting font/icon libraries.
4. **Frontend Studio Components**: Complete deletion of all Studio & AI components and stores.
5. **PyInstaller Spec**: Cleaned `hiddenimports` removing `core.agy_engine`.
6. **Test Suite Handling**: Permanent removal of obsolete test files with 100% pass rate target on remaining tests.
