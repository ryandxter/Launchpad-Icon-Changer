"""
App scanner, Launchpad SQLite maintenance, and cache management for macOS Launchpad Icon Injector & Studio.
"""

import os
import plistlib
import sqlite3
import time
import ctypes
import ctypes.util
from typing import List, Dict, Any, Tuple, Optional
from core.bridge import run_command

SYSTEM_PROTECTED_PREFIXES = (
    "/System/Applications",
    "/System/Library",
    "/System/Volumes/Data/System",
)


def _get_darwin_xattr(path: str, name: str) -> Optional[bytes]:
    """
    Reads extended attribute bytes on macOS using Darwin libc getxattr(path, name, value, size, position, options).
    Returns bytes if present and non-empty, or None if missing / error / not macOS.
    """
    if not path or not os.path.exists(path):
        return None
    try:
        libc_path = ctypes.util.find_library("c") or "/usr/lib/libSystem.B.dylib"
        libc = ctypes.CDLL(libc_path)
        getxattr = libc.getxattr
        getxattr.argtypes = [
            ctypes.c_char_p,
            ctypes.c_char_p,
            ctypes.c_void_p,
            ctypes.c_size_t,
            ctypes.c_uint32,
            ctypes.c_int,
        ]
        getxattr.restype = ctypes.c_ssize_t

        path_b = path.encode("utf-8")
        name_b = name.encode("utf-8")

        # Query size first (value=None, size=0, position=0, options=0)
        size = getxattr(path_b, name_b, None, 0, 0, 0)
        if size <= 0:
            return None

        buf = ctypes.create_string_buffer(size)
        res = getxattr(path_b, name_b, buf, size, 0, 0)
        if res > 0:
            return buf.raw[:res]
        return None
    except Exception:
        if hasattr(os, "getxattr"):
            try:
                val = os.getxattr(path, name)
                return val if val else None
            except Exception:
                pass
        return None


def _get_darwin_xattr_size(path: str, name: str) -> int:
    """
    Returns size in bytes of extended attribute on macOS using Darwin libc getxattr.
    Returns 0 if missing or error.
    """
    if not path or not os.path.exists(path):
        return 0
    try:
        libc_path = ctypes.util.find_library("c") or "/usr/lib/libSystem.B.dylib"
        libc = ctypes.CDLL(libc_path)
        getxattr = libc.getxattr
        getxattr.argtypes = [
            ctypes.c_char_p,
            ctypes.c_char_p,
            ctypes.c_void_p,
            ctypes.c_size_t,
            ctypes.c_uint32,
            ctypes.c_int,
        ]
        getxattr.restype = ctypes.c_ssize_t

        path_b = path.encode("utf-8")
        name_b = name.encode("utf-8")

        size = getxattr(path_b, name_b, None, 0, 0, 0)
        return max(0, int(size))
    except Exception:
        if hasattr(os, "getxattr"):
            try:
                val = os.getxattr(path, name)
                return len(val) if val else 0
            except Exception:
                pass
        return 0


def _has_finder_custom_icon_flag(app_path: str) -> bool:
    """
    Checks if com.apple.FinderInfo on app_path has the kHasCustomIcon bit (0x0400) set.
    FinderInfo is a 32-byte struct with finderFlags at offset 8-9 (uint16 big-endian).
    """
    info = _get_darwin_xattr(app_path, "com.apple.FinderInfo")
    if info and len(info) >= 10:
        flags = int.from_bytes(info[8:10], byteorder="big")
        return bool(flags & 0x0400)
    return False


def is_system_protected_path(app_path: str) -> bool:
    """
    Returns True if app_path starts with /System/Applications, /System/Library,
    or /System/Volumes/Data/System.
    """
    if not app_path:
        return False
    norm_path = os.path.abspath(app_path)
    return norm_path.startswith(SYSTEM_PROTECTED_PREFIXES)


