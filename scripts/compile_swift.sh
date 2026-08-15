#!/usr/bin/env bash
set -euo pipefail

# Compile Swift Cocoa Helper into universal or host Mach-O binary
ROOT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
SOURCE_FILE="$ROOT_DIR/core/swift/launchpad_helper.swift"
OUTPUT_DIR="$ROOT_DIR/dist/bin"
OUTPUT_BIN="$OUTPUT_DIR/launchpad_helper"

mkdir -p "$OUTPUT_DIR"

echo "🔨 Compiling Swift Cocoa helper: $SOURCE_FILE..."

if command -v swiftc >/dev/null 2>&1; then
    # Compile for host architecture with optimizations
    swiftc -O -framework Cocoa "$SOURCE_FILE" -o "$OUTPUT_BIN"
    chmod +x "$OUTPUT_BIN"
    echo "✅ Compiled Swift helper successfully at: $OUTPUT_BIN"
else
    echo "⚠️ swiftc not found in PATH. Skipping Swift compilation."
fi
