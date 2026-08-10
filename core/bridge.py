"""
Swift Cocoa AppKit bridge and safe subprocess runner for macOS Launchpad Icon Injector & Studio.
"""

import os
import hashlib
import subprocess
from dataclasses import dataclass
from typing import List, Optional

from .config import CACHE_DIR, SWIFT_HELPER_PATH


@dataclass
class CommandResult:
    """Represents the result of a executed command."""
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
    Verifies app path is writable. If not, attempts to add write permission.
    """
    if not os.access(app_path, os.W_OK):
        try:
            run_command(["chmod", "-R", "u+w", app_path])
        except Exception:
            pass
    return os.access(app_path, os.W_OK)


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
    Invalidates local PNG cache for app_path.
    """
    ensure_swift_helper()
    ensure_app_writable(app_path)

    # Clear cached PNG if exists
    path_hash = hashlib.md5(app_path.encode("utf-8")).hexdigest()
    cache_path = os.path.join(CACHE_DIR, f"{path_hash}.png")
    if os.path.exists(cache_path):
        try:
            os.remove(cache_path)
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
    Invalidates local PNG cache for app_path.
    """
    ensure_swift_helper()
    ensure_app_writable(app_path)

    # Clear cached PNG if exists
    path_hash = hashlib.md5(app_path.encode("utf-8")).hexdigest()
    cache_path = os.path.join(CACHE_DIR, f"{path_hash}.png")
    if os.path.exists(cache_path):
        try:
            os.remove(cache_path)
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
