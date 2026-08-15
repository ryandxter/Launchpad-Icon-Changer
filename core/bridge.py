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

from .config import CACHE_DIR, SWIFT_HELPER_PATH, get_resource_path


def get_precompiled_helper_path() -> Optional[str]:
    """
    Checks for precompiled Swift Mach-O helper binary in dist/bin/launchpad_helper
    or packaged resource paths.
    """
    candidates = [
        get_resource_path("dist/bin/launchpad_helper"),
        get_resource_path("bin/launchpad_helper"),
        os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), "dist", "bin", "launchpad_helper"),
    ]
    for p in candidates:
        if os.path.isfile(p) and os.access(p, os.X_OK):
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


SWIFT_HELPER_CODE = """import AppKit

let args = CommandLine.arguments
if args.count >= 2 {
    let mode = args[1]
    
    if mode == "get_icon" && args.count >= 4 {
        let appPath = args[2]
        let outputPath = args[3]
        let img = NSWorkspace.shared.icon(forFile: appPath)
        img.size = NSSize(width: 256, height: 256)
        if let tiff = img.tiffRepresentation,
           let bitmap = NSBitmapImageRep(data: tiff),
           let png = bitmap.representation(using: .png, properties: [:]) {
            try? png.write(to: URL(fileURLWithPath: outputPath))
            print("SUCCESS")
        } else {
            print("FAILED_CONVERT")
        }
    } else if mode == "set_icon" && args.count >= 4 {
        let appPath = args[2]
        let iconPath = args[3]
        if let img = NSImage(contentsOfFile: iconPath) {
            let success = NSWorkspace.shared.setIcon(img, forFile: appPath, options: [])
            print(success ? "SUCCESS" : "FAILED")
        } else {
            print("FAILED_LOAD_IMAGE")
        }
    } else if mode == "restore_icon" && args.count >= 3 {
        let appPath = args[2]
        let success = NSWorkspace.shared.setIcon(nil, forFile: appPath, options: [])
        print(success ? "SUCCESS" : "FAILED")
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


def ensure_app_writable(app_path: str) -> bool:
    """
    Verifies app path is writable. Returns False immediately for system protected paths.
    """
    from core.mac_utils import is_system_protected_path
    if is_system_protected_path(app_path):
        return False
    if not os.access(app_path, os.W_OK):
        try:
            run_command(["chmod", "-R", "u+w", app_path])
        except Exception:
            pass
    return os.access(app_path, os.W_OK)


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


def backup_app_icon(app_path: str, bundle_id: str = "") -> Tuple[bool, str]:
    """
    Creates ~/.mac_icon_backups/<bundle_id>/ directory, archives current icon asset
    (original_icon.icns) and backup_manifest.json. Returns (True, backup_dir_path).
    """
    if not app_path or not os.path.exists(app_path):
        return False, ""

    if not bundle_id:
        bundle_id = _get_bundle_id(app_path)

    backup_dir = os.path.expanduser(f"~/.mac_icon_backups/{bundle_id}")
    try:
        os.makedirs(backup_dir, exist_ok=True)
        dest_icns = os.path.join(backup_dir, "original_icon.icns")

        if not os.path.exists(dest_icns):
            src_icns = None
            resources_dir = os.path.join(app_path, "Contents", "Resources")
            if os.path.exists(resources_dir):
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
                                if os.path.exists(candidate):
                                    src_icns = candidate
                    except Exception:
                        pass
                if not src_icns:
                    try:
                        for fname in os.listdir(resources_dir):
                            if fname.endswith(".icns"):
                                src_icns = os.path.join(resources_dir, fname)
                                break
                    except Exception:
                        pass

            if src_icns and os.path.exists(src_icns):
                shutil.copy2(src_icns, dest_icns)
            else:
                with open(dest_icns, "wb") as f:
                    f.write(b"")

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
    Returns the path to the cached PNG file, or None if extraction failed.
    """
    ensure_swift_helper()
    path_hash = hashlib.md5(app_path.encode("utf-8")).hexdigest()
    cache_path = os.path.join(CACHE_DIR, f"{path_hash}.png")

    if os.path.exists(cache_path) and os.path.getsize(cache_path) > 0:
        return cache_path

    try:
        res = run_command(
            ["swift", SWIFT_HELPER_PATH, "get_icon", app_path, cache_path],
            timeout=10,
        )
        if res.success and os.path.exists(cache_path) and os.path.getsize(cache_path) > 0:
            return cache_path
    except Exception:
        pass
    return None


def set_app_icon(app_path: str, icon_path: str) -> bool:
    """
    Applies an icon file to a .app bundle via the Swift helper.
    Backs up current app icon before modifying.
    Invalidates local PNG cache for app_path.
    """
    backup_app_icon(app_path)
    ensure_swift_helper()
    if not ensure_app_writable(app_path):
        return False

    # Clear cached PNG if exists
    path_hash = hashlib.md5(app_path.encode("utf-8")).hexdigest()
    cache_path = os.path.join(CACHE_DIR, f"{path_hash}.png")
    if os.path.exists(cache_path):
        try:
            os.remove(cache_path)
        except Exception:
            pass

    helper_bin = get_precompiled_helper_path()
    if helper_bin:
        try:
            res = run_command([helper_bin, "set", app_path, icon_path], timeout=15)
            if res.success and "SUCCESS" in res.stdout:
                return True
        except Exception:
            pass

    try:
        res = run_command(
            ["swift", SWIFT_HELPER_PATH, "set_icon", app_path, icon_path],
            timeout=15,
        )
        return res.stdout.strip() == "SUCCESS"
    except Exception:
        return False


def restore_app_icon(app_path: str) -> bool:
    """
    Resets an app bundle icon to default via the Swift helper.
    Checks ~/.mac_icon_backups/<bundle_id>/original_icon.icns and restores archived asset if present, plus Cocoa reset.
    Invalidates local PNG cache for app_path.
    """
    ensure_swift_helper()
    if not ensure_app_writable(app_path):
        return False

    # Clear cached PNG if exists
    path_hash = hashlib.md5(app_path.encode("utf-8")).hexdigest()
    cache_path = os.path.join(CACHE_DIR, f"{path_hash}.png")
    if os.path.exists(cache_path):
        try:
            os.remove(cache_path)
        except Exception:
            pass

    bundle_id = _get_bundle_id(app_path)
    backup_icns = os.path.expanduser(f"~/.mac_icon_backups/{bundle_id}/original_icon.icns")
    
    helper_bin = get_precompiled_helper_path()

    if os.path.exists(backup_icns) and os.path.getsize(backup_icns) > 0:
        if helper_bin:
            try:
                res = run_command([helper_bin, "set", app_path, backup_icns], timeout=15)
                if res.success and "SUCCESS" in res.stdout:
                    return True
            except Exception:
                pass
        try:
            res = run_command(
                ["swift", SWIFT_HELPER_PATH, "set_icon", app_path, backup_icns],
                timeout=15,
            )
            return res.stdout.strip() == "SUCCESS"
        except Exception:
            return False

    if helper_bin:
        try:
            res = run_command([helper_bin, "restore", app_path], timeout=15)
            if res.success and "SUCCESS" in res.stdout:
                return True
        except Exception:
            pass

    try:
        res = run_command(
            ["swift", SWIFT_HELPER_PATH, "restore_icon", app_path],
            timeout=15,
        )
        return res.stdout.strip() == "SUCCESS"
    except Exception:
        return False
