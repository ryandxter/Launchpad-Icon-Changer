#!/usr/bin/env bash
set -euo pipefail

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
PROJECT_ROOT="$(cd "${SCRIPT_DIR}/.." && pwd)"

cd "${PROJECT_ROOT}"

echo "=================================================="
echo " Starting macOS Icon Studio Build Automation Pipeline"
echo "=================================================="

# Step 1: Pre-flight check running pytest tests/ -v
echo "[Step 1/5] Running pre-flight unit test suite..."
pytest tests/ -v

# Step 2: PyInstaller build pyinstaller --clean -y launchpad_ico.spec (if pyinstaller available)
echo "[Step 2/5] Checking PyInstaller availability and building app bundle..."
if command -v pyinstaller &> /dev/null; then
    rm -rf dist/
    pyinstaller --clean -y launchpad_ico.spec
else
    echo "Warning: PyInstaller command not found in PATH. Skipping binary compilation step."
fi

# Step 3: Codesign dist/macOS Icon Studio.app
echo "[Step 3/5] Applying ad-hoc codesign to app bundle if present..."
if [ -d "dist/macOS Icon Studio.app" ]; then
    ENTITLEMENTS_FLAG=""
    if [ -f "entitlements.plist" ]; then
        ENTITLEMENTS_FLAG="--entitlements entitlements.plist"
    fi
    codesign --force --deep ${ENTITLEMENTS_FLAG} -s - "dist/macOS Icon Studio.app" 2>/dev/null || true
    echo "Codesign executed on dist/macOS Icon Studio.app"
else
    echo "Notice: dist/macOS Icon Studio.app not found. Skipping codesign."
fi

# Step 4: Package release ZIP macOS-Icon-Studio-v1.0.0.zip
echo "[Step 4/5] Packaging release ZIP artifact..."
if [ -d "dist/macOS Icon Studio.app" ]; then
    rm -f macOS-Icon-Studio-v1.0.0.zip
    ditto -c -k --keepParent "dist/macOS Icon Studio.app" macOS-Icon-Studio-v1.0.0.zip
    echo "Release package created: macOS-Icon-Studio-v1.0.0.zip"
else
    echo "Notice: dist/macOS Icon Studio.app not found. Skipping ZIP creation."
fi

# Step 5: Execute post-build cache cleanup purging build/, .pytest_cache, __pycache__, *.pyc
echo "[Step 5/5] Executing post-build cache cleanup..."
rm -rf build/
rm -rf .pytest_cache
find . -type d -name "__pycache__" -exec rm -rf {} + 2>/dev/null || true
find . -type f -name "*.pyc" -delete 2>/dev/null || true
echo "Cleanup completed successfully."

echo "=================================================="
echo " macOS Icon Studio Build Automation Finished!"
echo "=================================================="