def heal_corrupted_custom_icon(app_path: str) -> bool:
    """
    Detects if app_path has a 0-byte data fork Icon\r file that also lacks a valid com.apple.ResourceFork,
    or a corrupt custom icon state.
    Uses ctypes Darwin libc.getxattr to accurately inspect com.apple.ResourceFork on Icon\r.
    Valid custom icons (which have 0-byte data fork but 500KB+ resource fork) are recognized
    as valid custom icons and NOT deleted as corrupt!
    If corrupt, removes Icon\r, deletes com.apple.FinderInfo and com.apple.ResourceFork xattrs,
    and touches the app bundle so macOS / Finder / Launchpad restores genuine icon.
    Returns True if healing was performed, False if not needed or failed.
    """
    if not app_path or not os.path.exists(app_path):
        return False

    healed = False
    icon_candidates = [
        os.path.join(app_path, "Icon\r"),
        os.path.join(app_path, "Icon\x0d"),
    ]

    found_icon_paths = []
    for ic in icon_candidates:
        if os.path.exists(ic) and ic not in found_icon_paths:
            found_icon_paths.append(ic)

    try:
        if os.path.isdir(app_path):
            for entry in os.listdir(app_path):
                if entry.startswith("Icon\r") or entry.startswith("Icon\x0d"):
                    full_p = os.path.join(app_path, entry)
                    if full_p not in found_icon_paths and os.path.exists(full_p):
                        found_icon_paths.append(full_p)
    except Exception:
        pass

    has_corrupt_icon = False
    has_valid_custom_icon = False

    for ic in found_icon_paths:
        data_size = 0
        try:
            data_size = os.path.getsize(ic)
        except Exception:
            pass
        rf_size = _get_darwin_xattr_size(ic, "com.apple.ResourceFork")
        app_rf_size = _get_darwin_xattr_size(app_path, "com.apple.ResourceFork")

        if data_size > 0 or rf_size > 0 or app_rf_size > 0:
            has_valid_custom_icon = True
        else:
            has_corrupt_icon = True

    if has_valid_custom_icon:
        return False

    has_dangling_finder_info = False
    if _has_finder_custom_icon_flag(app_path) and not found_icon_paths:
        has_dangling_finder_info = True

    if has_corrupt_icon or has_dangling_finder_info:
        for p in found_icon_paths:
            try:
                if os.path.exists(p):
                    os.remove(p)
                    healed = True
            except Exception:
                run_command(["rm", "-f", p])
                healed = True

        escaped_app = app_path.replace("'", "'\\''")
        run_command(["/bin/bash", "-c", f"rm -f '{escaped_app}/Icon'$'\\r' '{escaped_app}/Icon'$'\\x0d' 2>/dev/null || true"])

        for xattr_name in ["com.apple.FinderInfo", "com.apple.ResourceFork"]:
            try:
                if hasattr(os, "removexattr"):
                    os.removexattr(app_path, xattr_name)
                    healed = True
            except Exception:
                pass
            try:
                run_command(["xattr", "-d", xattr_name, app_path])
                healed = True
            except Exception:
                pass

        try:
            os.utime(app_path, None)
        except Exception:
            pass
        run_command(["touch", app_path])
        return True

    return False


def elevate_app_permissions(app_path: str) -> bool:
    """
    Elevates application bundle permissions via native macOS osascript administrator prompt.
    Checks is_system_protected_path(app_path) and returns False immediately for SIP-protected paths.
    Executes chmod -h -R a+rwX '{escaped_path}' 2>/dev/null; chown -h -R {user_id}:{group_id} '{escaped_path}' 2>/dev/null; chmod -h -R u+w '{escaped_path}' 2>/dev/null || true.
    Uses -h flag to prevent following symbolic links outside bundle boundaries (e.g. BlueStacks Air MIM).
    Returns True if the application bundle becomes writable (os.access W_OK), False otherwise.
    """
    if not app_path or not os.path.exists(app_path):
        return False

    if is_system_protected_path(app_path):
        return False

    try:
        user_id = os.getuid()
        group_id = os.getgid()
    except Exception:
        user_id = 501
        group_id = 20

    app_name = os.path.basename(app_path)
    if app_name.endswith(".app"):
        app_name = app_name[:-4]

    escaped_shell_path = app_path.replace("'", "'\\''")
    shell_cmd = (
        f"chmod -h -R a+rwX '{escaped_shell_path}' 2>/dev/null; "
        f"chown -h -R {user_id}:{group_id} '{escaped_shell_path}' 2>/dev/null; "
        f"chmod -h -R u+w '{escaped_shell_path}' 2>/dev/null || true"
    )

    escaped_shell_cmd = shell_cmd.replace('\\', '\\\\').replace('"', '\\"')
    prompt_text = f"Launchpad Icon Studio requires administrator privileges to unlock {app_name} for icon customization."
    escaped_prompt = prompt_text.replace('\\', '\\\\').replace('"', '\\"')

    applescript = f'do shell script "{escaped_shell_cmd}" with administrator privileges with prompt "{escaped_prompt}"'

    res = run_command(["osascript", "-e", applescript], timeout=60)
    return bool(res.success and os.access(app_path, os.W_OK)) or os.access(app_path, os.W_OK)


