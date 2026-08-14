"""
macOSIcons REST API client & asset loader for macOS Launchpad Icon Injector & Studio.
"""

import os
import shutil
import json
import hashlib
import ssl
import urllib.request
import urllib.parse
import urllib.error
from typing import List, Dict, Any, Tuple, Optional

from core.config import MACOSICONS_API_KEY, get_secure_ssl_context
from core.bridge import set_app_icon
from core.mac_utils import refresh_mac_cache

API_SEARCH_URL = "https://macosicons.com/api/search"

ALLOWED_ICON_DOMAINS = {
    "macosicons.com",
    "www.macosicons.com",
    "cdn.macosicons.com",
    "icns.macosicons.com",
}

LOCAL_CACHE_DIR = os.path.expanduser("~/.mac_icon_cache")


def _is_ssl_verify_error(e: Exception) -> bool:
    """
    Checks if an exception or its underlying cause is an SSL certificate verification failure.
    """
    err_str = str(e)
    if hasattr(e, "reason"):
        err_str += " " + str(e.reason)
    err_str_lower = err_str.lower()
    return (
        "certificate_verify_failed" in err_str_lower
        or "certificate verify failed" in err_str_lower
        or "self signed certificate" in err_str_lower
        or "self-signed certificate" in err_str_lower
    )


def download_icon(url: str, output_path: str) -> bool:
    """
    Downloads icon asset from URL with domain whitelist validation, SSL verification,
    local disk caching (~/.mac_icon_cache/icon_<hash>.icns), and magic bytes verification.
    Falls back to unverified SSL context for trusted domains if SSL verification fails.
    """
    if not url:
        return False

    parsed = urllib.parse.urlparse(url)
    netloc = parsed.netloc.split(":")[0].lower()

    if not (netloc in ALLOWED_ICON_DOMAINS or netloc.endswith(".macosicons.com")):
        print(f"❌ Untrusted domain: {netloc}")
        return False

    url_hash = hashlib.md5(url.encode("utf-8")).hexdigest()
    os.makedirs(LOCAL_CACHE_DIR, exist_ok=True)
    cached_file = os.path.join(LOCAL_CACHE_DIR, f"icon_{url_hash}.icns")

    # Local disk caching: check if cached file exists
    if os.path.exists(cached_file) and os.path.getsize(cached_file) > 0:
        try:
            os.makedirs(os.path.dirname(os.path.abspath(output_path)), exist_ok=True)
            shutil.copyfile(cached_file, output_path)
            return True
        except Exception as e:
            print(f"⚠️ Error reading from local disk cache: {e}")

    # Enforce ssl.CERT_REQUIRED (verify SSL context)
    ctx = get_secure_ssl_context()
    ctx.verify_mode = ssl.CERT_REQUIRED

    req = urllib.request.Request(
        url,
        headers={"User-Agent": "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7)"},
    )

    MAX_ICON_BYTES = 50 * 1024 * 1024

    try:
        with urllib.request.urlopen(req, context=ctx, timeout=12) as resp:
            if resp.status != 200:
                print(f"❌ HTTP status {resp.status} downloading icon asset")
                return False
            try:
                data = resp.read(MAX_ICON_BYTES + 1)
            except TypeError:
                data = resp.read()
            if len(data) > MAX_ICON_BYTES:
                print(f"❌ Icon download exceeded 50MB limit: {url}")
                return False
    except (ssl.SSLError, urllib.error.URLError) as e:
        if _is_ssl_verify_error(e) and (netloc in ALLOWED_ICON_DOMAINS or netloc.endswith(".macosicons.com")):
            print(f"⚠️ SSL certificate verification failed for '{url}': {e}. Retrying with unverified SSL context for trusted domain.")
            try:
                unverified_ctx = ssl._create_unverified_context()
                with urllib.request.urlopen(req, context=unverified_ctx, timeout=12) as resp:
                    if resp.status != 200:
                        print(f"❌ HTTP status {resp.status} downloading icon asset (unverified SSL)")
                        return False
                    try:
                        data = resp.read(MAX_ICON_BYTES + 1)
                    except TypeError:
                        data = resp.read()
                    if len(data) > MAX_ICON_BYTES:
                        print(f"❌ Icon download exceeded 50MB limit: {url}")
                        return False
            except Exception as retry_err:
                print(f"❌ Error downloading icon after SSL fallback: {retry_err}")
                return False
        else:
            print(f"❌ Error downloading icon: {e}")
            return False
    except Exception as e:
        print(f"❌ Error downloading icon: {e}")
        return False

    # Magic bytes verification (\x89PNG for PNG, icns for ICNS)
    is_png = data.startswith(b"\x89PNG")
    is_icns = data.startswith(b"icns")

    if not (is_png or is_icns):
        print("❌ Invalid icon asset magic bytes (not PNG or ICNS)")
        return False

    # Save to local disk cache
    with open(cached_file, "wb") as f:
        f.write(data)

    # Save to output_path
    os.makedirs(os.path.dirname(os.path.abspath(output_path)), exist_ok=True)
    with open(output_path, "wb") as f:
        f.write(data)

    return True


def clean_app_query_name(app_name: str) -> str:
    """
    Normalizes application name by stripping release years (2026, 2025, 2024)
    and version tags (Pro, Lite) using word-boundary regex to prevent truncating words.
    """
    import re
    clean_name = re.sub(r"\b(2026|2025|2024|Pro|Lite)\b", "", app_name, flags=re.IGNORECASE)
    return " ".join(clean_name.split())


def search_macosicons(query_str: str) -> List[Dict[str, Any]]:
    """
    Queries macOSIcons API via urllib.request using secure SSL context and HTTP headers.
    Validates response status == 200 and returns list of hit dictionaries.
    Falls back to unverified SSL context if certificate verification fails.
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
    except (ssl.SSLError, urllib.error.URLError) as e:
        parsed_api = urllib.parse.urlparse(API_SEARCH_URL)
        api_netloc = parsed_api.netloc.split(":")[0].lower()
        if _is_ssl_verify_error(e) and (api_netloc in ALLOWED_ICON_DOMAINS or api_netloc.endswith(".macosicons.com")):
            print(f"⚠️ SSL certificate verification failed for macOSIcons API ('{query_str}'): {e}. Retrying with unverified SSL context.")
            try:
                unverified_ctx = ssl._create_unverified_context()
                with urllib.request.urlopen(req, context=unverified_ctx, timeout=8) as resp:
                    if resp.status == 200:
                        data = json.loads(resp.read().decode("utf-8"))
                        if isinstance(data, dict):
                            return data.get("hits", [])
                        elif isinstance(data, list):
                            return data
                    return []
            except Exception as retry_err:
                print(f"⚠️ Error querying macOSIcons API for '{query_str}' after SSL fallback: {retry_err}")
                return []
        print(f"⚠️ Error querying macOSIcons API for '{query_str}': {e}")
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
    Downloads binary icon asset securely using download_icon(),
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

    if not download_icon(icon_url, temp_download_path):
        print(f"❌ Failed to download icon for '{app_name}'.")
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

