"""
Configuration loader and secure SSL context for macOS Launchpad Icon Injector & Studio.
"""

import os
import sys
import ssl

try:
    from dotenv import load_dotenv
    load_dotenv()
except ImportError:
    pass

BASE_DIR = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
CACHE_DIR = "/tmp/mac_icon_cache"
ICON_CACHE_DIR = os.path.expanduser("~/.mac_icon_cache")
SWIFT_HELPER_PATH = "/tmp/launchpad_icon_helper.swift"
PORT = 8999

MACOSICONS_API_KEY = os.getenv("MACOSICONS_API_KEY", "")


def get_resource_path(relative_path: str = "") -> str:
    """
    Resolves resource paths under frozen PyInstaller mode (_MEIPASS) or BASE_DIR in dev mode.
    Enforces containment validation to prevent path traversal attacks.
    """
    if getattr(sys, "frozen", False) and hasattr(sys, "_MEIPASS"):
        base_path = getattr(sys, "_MEIPASS")
    else:
        base_path = BASE_DIR

    norm_base = os.path.abspath(base_path)

    if relative_path:
        target_path = os.path.abspath(os.path.join(norm_base, relative_path))
    else:
        target_path = norm_base

    # Containment validation: verify resolved path starts with base directory
    try:
        common = os.path.commonpath([norm_base, target_path])
        if common != norm_base:
            raise ValueError(f"Path traversal detected: '{relative_path}' resolves outside base directory '{norm_base}'")
    except ValueError:
        raise ValueError(f"Path traversal detected: '{relative_path}' is invalid relative to base directory")

    return target_path


def get_web_directory() -> str:
    """
    Dynamically resolves the frontend web directory.
    1. Frozen PyInstaller mode: returns _MEIPASS/web.
    2. Electron-Vite compiled mode: returns out/renderer if out/renderer/index.html exists.
    3. Legacy compiled mode: returns web/dist if web/dist/index.html exists.
    4. Fallback mode: returns src/renderer or web/.
    """
    if getattr(sys, "frozen", False) and hasattr(sys, "_MEIPASS"):
        return get_resource_path("web")

    out_renderer_index = os.path.join(BASE_DIR, "out", "renderer", "index.html")
    if os.path.exists(out_renderer_index) and os.path.getsize(out_renderer_index) > 0:
        return get_resource_path("out/renderer")

    dist_index = os.path.join(BASE_DIR, "web", "dist", "index.html")
    if os.path.exists(dist_index) and os.path.getsize(dist_index) > 0:
        return get_resource_path("web/dist")

    src_renderer_index = os.path.join(BASE_DIR, "src", "renderer", "index.html")
    if os.path.exists(src_renderer_index) and os.path.getsize(src_renderer_index) > 0:
        return get_resource_path("src/renderer")

    return get_resource_path("web")


def get_secure_ssl_context() -> ssl.SSLContext:
    """
    Creates and returns a secure SSL context enforcing certificate verification
    and hostname checking. Attempts to load certifi CA bundle if available.
    """
    ctx = ssl.create_default_context()
    try:
        import certifi
        ctx.load_verify_locations(cafile=certifi.where())
    except Exception:
        pass
    ctx.check_hostname = True
    ctx.verify_mode = ssl.CERT_REQUIRED
    return ctx