def elevate_batch_app_permissions(app_paths: List[str]) -> bool:
    """
    Elevates permissions for multiple application bundles in a SINGLE osascript administrator prompt.
    Filters out nonexistent, SIP-protected, and already writable paths.
    Executes combined chmod/chown commands with -h flag so symlinks are not followed outside bundles.
    Prompts user for Touch ID / Password EXACTLY ONCE.
    Returns True if all target applications become writable, False otherwise.
    """
    if not app_paths:
        return True

    # Filter down to valid, non-SIP-protected, non-writable paths
    target_paths = []
    seen = set()
    for p in app_paths:
        if not p or not isinstance(p, str):
            continue
        norm = os.path.abspath(p.strip())
        if norm in seen:
            continue
        seen.add(norm)
        if not os.path.exists(norm) or is_system_protected_path(norm):
            continue
        if not os.access(norm, os.W_OK):
            target_paths.append(norm)

    if not target_paths:
        return True

    try:
        user_id = os.getuid()
        group_id = os.getgid()
    except Exception:
        user_id = 501
        group_id = 20

    commands = []
    app_names = []
    for path in target_paths:
        escaped_shell_path = path.replace("'", "'\\''")
        commands.append(
            f"chmod -h -R a+rwX '{escaped_shell_path}' 2>/dev/null; "
            f"chown -h -R {user_id}:{group_id} '{escaped_shell_path}' 2>/dev/null; "
            f"chmod -h -R u+w '{escaped_shell_path}' 2>/dev/null || true"
        )
        base = os.path.basename(path)
        if base.endswith(".app"):
            base = base[:-4]
        app_names.append(base)

    joined_commands = "; ".join(commands)
    escaped_shell_cmd = joined_commands.replace('\\', '\\\\').replace('"', '\\"')

    if len(app_names) <= 3:
        target_desc = ", ".join(app_names)
    else:
        target_desc = f"{len(app_names)} applications"

    prompt_text = f"Launchpad Icon Studio requires administrator privileges to unlock {target_desc} for icon customization."
    escaped_prompt = prompt_text.replace('\\', '\\\\').replace('"', '\\"')

    applescript = f'do shell script "{escaped_shell_cmd}" with administrator privileges with prompt "{escaped_prompt}"'

    res = run_command(["osascript", "-e", applescript], timeout=90)
    all_writable = all(os.access(p, os.W_OK) for p in target_paths)
    return bool(res.success and all_writable) or all_writable


def ensure_app_writable(app_path: str, allow_elevation: bool = True) -> bool:
    """
    Verifies read/write permissions on application bundle and existing custom icon files.
    Returns False immediately if is_system_protected_path(app_path) is True or path does not exist.
    Performs os.access(app_path, os.W_OK) and safe chmod u+w for user-owned paths.
    If still not writable and allow_elevation is True, invokes elevate_app_permissions(app_path).
    Returns os.access(app_path, os.W_OK).
    """
    if not app_path or not os.path.exists(app_path):
        return False
    if is_system_protected_path(app_path):
        return False

    icon_r = os.path.join(app_path, "Icon\r")
    is_icon_writable = True
    if os.path.exists(icon_r):
        is_icon_writable = os.access(icon_r, os.W_OK)

    if os.access(app_path, os.W_OK) and is_icon_writable:
        return True
    try:
        run_command(["chmod", "-h", "-R", "u+w", app_path])
    except Exception:
        pass

    if os.path.exists(icon_r):
        is_icon_writable = os.access(icon_r, os.W_OK)

    if os.access(app_path, os.W_OK) and is_icon_writable:
        return True
    if allow_elevation:
        return elevate_app_permissions(app_path)
    return os.access(app_path, os.W_OK) and is_icon_writable


def get_running_process_paths() -> List[str]:
    """
    Returns a list of binary paths for currently running processes.
    """
    res = run_command(["ps", "-eo", "comm"])
    if res.success:
        return [line.strip() for line in res.stdout.splitlines() if line.strip()]
    return []


def check_has_custom_icon(app_path: str, bundle_id: str = "") -> bool:
    """
    Determines if an application has a genuine custom icon applied.
    Returns False for standard macOS apps without custom icon files.
    Accurately inspects com.apple.ResourceFork on Icon\r (or app_path) and
    com.apple.FinderInfo bit 0x0400 (kHasCustomIcon) via ctypes Darwin libc.getxattr.
    Returns True if:
      (A) os.path.join(app_path, "Icon\\r") exists AND (os.path.getsize > 0 OR ResourceFork size > 0).
      (B) OR com.apple.FinderInfo has bit 0x0400 AND Icon\\r exists with valid ResourceFork or data fork.
    DOES NOT return True just because com.apple.FinderInfo exists without valid custom icon,
    or just because backup directory exists.
    """
    if not app_path or not os.path.exists(app_path):
        return False

    icon_candidates = [
        os.path.join(app_path, "Icon\r"),
        os.path.join(app_path, "Icon\x0d"),
    ]

    try:
        if os.path.isdir(app_path):
            for entry in os.listdir(app_path):
                if entry.startswith("Icon\r") or entry.startswith("Icon\x0d"):
                    full_p = os.path.join(app_path, entry)
                    if full_p not in icon_candidates:
                        icon_candidates.append(full_p)
    except Exception:
        pass

    has_valid_icon_file = False
    for ic in icon_candidates:
        try:
            if os.path.exists(ic):
                data_size = 0
                try:
                    data_size = os.path.getsize(ic)
                except Exception:
                    pass
                rf_size = _get_darwin_xattr_size(ic, "com.apple.ResourceFork")
                app_rf_size = _get_darwin_xattr_size(app_path, "com.apple.ResourceFork")
                if data_size > 0 or rf_size > 0 or app_rf_size > 0:
                    has_valid_icon_file = True
                    break
        except Exception:
            pass

    if has_valid_icon_file:
        return True

    if _has_finder_custom_icon_flag(app_path):
        for ic in icon_candidates:
            if os.path.exists(ic):
                rf_size = _get_darwin_xattr_size(ic, "com.apple.ResourceFork")
                data_size = 0
                try:
                    data_size = os.path.getsize(ic)
                except Exception:
                    pass
                if rf_size > 0 or data_size > 0:
                    return True

    return False


