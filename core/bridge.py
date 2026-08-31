"""
Swift Cocoa AppKit bridge and safe subprocess runner for macOS Launchpad Icon Injector & Studio.
"""

import os
import json
import shutil
import datetime
import hashlib
import plistlib
import subprocess
from dataclasses import dataclass
from typing import List, Optional, Tuple

from .config import CACHE_DIR, SWIFT_HELPER_PATH, get_resource_path, BASE_DIR
import sys


def get_precompiled_helper_path() -> Optional[str]:
    """
    Checks for precompiled Swift Mach-O helper binary in dist/bin/launchpad_helper,
    packaged Electron extraResources (Contents/Resources/bin/launchpad_helper),
    or PyInstaller sidecar resource paths.
    """
    candidates = [
        # 1. Dev / local build directory
        get_resource_path("dist/bin/launchpad_helper"),
        get_resource_path("bin/launchpad_helper"),
        os.path.join(BASE_DIR, "dist", "bin", "launchpad_helper"),
        os.path.join(BASE_DIR, "bin", "launchpad_helper"),
        # 2. Packaged Electron extraResources relative to sys.executable
        # (sys.executable: Contents/Resources/python/darwin/mac_icon_studio/mac_icon_studio)
        os.path.abspath(os.path.join(os.path.dirname(sys.executable), "dist", "bin", "launchpad_helper")),
        os.path.abspath(os.path.join(os.path.dirname(sys.executable), "bin", "launchpad_helper")),
        os.path.abspath(os.path.join(os.path.dirname(sys.executable), "..", "..", "..", "bin", "launchpad_helper")),
        os.path.abspath(os.path.join(os.path.dirname(sys.executable), "..", "..", "..", "Contents", "Resources", "bin", "launchpad_helper")),
        # 3. Relative to bridge.py module location
        os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "dist", "bin", "launchpad_helper")),
        os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "bin", "launchpad_helper")),
        os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "..", "..", "..", "bin", "launchpad_helper")),
    ]
    for p in candidates:
        if p and os.path.isfile(p) and os.access(p, os.X_OK):
            return p
    return None


@dataclass
class CommandResult:
    """Represents the result of an executed command."""
    success: bool
    stdout: str
    stderr: str
    returncode: int


def run_command(cmd_args: List[str], timeout: int = 15) -> CommandResult:
    """
    Executes a subprocess safely using array arguments without shell=True.
    Catches timeouts and exceptions cleanly.
    """
    try:
        res = subprocess.run(
            cmd_args,
            capture_output=True,
            text=True,
            timeout=timeout,
            check=False,
        )
        return CommandResult(
            success=(res.returncode == 0),
            stdout=res.stdout,
            stderr=res.stderr,
            returncode=res.returncode,
        )
    except subprocess.TimeoutExpired as e:
        return CommandResult(
            success=False,
            stdout="",
            stderr=f"Command timed out after {timeout} seconds: {e}",
            returncode=-1,
        )
    except Exception as e:
        return CommandResult(
            success=False,
            stdout="",
            stderr=str(e),
            returncode=-1,
        )


SWIFT_HELPER_CODE = r"""import AppKit
import Foundation
import Darwin

let args = CommandLine.arguments
if args.count >= 2 {
    let mode = args[1].lowercased()
    
    if (mode == "get" || mode == "get_icon") && args.count >= 4 {
        let appPath = args[2]
        let outputPath = args[3]
        let ws = NSWorkspace.shared
        let img = ws.icon(forFile: appPath)
        img.size = NSSize(width: 256, height: 256)
        if let tiff = img.tiffRepresentation,
           let bitmap = NSBitmapImageRep(data: tiff),
           let png = bitmap.representation(using: .png, properties: [:]) {
            let outURL = URL(fileURLWithPath: outputPath)
            let outDir = outURL.deletingLastPathComponent()
            try? FileManager.default.createDirectory(at: outDir, withIntermediateDirectories: true, attributes: nil)
            try? png.write(to: outURL)
            print("SUCCESS")
        } else {
            print("FAILED_CONVERT")
        }
    } else if (mode == "set" || mode == "set_icon") && args.count >= 4 {
        let appPath = args[2]
        let iconPath = args[3]
        if let img = NSImage(contentsOfFile: iconPath) {
            let success = NSWorkspace.shared.setIcon(img, forFile: appPath, options: [])
            print(success ? "SUCCESS" : "FAILED")
        } else {
            print("FAILED_LOAD_IMAGE")
        }
    } else if (mode == "restore" || mode == "restore_icon") && args.count >= 3 {
        let appPath = args[2]
        let fm = FileManager.default
        let iconR = (appPath as NSString).appendingPathComponent("Icon\r")
        try? fm.removeItem(atPath: iconR)
        let iconCR = (appPath as NSString).appendingPathComponent("Icon\r\r")
        try? fm.removeItem(atPath: iconCR)
        removexattr(appPath, "com.apple.FinderInfo", 0)
        removexattr(appPath, "com.apple.ResourceFork", 0)
        let success = NSWorkspace.shared.setIcon(nil, forFile: appPath, options: [])
        let now = Date()
        try? fm.setAttributes([.modificationDate: now], ofItemAtPath: appPath)
        print("SUCCESS")
    }
}
"""


