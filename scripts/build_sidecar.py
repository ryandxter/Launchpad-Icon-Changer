#!/usr/bin/env python3
"""
Automated PyInstaller build pipeline for Launchpad Icon Studio Python sidecar daemon.
Produces standalone binary in dist/python/darwin/mac_icon_studio/.
"""

import os
import sys
import shutil
import subprocess

BASE_DIR = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))


def build_sidecar():
    print("🚀 Starting Python Sidecar build pipeline...")
    
    # 1. Compile Swift helper first
    swift_script = os.path.join(BASE_DIR, "scripts", "compile_swift.sh")
    if os.path.exists(swift_script):
        print("🔨 Ensuring Swift Cocoa helper is compiled...")
        subprocess.run(["bash", swift_script], check=True, cwd=BASE_DIR)

    # 2. Check PyInstaller availability
    try:
        import PyInstaller
        print(f"📦 PyInstaller version {PyInstaller.__version__} detected")
    except ImportError:
        print("❌ PyInstaller is not installed. Please install with: pip install pyinstaller")
        sys.exit(1)

    # 3. Clean previous build artifacts
    build_dir = os.path.join(BASE_DIR, "build")
    dist_sidecar_dir = os.path.join(BASE_DIR, "dist", "python", "darwin", "mac_icon_studio")
    
    if os.path.exists(dist_sidecar_dir):
        print(f"🧹 Cleaning previous sidecar output: {dist_sidecar_dir}")
        shutil.rmtree(dist_sidecar_dir, ignore_errors=True)

    spec_file = os.path.join(BASE_DIR, "launchpad_ico.spec")
    
    # 4. Invoke PyInstaller
    cmd = [
        sys.executable,
        "-m",
        "PyInstaller",
        "--noconfirm",
        "--clean",
        "--distpath", os.path.join(BASE_DIR, "dist", "python", "darwin"),
        spec_file,
    ]
    
    print(f"⚙️ Running PyInstaller: {' '.join(cmd)}")
    result = subprocess.run(cmd, cwd=BASE_DIR)
    
    if result.returncode != 0:
        print("❌ PyInstaller compilation failed!")
        sys.exit(result.returncode)

    print("✅ Python Sidecar compiled successfully!")
    print(f"📁 Binary location: {dist_sidecar_dir}")


if __name__ == "__main__":
    build_sidecar()