def find_apps_in_directory(root_dir: str, max_depth: int = 3) -> List[str]:
    """
    Recursively scans root_dir up to max_depth for .app bundles.
    When a .app bundle is encountered, it is recorded and its internal
    directory structure is NOT traversed.
    """
    if not root_dir or not os.path.exists(root_dir):
        return []

    discovered_apps: List[str] = []
    root_dir = os.path.abspath(root_dir)

    def _scan(current_dir: str, current_depth: int):
        if current_depth > max_depth:
            return
        try:
            entries = os.listdir(current_dir)
        except Exception:
            return

        for entry in entries:
            full_path = os.path.join(current_dir, entry)
            if entry.endswith(".app"):
                discovered_apps.append(full_path)
            else:
                try:
                    if os.path.isdir(full_path) and not os.path.islink(full_path):
                        _scan(full_path, current_depth + 1)
                except Exception:
                    pass

    _scan(root_dir, 1)
    return discovered_apps


def find_apps_via_mdfind() -> List[str]:
    """
    Uses macOS Spotlight mdfind to locate application bundles across the system
    (including non-standard locations such as Setapp, BlueStacks, Cloudflare WARP, etc.).
    """
    discovered: List[str] = []
    try:
        res = run_command(["mdfind", 'kMDItemContentType == "com.apple.application-bundle"'], timeout=5)
        if res.success and res.stdout:
            for line in res.stdout.splitlines():
                path = line.strip()
                if path and path.endswith(".app") and os.path.exists(path):
                    discovered.append(path)
    except Exception:
        pass
    return discovered