def ensure_swift_helper() -> bool:
    """
    Ensures CACHE_DIR exists and writes SWIFT_HELPER_CODE to SWIFT_HELPER_PATH.
    Returns True if successful, False otherwise.
    """
    try:
        os.makedirs(CACHE_DIR, exist_ok=True)
        with open(SWIFT_HELPER_PATH, "w", encoding="utf-8") as f:
            f.write(SWIFT_HELPER_CODE)
        return True
    except Exception:
        return False


def ensure_app_writable(app_path: str, allow_elevation: bool = True) -> bool:
    """
    Verifies read/write permissions on application bundle, delegating to core.mac_utils.ensure_app_writable.
    """
    from core.mac_utils import ensure_app_writable as _mac_ensure_app_writable
    return _mac_ensure_app_writable(app_path, allow_elevation=allow_elevation)


def _get_bundle_id(app_path: str) -> str:
    """
    Extracts bundle ID from app's Info.plist, or falls back to app base name.
    """
    info_plist_path = os.path.join(app_path, "Contents", "Info.plist")
    if os.path.exists(info_plist_path):
        try:
            with open(info_plist_path, "rb") as f:
                plist_data = plistlib.load(f)
                bid = plist_data.get("CFBundleIdentifier")
                if bid:
                    return bid
        except Exception:
            pass
    base_name = os.path.basename(app_path.rstrip("/"))
    if base_name.endswith(".app"):
        base_name = base_name[:-4]
    return base_name


def _find_app_icns(app_path: str) -> Optional[str]:
    """
    Finds the main .icns file inside an application's Contents/Resources directory.
    """
    resources_dir = os.path.join(app_path, "Contents", "Resources")
    if not os.path.isdir(resources_dir):
        return None

    info_plist = os.path.join(app_path, "Contents", "Info.plist")
    if os.path.exists(info_plist):
        try:
            with open(info_plist, "rb") as f:
                pdata = plistlib.load(f)
                icon_file = pdata.get("CFBundleIconFile")
                if icon_file:
                    if not icon_file.endswith(".icns"):
                        icon_file += ".icns"
                    candidate = os.path.join(resources_dir, icon_file)
                    if os.path.exists(candidate) and os.path.getsize(candidate) > 0:
                        return candidate
        except Exception:
            pass

    try:
        for fname in os.listdir(resources_dir):
            if fname.endswith(".icns"):
                candidate = os.path.join(resources_dir, fname)
                if os.path.exists(candidate) and os.path.getsize(candidate) > 0:
                    return candidate
    except Exception:
        pass

    return None


def backup_app_icon(app_path: str, bundle_id: str = "") -> Tuple[bool, str]:
    """
    Creates ~/.mac_icon_backups/<bundle_id>/ directory, archives current icon asset
    (original_icon.icns) and backup_manifest.json. Returns (True, backup_dir_path).
    Never writes a 0-byte original_icon.icns file if icon cannot be found.
    """
    if not app_path or not os.path.exists(app_path):
        return False, ""

    if not bundle_id:
        bundle_id = _get_bundle_id(app_path)

    backup_dir = os.path.expanduser(f"~/.mac_icon_backups/{bundle_id}")
    try:
        os.makedirs(backup_dir, exist_ok=True)
        dest_icns = os.path.join(backup_dir, "original_icon.icns")

        if not os.path.exists(dest_icns) or os.path.getsize(dest_icns) == 0:
            src_icns = _find_app_icns(app_path)
            if src_icns and os.path.exists(src_icns) and os.path.getsize(src_icns) > 0:
                shutil.copy2(src_icns, dest_icns)
            elif os.path.exists(dest_icns) and os.path.getsize(dest_icns) == 0:
                try:
                    os.remove(dest_icns)
                except Exception:
                    pass

        manifest_path = os.path.join(backup_dir, "backup_manifest.json")
        manifest_data = {
            "app_path": app_path,
            "bundle_id": bundle_id,
            "timestamp": datetime.datetime.now(datetime.timezone.utc).isoformat(),
        }
        with open(manifest_path, "w", encoding="utf-8") as f:
            json.dump(manifest_data, f, indent=2)

        return True, backup_dir
    except Exception as e:
        print(f"Error backing up app icon for {app_path}: {e}")
        return False, ""


