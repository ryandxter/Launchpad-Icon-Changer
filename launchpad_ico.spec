# -*- mode: python ; coding: utf-8 -*-

import os
import sys
from PyInstaller.utils.hooks import collect_data_files

block_cipher = None

try:
    BASE_DIR = os.path.abspath(SPECPATH)
except NameError:
    BASE_DIR = os.path.abspath(os.getcwd())

# Collect certifi CA certificates if available
datas = []
try:
    import certifi
    datas.append((certifi.where(), 'certifi'))
except ImportError:
    pass

# Bundle Swift Mach-O helper if precompiled
swift_bin = os.path.join(BASE_DIR, 'dist', 'bin', 'launchpad_helper')
if os.path.exists(swift_bin):
    datas.append((swift_bin, 'dist/bin'))

# Bundle core assets and lucide icons
assets_dir = os.path.join(BASE_DIR, 'assets')
if os.path.exists(assets_dir):
    datas.append((assets_dir, 'assets'))

a = Analysis(
    ['mac_icon_studio.py'],
    pathex=[BASE_DIR],
    binaries=[],
    datas=datas,
    hiddenimports=[
        'AppKit',
        'Foundation',
        'PyObjCTools',
        'PyObjCTools.AppHelper',
        'sqlite3',
        'secrets',
        'hashlib',
        'ssl',
        'json',
        'urllib.parse',
        'urllib.request',
        'http.server',
        'threading',
        'subprocess',
        'core',
        'core.config',
        'core.bridge',
        'core.mac_utils',
        'core.api_client',
        'core.agy_engine',
        'core.menu_bar',
        'core.watchdog',
    ],
    hookspath=[],
    hooksconfig={},
    runtime_hooks=[],
    excludes=['tkinter', 'matplotlib', 'numpy', 'scipy', 'pandas', 'IPython'],
    win_no_prefer_redirects=False,
    win_private_assemblies=False,
    cipher=block_cipher,
    noarchive=False,
)

pyz = PYZ(a.pure, a.zipped_data, cipher=block_cipher)

exe = EXE(
    pyz,
    a.scripts,
    [],
    exclude_binaries=True,
    name='mac_icon_studio',
    debug=False,
    bootloader_ignore_signals=False,
    strip=True,
    upx=False,
    console=True,
    disable_windowed_traceback=False,
    argv_emulation=False,
    target_arch=None,
    codesign_identity=None,
    entitlements_file=None,
)

coll = COLLECT(
    exe,
    a.binaries,
    a.zipfiles,
    a.datas,
    strip=True,
    upx=False,
    upx_exclude=[],
    name='mac_icon_studio',
)