def scan_all_apps() -> List[Dict[str, Any]]:
    """
    Scans application directories recursively up to depth 3, queries Spotlight via mdfind,
    filters out system helpers/daemons/agents/services/XPC, checks Launchpad DB registrations,
    and returns a sorted list of discovered GUI app dictionaries.
    """
    # 0. Read Launchpad SQLite DB to collect registered bundle IDs and titles
    launchpad_bundle_ids = set()
    launchpad_titles = set()
    db_path = get_launchpad_db_path()
    if db_path and os.path.exists(db_path):
        for attempt in range(3):
            conn = None
            try:
                conn = _get_launchpad_db_connection(db_path)
                cursor = conn.cursor()
                cursor.execute("SELECT name FROM sqlite_master WHERE type='table'")
                tables = {row[0] for row in cursor.fetchall()}
                if "apps" in tables:
                    cols = _get_table_columns(cursor, "apps")
                    bundle_col = "bundleid" if "bundleid" in cols else ("bundle_id" if "bundle_id" in cols else None)
                    title_col = "title" if "title" in cols else None
                    select_cols = []
                    if bundle_col:
                        select_cols.append(bundle_col)
                    if title_col:
                        select_cols.append(title_col)
                    if select_cols:
                        cursor.execute(f"SELECT {', '.join(select_cols)} FROM apps")
                        for row in cursor.fetchall():
                            idx = 0
                            if bundle_col:
                                if row[idx]:
                                    launchpad_bundle_ids.add(str(row[idx]).strip().lower())
                                idx += 1
                            if title_col:
                                if row[idx]:
                                    launchpad_titles.add(str(row[idx]).strip().lower())
                conn.close()
                break
            except sqlite3.OperationalError as e:
                if conn:
                    try:
                        conn.close()
                    except Exception:
                        pass
                if ("locked" in str(e).lower() or "busy" in str(e).lower()) and attempt < 2:
                    time.sleep(0.1 * (2 ** attempt))
                else:
                    break
            except Exception:
                if conn:
                    try:
                        conn.close()
                    except Exception:
                        pass
                break

    search_dirs = [
        "/Applications",
        "/System/Applications",
        "/System/Applications/Utilities",
        os.path.expanduser("~/Applications"),
    ]
    running_paths = set(get_running_process_paths())
    apps = []
    seen_paths = set()

    candidate_paths: List[str] = []

    # 1. Recursive discovery in standard application directories
    for d in search_dirs:
        for app_p in find_apps_in_directory(d, max_depth=3):
            if app_p not in seen_paths:
                seen_paths.add(app_p)
                candidate_paths.append(app_p)

    # 2. Spotlight mdfind discovery for custom installed locations
    for app_p in find_apps_via_mdfind():
        if app_p not in seen_paths:
            seen_paths.add(app_p)
            candidate_paths.append(app_p)

    skip_keywords = [
        "helper",
        "daemon",
        "agent",
        "url handler",
        "xpcservice",
        "xpcservices",
        "backgroundservice",
        "crashpad",
        "shipit",
        "autoupdate",
    ]

    for app_path in candidate_paths:
        try:
            # Auto-heal 0-byte Icon\r and broken FinderInfo so genuine app icon is displayed
            heal_corrupted_custom_icon(app_path)

            app_name = os.path.basename(app_path)
            if app_name.endswith(".app"):
                app_name = app_name[:-4]

            bundle_id = ""
            category = "Application"
            display_name = app_name
            ls_ui_element = None
            ls_background_only = None
            package_type = ""

            plist_path = os.path.join(app_path, "Contents", "Info.plist")
            if os.path.exists(plist_path):
                try:
                    with open(plist_path, "rb") as fp:
                        pl = plistlib.load(fp)
                        bundle_id = str(pl.get("CFBundleIdentifier", "") or "")
                        cat_type = str(pl.get("LSApplicationCategoryType", "") or "")
                        if cat_type:
                            category = cat_type.split(".")[-1].replace("-", " ").title()
                        name_override = pl.get("CFBundleDisplayName") or pl.get("CFBundleName")
                        if name_override and isinstance(name_override, str):
                            display_name = name_override
                        ls_ui_element = pl.get("LSUIElement")
                        ls_background_only = pl.get("LSBackgroundOnly")
                        package_type = str(pl.get("CFBundlePackageType", "") or "")
                except Exception:
                    pass

            is_in_launchpad = False
            if bundle_id and bundle_id.lower() in launchpad_bundle_ids:
                is_in_launchpad = True
            if app_name and app_name.lower() in launchpad_titles:
                is_in_launchpad = True
            if display_name and display_name.lower() in launchpad_titles:
                is_in_launchpad = True

            # Exclude background / agent services (LSUIElement / LSBackgroundOnly) unless in Launchpad DB
            is_background = False
            if ls_ui_element in (True, 1, "1", "true", "True", b"1"):
                is_background = True
            if ls_background_only in (True, 1, "1", "true", "True", b"1"):
                is_background = True

            if is_background and not is_in_launchpad:
                continue

            # Filter out helper / daemon / agent / background / XPC apps unless in Launchpad DB
            is_helper_pattern = any(kw in app_name.lower() for kw in skip_keywords)
            is_nested_service = (
                "/xpcservices/" in app_path.lower()
                or "/helpers/" in app_path.lower()
                or "/launchdaemons" in app_path.lower()
                or "/launchagents" in app_path.lower()
                or app_path.endswith(".xpc")
            )

            if (is_helper_pattern or is_nested_service) and not is_in_launchpad:
                continue

            # Non-standard package types (e.g. XPC!, BNDL)
            if package_type and package_type.upper() not in ("APPL", "") and not is_in_launchpad:
                continue

            is_running = any(p.startswith(app_path) for p in running_paths)
            has_custom_icon = check_has_custom_icon(app_path, bundle_id)
            is_writable = bool(os.access(app_path, os.W_OK))
            is_root_owned = False
            try:
                st = os.stat(app_path)
                is_root_owned = (st.st_uid == 0)
            except Exception:
                pass

            apps.append({
                "name": app_name,
                "displayName": display_name,
                "path": app_path,
                "bundle_id": bundle_id or app_name,
                "bundleId": bundle_id or app_name,
                "has_custom_icon": has_custom_icon,
                "hasCustomIcon": has_custom_icon,
                "is_running": is_running,
                "isRunning": is_running,
                "is_writable": is_writable,
                "isWritable": is_writable,
                "is_root_owned": is_root_owned,
                "isRootOwned": is_root_owned,
                "category": category,
            })
        except Exception:
            pass

    apps.sort(key=lambda x: x["name"].lower())
    return apps