def get_app_icon_png_path(app_path: str) -> Optional[str]:
    """
    Extracts a 256x256 PNG icon of the application to the cache directory.
    If Icon\r is 0-byte or corrupted, auto-heals it before extraction.
    Extraction cascade:
      1. Try precompiled helper `launchpad_helper get <app_path> <cache_path>`.
      2. Fallback to `swift SWIFT_HELPER_PATH get_icon <app_path> <cache_path>`.
      3. Fallback to extracting Contents/Resources/*.icns via `sips -s format png <icns> --out <cache_path>`.
    Returns the path to the cached PNG file, or None if extraction failed.
    """
    if not app_path or not os.path.exists(app_path):
        return None

    from core.mac_utils import heal_corrupted_custom_icon
    healed = heal_corrupted_custom_icon(app_path)
    ensure_swift_helper()
    path_hash = hashlib.md5(app_path.encode("utf-8")).hexdigest()
    cache_path = os.path.join(CACHE_DIR, f"{path_hash}.png")

    if not healed and os.path.exists(cache_path) and os.path.getsize(cache_path) > 0:
        return cache_path
    elif healed and os.path.exists(cache_path):
        try:
            os.remove(cache_path)
        except Exception:
            pass

    # 1. Try precompiled Mach-O helper: launchpad_helper get <app_path> <cache_path>
    helper_bin = get_precompiled_helper_path()
    if helper_bin:
        try:
            res = run_command([helper_bin, "get", app_path, cache_path], timeout=10)
            if res.success and os.path.exists(cache_path) and os.path.getsize(cache_path) > 0:
                return cache_path
        except Exception:
            pass

    # 2. Fallback to swift interpreter: swift SWIFT_HELPER_PATH get_icon <app_path> <cache_path>
    try:
        res = run_command(
            ["swift", SWIFT_HELPER_PATH, "get_icon", app_path, cache_path],
            timeout=10,
        )
        if res.success and os.path.exists(cache_path) and os.path.getsize(cache_path) > 0:
            return cache_path
    except Exception:
        pass

    # 3. Fallback to extracting Contents/Resources/*.icns via sips
    icns_path = _find_app_icns(app_path)
    if icns_path:
        try:
            res = run_command(
                ["sips", "-s", "format", "png", icns_path, "--out", cache_path],
                timeout=10,
            )
            if res.success and os.path.exists(cache_path) and os.path.getsize(cache_path) > 0:
                return cache_path
        except Exception:
            pass

    return None


def invalidate_app_icon_cache(app_path: str) -> None:
    """
    Purges cached PNG and ICNS icon assets from /tmp/mac_icon_cache/ and ~/.mac_icon_cache/
    for the specified application path.
    """
    if not app_path:
        return
    path_hash = hashlib.md5(app_path.encode("utf-8")).hexdigest()

    # 1. /tmp/mac_icon_cache (CACHE_DIR)
    for fname in [f"{path_hash}.png", f"inject_b64_{path_hash[:8]}.png", f"{path_hash[:8]}.png"]:
        fpath = os.path.join(CACHE_DIR, fname)
        if os.path.exists(fpath):
            try:
                os.remove(fpath)
            except Exception:
                pass

    # 2. ~/.mac_icon_cache
    user_cache_dir = os.path.expanduser("~/.mac_icon_cache")
    if os.path.isdir(user_cache_dir):
        for fname in [f"icon_{path_hash}.icns", f"icon_{path_hash[:8]}.icns", f"{path_hash}.png"]:
            fpath = os.path.join(user_cache_dir, fname)
            if os.path.exists(fpath):
                try:
                    os.remove(fpath)
                except Exception:
                    pass


