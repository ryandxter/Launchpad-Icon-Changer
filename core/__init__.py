"""
Core package for macOS Launchpad Icon Injector & Studio.
"""

__version__ = "1.0.0"

from .config import (
    BASE_DIR,
    CACHE_DIR,
    SWIFT_HELPER_PATH,
    PORT,
    MACOSICONS_API_KEY,
    get_secure_ssl_context,
)
from .bridge import (
    CommandResult,
    run_command,
    SWIFT_HELPER_CODE,
    ensure_swift_helper,
    ensure_app_writable,
    get_app_icon_png_path,
    set_app_icon,
    restore_app_icon,
)

from .mac_utils import (
    is_system_protected_path,
    elevate_app_permissions,
    get_running_process_paths,
    scan_all_apps,
    refresh_mac_cache,
    get_launchpad_db_path,
    clean_launchpad_ghost_icons,
    clean_orphaned_launchpad_records,
)

from .api_client import (
    API_SEARCH_URL,
    clean_app_query_name,
    search_macosicons,
    fetch_best_icon_url,
    download_and_inject_from_api,
)

__all__ = [
    "__version__",
    "BASE_DIR",
    "CACHE_DIR",
    "SWIFT_HELPER_PATH",
    "PORT",
    "MACOSICONS_API_KEY",
    "get_secure_ssl_context",
    "CommandResult",
    "run_command",
    "SWIFT_HELPER_CODE",
    "ensure_swift_helper",
    "ensure_app_writable",
    "get_app_icon_png_path",
    "set_app_icon",
    "restore_app_icon",
    "is_system_protected_path",
    "elevate_app_permissions",
    "get_running_process_paths",
    "scan_all_apps",
    "refresh_mac_cache",
    "get_launchpad_db_path",
    "clean_launchpad_ghost_icons",
    "clean_orphaned_launchpad_records",
    "API_SEARCH_URL",
    "clean_app_query_name",
    "search_macosicons",
    "fetch_best_icon_url",
    "download_and_inject_from_api",
]