def refresh_mac_cache() -> bool:
    """
    Purges Dock & Launchpad icon caches across DARWIN_USER_CACHE (TMPDIR/../C) and user ~/Library/Caches,
    resets Launchpad, terminates iconservicesagent, and restarts Dock and Finder.
    """
    home = os.path.expanduser("~")
    cache_paths = [
        os.path.join(home, "Library/Caches/com.apple.iconservices.store"),
        os.path.join(home, "Library/Caches/com.apple.dock.iconcache"),
    ]

    # Resolve DARWIN_USER_CACHE ($TMPDIR/../C/ or getconf DARWIN_USER_CACHE)
    tmpdir = os.environ.get("TMPDIR", "/tmp")
    c_dir = os.path.abspath(os.path.join(tmpdir, "../C"))
    cache_paths.append(os.path.join(c_dir, "com.apple.iconservices"))
    cache_paths.append(os.path.join(c_dir, "com.apple.dock.iconcache"))

    # Also resolve DARWIN_USER_CACHE via getconf if available
    res = run_command(["getconf", "DARWIN_USER_CACHE"])
    if res.success and res.stdout.strip():
        darwin_cache = res.stdout.strip()
        cache_paths.append(os.path.join(darwin_cache, "com.apple.iconservices"))
        cache_paths.append(os.path.join(darwin_cache, "com.apple.dock.iconcache"))

    for cp in set(cache_paths):
        run_command(["rm", "-rf", cp])

    run_command(["defaults", "write", "com.apple.dock", "ResetLaunchPad", "-bool", "true"])
    run_command(["/bin/bash", "-c", "killall iconservicesagent 2>/dev/null || true"])
    run_command(["killall", "Dock", "Finder"])
    return True


def get_launchpad_db_path() -> str:
    """
    Resolves path to Launchpad SQLite database via getconf DARWIN_USER_DIR.
    """
    res = run_command(["getconf", "DARWIN_USER_DIR"])
    if res.success:
        user_dir = res.stdout.strip()
        db_path = os.path.join(user_dir, "com.apple.dock.launchpad/db/db")
        if os.path.exists(db_path):
            return db_path
    return ""


def _get_table_columns(cursor: sqlite3.Cursor, table_name: str) -> set:
    """
    Runs PRAGMA table_info(<table_name>) and returns column name set.
    """
    try:
        cursor.execute(f'PRAGMA table_info("{table_name}")')
        return {row[1] for row in cursor.fetchall()}
    except Exception:
        return set()


def _get_launchpad_db_connection(db_path: str) -> sqlite3.Connection:
    """
    Connects to SQLite database with timeout=10.0 and sets PRAGMA busy_timeout = 10000;.
    """
    conn = sqlite3.connect(db_path, timeout=10.0)
    conn.execute("PRAGMA busy_timeout = 10000;")
    return conn


def resolve_app_exists_on_disk(
    path: Optional[str],
    bundle_id: Optional[str],
    title: Optional[str],
    scanned_apps_cache: Optional[Dict[str, Any]] = None,
) -> bool:
    """
    Multi-tier fail-safe resolution engine to verify if an app record exists on disk.
    Returns True if the app bundle is confirmed to exist, False if confirmed missing.
    """
    # 1. Direct path check
    if path and isinstance(path, str) and path.strip():
        norm_path = os.path.abspath(path.strip())
        if os.path.exists(norm_path) and norm_path.endswith(".app"):
            return True

    # 2. In-memory scan cache check
    if scanned_apps_cache:
        known_bundle_ids = scanned_apps_cache.get("bundle_ids", set())
        known_names = scanned_apps_cache.get("names", set())
        if bundle_id and bundle_id.lower() in known_bundle_ids:
            return True
        if title and title.lower() in known_names:
            return True

    # 3. Standard candidate paths for title
    if title and isinstance(title, str) and title.strip():
        clean_title = title.strip()
        candidate_paths = [
            f"/Applications/{clean_title}.app",
            f"/System/Applications/{clean_title}.app",
            f"/System/Applications/Utilities/{clean_title}.app",
            os.path.expanduser(f"~/Applications/{clean_title}.app"),
            os.path.expanduser(f"~/Applications/Chrome Apps.localized/{clean_title}.app"),
        ]
        for cp in candidate_paths:
            if os.path.exists(cp):
                return True

    # 4. Spotlight resolution via bundle ID
    if bundle_id and isinstance(bundle_id, str) and bundle_id.strip():
        clean_bid = bundle_id.strip()
        try:
            res = run_command(["mdfind", f'kMDItemCFBundleIdentifier == "{clean_bid}"'], timeout=5)
            if res.success and res.stdout:
                for line in res.stdout.splitlines():
                    found_path = line.strip()
                    if found_path and os.path.exists(found_path):
                        return True
        except Exception:
            pass

    # 5. Spotlight resolution via title
    if title and isinstance(title, str) and title.strip():
        clean_title = title.strip()
        try:
            res = run_command(["mdfind", f'kMDItemFSName == "{clean_title}.app"'], timeout=5)
            if res.success and res.stdout:
                for line in res.stdout.splitlines():
                    found_path = line.strip()
                    if found_path and os.path.exists(found_path):
                        return True
        except Exception:
            pass

    # 6. Deep recursive search across standard application directories
    search_roots = [
        "/Applications",
        "/System/Applications",
        os.path.expanduser("~/Applications"),
    ]
    for root in search_roots:
        if os.path.exists(root):
            for app_p in find_apps_in_directory(root, max_depth=3):
                base = os.path.basename(app_p)
                if title and base.lower() == f"{title.lower()}.app":
                    return True
                if bundle_id:
                    info_plist = os.path.join(app_p, "Contents", "Info.plist")
                    if os.path.exists(info_plist):
                        try:
                            with open(info_plist, "rb") as fp:
                                pl = plistlib.load(fp)
                                bid = str(pl.get("CFBundleIdentifier", "") or "")
                                if bid and bid.lower() == bundle_id.lower():
                                    return True
                        except Exception:
                            pass

    return False