def set_app_icon(app_path: str, icon_path: str) -> bool:
    """
    Applies an icon file to a .app bundle via the Swift helper.
    Backs up current app icon before modifying.
    Deeply invalidates local PNG and ICNS caches for app_path.
    Verifies write permissions and performs elevation via ensure_app_writable.
    """
    backup_app_icon(app_path)
    ensure_swift_helper()
    if not ensure_app_writable(app_path):
        return False

    # Deep cache purge before and after injection
    invalidate_app_icon_cache(app_path)

    helper_bin = get_precompiled_helper_path()
    if helper_bin:
        try:
            res = run_command([helper_bin, "set", app_path, icon_path], timeout=15)
            if res.success and ("SUCCESS" in res.stdout or res.stdout.strip().startswith("SUCCESS")):
                invalidate_app_icon_cache(app_path)
                return True
        except Exception:
            pass

    try:
        res = run_command(
            ["swift", SWIFT_HELPER_PATH, "set_icon", app_path, icon_path],
            timeout=15,
        )
        success = bool(res.success and ("SUCCESS" in res.stdout or res.stdout.strip().startswith("SUCCESS")))
        if success:
            invalidate_app_icon_cache(app_path)
        return success
    except Exception:
        return False


def restore_app_icon(app_path: str, restart_cache: bool = False) -> bool:
    """
    Resets an app bundle icon to default via the Swift helper.
    Explicitly removes Icon\r using rm -f "<app_path>/Icon"$'\r', deletes com.apple.FinderInfo & com.apple.ResourceFork xattrs,
    touches the bundle, and restarts/invalidates icon cache.
    """
    ensure_swift_helper()
    if not ensure_app_writable(app_path):
        return False

    # Deep cache purge
    invalidate_app_icon_cache(app_path)

    # Explicitly remove Icon\r candidates using standard remove and shell rm -f "<app_path>/Icon"$'\r'
    icon_candidates = [
        os.path.join(app_path, "Icon\r"),
        os.path.join(app_path, "Icon\x0d"),
    ]
    for ic in icon_candidates:
        if os.path.exists(ic):
            try:
                os.remove(ic)
            except Exception:
                pass
            run_command(["rm", "-f", ic])

    escaped_app = app_path.replace("'", "'\\''")
    run_command(["/bin/bash", "-c", f"rm -f '{escaped_app}/Icon'$'\\r' '{escaped_app}/Icon'$'\\x0d' 2>/dev/null || true"])

    for xattr_name in ["com.apple.FinderInfo", "com.apple.ResourceFork"]:
        try:
            if hasattr(os, "removexattr"):
                os.removexattr(app_path, xattr_name)
        except Exception:
            pass
        try:
            run_command(["xattr", "-d", xattr_name, app_path])
        except Exception:
            pass

    bundle_id = _get_bundle_id(app_path)
    backup_icns = os.path.expanduser(f"~/.mac_icon_backups/{bundle_id}/original_icon.icns")
    
    helper_bin = get_precompiled_helper_path()
    success = False

    if os.path.exists(backup_icns) and os.path.getsize(backup_icns) > 0:
        if helper_bin:
            try:
                res = run_command([helper_bin, "set", app_path, backup_icns], timeout=15)
                if res.success and ("SUCCESS" in res.stdout or res.stdout.strip().startswith("SUCCESS")):
                    success = True
            except Exception:
                pass
        if not success:
            try:
                res = run_command(
                    ["swift", SWIFT_HELPER_PATH, "set_icon", app_path, backup_icns],
                    timeout=15,
                )
                if res.success and ("SUCCESS" in res.stdout or res.stdout.strip().startswith("SUCCESS")):
                    success = True
            except Exception:
                pass

    if not success:
        if helper_bin:
            try:
                res = run_command([helper_bin, "restore", app_path], timeout=15)
                if res.success and ("SUCCESS" in res.stdout or res.stdout.strip().startswith("SUCCESS")):
                    success = True
            except Exception:
                pass
        if not success:
            try:
                res = run_command(
                    ["swift", SWIFT_HELPER_PATH, "restore_icon", app_path],
                    timeout=15,
                )
                if res.success and ("SUCCESS" in res.stdout or res.stdout.strip().startswith("SUCCESS")):
                    success = True
            except Exception:
                pass

    try:
        os.utime(app_path, None)
    except Exception:
        pass
    run_command(["touch", app_path])
    invalidate_app_icon_cache(app_path)

    if restart_cache and success:
        try:
            from core.mac_utils import refresh_mac_cache
            refresh_mac_cache()
        except Exception:
            pass

    return success
