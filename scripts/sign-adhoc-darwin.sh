#!/usr/bin/env bash
set -euo pipefail

# Inside-Out Ad-Hoc Codesigning Script for Launchpad Icon Studio on macOS

APP_PATH="${1:-dist/bundle/mac-arm64/Launchpad Icon Studio.app}"
if [ ! -d "$APP_PATH" ]; then
    APP_PATH="dist/bundle/mac/Launchpad Icon Studio.app"
fi

ENTITLEMENTS="build/entitlements.mac.plist"

if [ ! -d "$APP_PATH" ]; then
    echo "⚠️ Warning: $APP_PATH not found. Skipping ad-hoc signing (run after electron-builder packaging)."
    exit 0
fi

echo "🔐 Performing inside-out ad-hoc codesigning on: $APP_PATH"

echo "1. Stripping quarantine and extended attributes..."
xattr -cr "$APP_PATH"

echo "2. Ensuring execute permissions and signing bundled binaries..."
if [ -f "$APP_PATH/Contents/Resources/bin/launchpad_helper" ]; then
    chmod +x "$APP_PATH/Contents/Resources/bin/launchpad_helper"
    codesign --force --options runtime --sign - "$APP_PATH/Contents/Resources/bin/launchpad_helper"
fi

if [ -f "$APP_PATH/Contents/Resources/python/darwin/mac_icon_studio/mac_icon_studio" ]; then
    chmod +x "$APP_PATH/Contents/Resources/python/darwin/mac_icon_studio/mac_icon_studio"
    codesign --force --options runtime --entitlements "$ENTITLEMENTS" --sign - "$APP_PATH/Contents/Resources/python/darwin/mac_icon_studio/mac_icon_studio"
fi

echo "3. Signing shared libraries (.dylib, .so, .node)..."
find "$APP_PATH/Contents/Resources" "$APP_PATH/Contents/Frameworks" -type f \( -name "*.dylib" -o -name "*.so" -o -name "*.node" \) -exec codesign --force --options runtime --sign - {} + 2>/dev/null || true

echo "4. Signing nested frameworks and helper applications..."
if [ -d "$APP_PATH/Contents/Frameworks" ]; then
    find "$APP_PATH/Contents/Frameworks" -type d \( -name "*.framework" -o -name "*.app" \) | while read -r item; do
        codesign --force --options runtime --entitlements "$ENTITLEMENTS" --sign - "$item"
    done
fi

echo "5. Signing main application bundle..."
codesign --force --deep --options runtime --entitlements "$ENTITLEMENTS" --sign - "$APP_PATH"

echo "6. Verifying signature..."
codesign --verify --deep --strict --verbose=2 "$APP_PATH"

echo "✅ Ad-hoc signing completed successfully for $APP_PATH!"