def clean_launchpad_ghost_icons(bundle_id: str = "com.shuffle.app") -> Tuple[bool, int]:
    """
    Removes ghost icon entries from Launchpad SQLite database using parameterized queries,
    inspecting table columns and wrapping operations in a transaction with concurrency retry resilience.
    Deletes from apps, items, view_items, and cleans empty folder groups.
    Includes 0-byte corrupted icon healing.
    """
    # Auto-heal 0-byte Icon\r on installed apps
    try:
        for d in ["/Applications", os.path.expanduser("~/Applications")]:
            for app_p in find_apps_in_directory(d, max_depth=2):
                heal_corrupted_custom_icon(app_p)
    except Exception:
        pass

    db_path = get_launchpad_db_path()
    if not db_path or not os.path.exists(db_path):
        return False, 0

    for attempt in range(4):
        conn = None
        try:
            conn = _get_launchpad_db_connection(db_path)
            cursor = conn.cursor()

            cursor.execute("SELECT name FROM sqlite_master WHERE type='table'")
            existing_tables = {row[0] for row in cursor.fetchall()}

            if "apps" not in existing_tables:
                conn.close()
                return False, 0

            apps_cols = _get_table_columns(cursor, "apps")
            bundle_col = "bundleid" if "bundleid" in apps_cols else ("bundle_id" if "bundle_id" in apps_cols else None)
            item_id_col = "item_id" if "item_id" in apps_cols else "rowid"

            if not bundle_col:
                conn.close()
                return False, 0

            cursor.execute("BEGIN IMMEDIATE")

            # Find item_ids for this bundle_id
            cursor.execute(f"SELECT {item_id_col} FROM apps WHERE {bundle_col} = ?", (bundle_id,))
            item_ids = [row[0] for row in cursor.fetchall() if row[0] is not None]

            # Delete from apps
            cursor.execute(f"DELETE FROM apps WHERE {bundle_col} = ?", (bundle_id,))
            deleted_count = cursor.rowcount

            # Delete from items if table exists and item_ids found
            if item_ids and "items" in existing_tables:
                items_cols = _get_table_columns(cursor, "items")
                id_col = "item_id" if "item_id" in items_cols else "rowid"
                placeholders = ",".join("?" for _ in item_ids)
                cursor.execute(f"DELETE FROM items WHERE {id_col} IN ({placeholders})", item_ids)

            # Delete from view_items if table exists and item_ids found
            if item_ids and "view_items" in existing_tables:
                view_cols = _get_table_columns(cursor, "view_items")
                id_col = "item_id" if "item_id" in view_cols else "rowid"
                placeholders = ",".join("?" for _ in item_ids)
                cursor.execute(f"DELETE FROM view_items WHERE {id_col} IN ({placeholders})", item_ids)

            # Clean empty folder groups
            if "items" in existing_tables:
                cursor.execute(
                    "DELETE FROM items WHERE type = 2 AND rowid NOT IN "
                    "(SELECT DISTINCT parent_id FROM items WHERE parent_id IS NOT NULL)"
                )

            conn.commit()
            conn.close()
            return True, deleted_count
        except sqlite3.OperationalError as e:
            if conn:
                try:
                    conn.rollback()
                    conn.close()
                except Exception:
                    pass
            if ("locked" in str(e).lower() or "busy" in str(e).lower()) and attempt < 3:
                time.sleep(0.1 * (2 ** attempt))
                continue
            print(f"Error cleaning Launchpad DB: {e}")
            return False, 0
        except Exception as e:
            print(f"Error cleaning Launchpad DB: {e}")
            if conn:
                try:
                    conn.rollback()
                    conn.close()
                except Exception:
                    pass
            return False, 0

    return False, 0


