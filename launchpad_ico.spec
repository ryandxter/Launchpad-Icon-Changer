import os

block_cipher = None
web_datas = ('web/dist', 'web') if os.path.exists('web/dist/index.html') else ('web', 'web')

a = Analysis(
    ['mac_icon_studio.py'],
    pathex=[],
    binaries=[],
    datas=[web_datas] if os.path.exists('web/dist/index.html') else [('web', 'web')],
    hiddenimports=[
        'core',
        'core.bridge',
        'core.mac_utils',
        'core.agy_engine',
        'core.api_client',
        'core.config',
        'core.menu_bar',
        'rumps',
        'AppKit',
        'Foundation',
        'objc',
        'sqlite3',
        'urllib.request',
        'json',
        'webbrowser',
        'threading',
        'certifi',
    ],
    hookspath=[],
    hooksconfig={},
    runtime_hooks=[],
    excludes=[],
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
    name='launchpad-ico',
    debug=False,
    bootloader_ignore_signals=False,
    strip=False,
    upx=True,
    console=False,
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
    strip=False,
    upx=True,
    upx_exclude=[],
    name='macOS Icon Studio',
)

app = BUNDLE(
    coll,
    name='macOS Icon Studio.app',
    icon='app.icns',
    bundle_identifier='com.launchpadico.macosiconstudio',
    info_plist={
        'CFBundleName': 'macOS Icon Studio',
        'CFBundleDisplayName': 'macOS Icon Studio',
        'CFBundleIdentifier': 'com.launchpadico.macosiconstudio',
        'CFBundleVersion': '1.0.0',
        'CFBundleShortVersionString': '1.0.0',
        'LSUIElement': '1',
    },
)

