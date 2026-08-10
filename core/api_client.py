"""
macOSIcons REST API client & asset loader for macOS Launchpad Icon Injector & Studio.
"""

import json
import hashlib
import urllib.request
import urllib.parse
from typing import List, Dict, Any, Tuple, Optional

from core.config import MACOSICONS_API_KEY, get_secure_ssl_context
from core.bridge import set_app_icon
from core.mac_utils import refresh_mac_cache

API_SEARCH_URL = "https://macosicons.com/api/search"


def clean_app_query_name(app_name: str) -> str:
    """
    Normalizes application name by stripping release years (2026, 2025, 2024)
    and version tags (Pro, Lite).
    """
    clean_name = app_name
    for token in ["2026", "2025", "2024", "Pro", "Lite"]:
        clean_name = clean_name.replace(token, "")
    return " ".join(clean_name.split())


def search_macosicons(query_str: str) -> List[Dict[str, Any]]:
    """
    Queries macOSIcons API via urllib.request using secure SSL context and HTTP headers.
    Validates response status == 200 and returns list of hit dictionaries.
    """
    payload = json.dumps({"query": query_str}).encode("utf-8")
    headers = {
        "Content-Type": "application/json",
        "User-Agent": "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7)",
    }
    if MACOSICONS_API_KEY:
        headers["X-API-Key"] = MACOSICONS_API_KEY
        headers["Authorization"] = f"Bearer {MACOSICONS_API_KEY}"

    req = urllib.request.Request(
        API_SEARCH_URL,
        data=payload,
        headers=headers,
    )

    try:
        ctx = get_secure_ssl_context()
        with urllib.request.urlopen(req, context=ctx, timeout=8) as resp:
            if resp.status == 200:
                data = json.loads(resp.read().decode("utf-8"))
                if isinstance(data, dict):
                    return data.get("hits", [])
                elif isinstance(data, list):
                    return data
            return []
    except Exception as e:
        print(f"⚠️ Error querying macOSIcons API for '{query_str}': {e}")
        return []


def fetch_best_icon_url(app_name: str) -> Tuple[Optional[str], Optional[str]]:
    """
    Searches macOSIcons API for the best matching icon URL and title.
    Priority selection: icnsUrl -> iOSUrl -> lowResPngUrl.
    Includes single-word query fallback if no initial hits.
    """
    clean_name = clean_app_query_name(app_name)
    if not clean_name:
        clean_name = app_name.strip()

    hits = search_macosicons(clean_name)

    # Fallback to first word query if no hits found and name contains spaces
    if not hits and " " in clean_name:
        first_word = clean_name.split()[0]
        hits = search_macosicons(first_word)

    if hits:
        for selected in hits:
            url = (
                selected.get("icnsUrl")
                or selected.get("iOSUrl")
                or selected.get("lowResPngUrl")
            )
            if url:
                matched_title = selected.get("appName") or selected.get("title") or clean_name
                return url, matched_title

    return None, None


def download_and_inject_from_api(
    app_path: str, app_name: str, refresh: bool = True, do_refresh: Optional[bool] = None
) -> bool:
    """
    Downloads binary icon asset securely using get_secure_ssl_context(),
    saves to /tmp/dl_icon_<hash><ext>, calls set_app_icon(),
    and optionally calls refresh_mac_cache().
    """
    if do_refresh is not None:
        refresh = do_refresh
    icon_url, matched_title = fetch_best_icon_url(app_name)
    if not icon_url:
        print(f"❌ No icon found for '{app_name}'.")
        return False

    ext = ".icns" if ".icns" in icon_url.lower() else ".png"
    path_hash = hashlib.md5(app_path.encode("utf-8")).hexdigest()[:8]
    temp_download_path = f"/tmp/dl_icon_{path_hash}{ext}"

    req = urllib.request.Request(
        icon_url,
        headers={"User-Agent": "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7)"},
    )

    try:
        ctx = get_secure_ssl_context()
        with urllib.request.urlopen(req, context=ctx, timeout=12) as resp:
            if resp.status == 200:
                data = resp.read()
                with open(temp_download_path, "wb") as f:
                    f.write(data)
            else:
                print(f"❌ Failed to download icon asset, HTTP status: {resp.status}")
                return False

        ok = set_app_icon(app_path, temp_download_path)
        if ok:
            display_title = matched_title or app_name
            print(f"  ✅ Icon '{display_title}' injected into {app_name}")
            if refresh:
                refresh_mac_cache()
            return True
        else:
            print(f"  ❌ Failed to inject icon for {app_name}.")
            return False
    except Exception as e:
        print(f"  ❌ Error downloading/injecting icon: {e}")
        return False