def clean_orphaned_launchpad_records() -> Tuple[bool, int]:
    """
    Queries apps table in Launchpad DB, evaluates disk existence using bundle ID resolution,
    mdfind, and recursive directory checks, and safely deletes confirmed orphaned entries.
    Features concurrency retry loops with exponential backoff on sqlite3.OperationalError.
    Fail-safe: If uncertain, records are preserved.
    """
    db_path = get_launchpad_db_path()
    if not db_path or not os.path.exists(db_path):
        return False, 0

    for attempt in range(4):
        conn = None
        try:
            conn = _get_launchpad_db_connection(db_path)
            cursor = conn.cursor()

            cursor.execute("SELECT name FROM sqlite_master WHERE type='table'")
            existing_tables = {row[0] for row in cursor.fetchall()}

            if "apps" not in existing_tables:
                conn.close()
                return False, 0

            apps_cols = _get_table_columns(cursor, "apps")
            item_id_col = "item_id" if "item_id" in apps_cols else "rowid"
            title_col = "title" if "title" in apps_cols else None
            bundle_col = "bundleid" if "bundleid" in apps_cols else ("bundle_id" if "bundle_id" in apps_cols else None)
            path_col = "path" if "path" in apps_cols else None

            # Build scan cache of currently installed apps
            try:
                scanned = scan_all_apps()
                scan_cache = {
                    "bundle_ids": {str(a.get("bundle_id", "")).lower() for a in scanned if a.get("bundle_id")},
                    "names": {str(a.get("name", "")).lower() for a in scanned if a.get("name")},
                }
            except Exception:
                scan_cache = {"bundle_ids": set(), "names": set()}

            # Select all app rows with available columns
            select_cols = [item_id_col]
            if title_col:
                select_cols.append(title_col)
            if bundle_col:
                select_cols.append(bundle_col)
            if path_col:
                select_cols.append(path_col)

            query = f"SELECT {', '.join(select_cols)} FROM apps"
            cursor.execute(query)
            rows = cursor.fetchall()

            orphaned_item_ids = []

            for row in rows:
                item_id = row[0]
                col_idx = 1
                title = None
                bundle_id = None
                path = None

                if title_col:
                    title = row[col_idx]
                    col_idx += 1
                if bundle_col:
                    bundle_id = row[col_idx]
                    col_idx += 1
                if path_col:
                    path = row[col_idx]
                    col_idx += 1

                # Blank ghost row without identifying data
                if not title and not bundle_id and not path:
                    orphaned_item_ids.append(item_id)
                    continue

                exists = resolve_app_exists_on_disk(
                    path=path,
                    bundle_id=bundle_id,
                    title=title,
                    scanned_apps_cache=scan_cache,
                )

                if not exists:
                    orphaned_item_ids.append(item_id)

            if not orphaned_item_ids:
                conn.close()
                return True, 0

            cursor.execute("BEGIN IMMEDIATE")
            placeholders = ",".join("?" for _ in orphaned_item_ids)

            cursor.execute(f"DELETE FROM apps WHERE {item_id_col} IN ({placeholders})", orphaned_item_ids)
            deleted_count = cursor.rowcount

            if "items" in existing_tables:
                items_cols = _get_table_columns(cursor, "items")
                id_col = "item_id" if "item_id" in items_cols else "rowid"
                cursor.execute(f"DELETE FROM items WHERE {id_col} IN ({placeholders})", orphaned_item_ids)

            if "view_items" in existing_tables:
                view_cols = _get_table_columns(cursor, "view_items")
                id_col = "item_id" if "item_id" in view_cols else "rowid"
                cursor.execute(f"DELETE FROM view_items WHERE {id_col} IN ({placeholders})", orphaned_item_ids)

            if "items" in existing_tables:
                cursor.execute(
                    "DELETE FROM items WHERE type = 2 AND rowid NOT IN "
                    "(SELECT DISTINCT parent_id FROM items WHERE parent_id IS NOT NULL)"
                )

            conn.commit()
            conn.close()
            return True, deleted_count
        except sqlite3.OperationalError as e:
            if conn:
                try:
                    conn.rollback()
                    conn.close()
                except Exception:
                    pass
            if ("locked" in str(e).lower() or "busy" in str(e).lower()) and attempt < 3:
                time.sleep(0.1 * (2 ** attempt))
                continue
            print(f"Error cleaning orphaned Launchpad records: {e}")
            return False, 0
        except Exception as e:
            print(f"Error cleaning orphaned Launchpad records: {e}")
            if conn:
                try:
                    conn.rollback()
                    conn.close()
                except Exception:
                    pass
            return False, 0

    return False, 0
