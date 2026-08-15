#!/usr/bin/env bash
set -euo pipefail

# Bash wrapper for Python sidecar compilation
ROOT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"

echo "🚀 Building macOS Python Sidecar Binary..."
python3 "$ROOT_DIR/scripts/build_sidecar.py"
