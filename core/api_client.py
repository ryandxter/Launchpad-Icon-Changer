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

from core.config import ICON_CACHE_DIR, MACOSICONS_API_KEY, get_secure_ssl_context
from core.bridge import set_app_icon
from core.mac_utils import refresh_mac_cache

API_SEARCH_URL = "https://macosicons.com/api/search"

ALLOWED_ICON_DOMAINS = {
    "macosicons.com",
    "www.macosicons.com",
    "cdn.macosicons.com",
    "icns.macosicons.com",
    "s3.macosicons.com",
    "s3-new.macosicons.com",
    "parsefiles.back4app.com",
    "raw.githubusercontent.com",
}


def is_trusted_icon_domain(netloc: str) -> bool:
    """
    Validates whether domain is trusted for downloading icon assets.
    Supports official macOSIcons domains, Parse / Back4App S3 asset stores,
    AWS S3, Cloudflare R2, CloudFront CDN, and GitHub raw content.
    """
    if not netloc:
        return False
    host = netloc.split(":")[0].lower()
    if host in ALLOWED_ICON_DOMAINS:
        return True
    if host.endswith(".macosicons.com"):
        return True
    if host.endswith(".back4app.com") or host.endswith(".back4app.io"):
        return True
    if host.endswith(".amazonaws.com") or host.endswith(".cloudfront.net"):
        return True
    if host.endswith(".r2.cloudflarestorage.com"):
        return True
    if host.endswith(".githubusercontent.com"):
        return True
    return False

LOCAL_CACHE_DIR = ICON_CACHE_DIR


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
    netloc = parsed.netloc

    if not is_trusted_icon_domain(netloc):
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
    data = None

    try:
        with urllib.request.urlopen(req, context=ctx, timeout=15) as resp:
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
        if _is_ssl_verify_error(e) and is_trusted_icon_domain(netloc):
            print(f"⚠️ SSL certificate verification failed for '{url}': {e}. Retrying with unverified SSL context for trusted domain.")
            try:
                unverified_ctx = ssl._create_unverified_context()
                with urllib.request.urlopen(req, context=unverified_ctx, timeout=15) as resp:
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

    if not data:
        return False

    # Magic bytes verification (\x89PNG for PNG, icns for ICNS)
    is_png = data.startswith(b"\x89PNG")
    is_icns = data.startswith(b"icns")

    if not (is_png or is_icns):
        print("❌ Invalid icon asset magic bytes (not PNG or ICNS)")
        return False

    # Save to local disk cache
    try:
        with open(cached_file, "wb") as f:
            f.write(data)
    except Exception as e:
        print(f"⚠️ Failed to write to local disk cache: {e}")

    # Save to output_path
    try:
        os.makedirs(os.path.dirname(os.path.abspath(output_path)), exist_ok=True)
        with open(output_path, "wb") as f:
            f.write(data)
        return True
    except Exception as e:
        print(f"❌ Failed to write icon file: {e}")
        return False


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
    clean_query = query_str.strip() if query_str else ""
    payload = json.dumps({"query": clean_query}).encode("utf-8")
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
        with urllib.request.urlopen(req, context=ctx, timeout=10) as resp:
            if resp.status == 200:
                data = json.loads(resp.read().decode("utf-8"))
                if isinstance(data, dict):
                    return data.get("hits", [])
                elif isinstance(data, list):
                    return data
            return []
    except (ssl.SSLError, urllib.error.URLError) as e:
        parsed_api = urllib.parse.urlparse(API_SEARCH_URL)
        api_netloc = parsed_api.netloc
        if _is_ssl_verify_error(e) and is_trusted_icon_domain(api_netloc):
            print(f"⚠️ SSL certificate verification failed for macOSIcons API ('{query_str}'): {e}. Retrying with unverified SSL context.")
            try:
                unverified_ctx = ssl._create_unverified_context()
                with urllib.request.urlopen(req, context=unverified_ctx, timeout=10) as resp:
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
            # Check for working URLs, preferring s3 / cdn over deprecated hostnames
            urls = [
                selected.get("icnsUrl"),
                selected.get("iOSUrl"),
                selected.get("lowResPngUrl"),
            ]
            valid_urls = [u for u in urls if u and isinstance(u, str)]
            if valid_urls:
                # If the primary ICNS URL is on back4app, check if iOSUrl is on s3-new
                chosen_url = valid_urls[0]
                if "back4app" in chosen_url:
                    for alt in valid_urls[1:]:
                        if "s3-new" in alt or "macosicons.com" in alt:
                            chosen_url = alt
                            break
                matched_title = selected.get("appName") or selected.get("title") or clean_name
                return chosen_url, matched_title

    return None, None


def download_and_inject_from_api(
    app_path: str, app_name: str, refresh: bool = True, do_refresh: Optional[bool] = None
) -> bool:
    """
    Downloads binary icon asset securely using download_icon(),
    saves to /tmp/dl_icon_<hash><ext>, calls set_app_icon(),
    and optionally calls refresh_mac_cache(). Falls back across all available asset URLs.
    """
    if do_refresh is not None:
        refresh = do_refresh

    clean_name = clean_app_query_name(app_name)
    if not clean_name:
        clean_name = app_name.strip()

    hits = search_macosicons(clean_name)
    if not hits and " " in clean_name:
        first_word = clean_name.split()[0]
        hits = search_macosicons(first_word)

    if not hits:
        print(f"❌ No icon found for '{app_name}'.")
        return False

    path_hash = hashlib.md5(app_path.encode("utf-8")).hexdigest()[:8]

    for selected in hits:
        candidate_urls = []
        icns_u = selected.get("icnsUrl")
        ios_u = selected.get("iOSUrl")
        low_res_u = selected.get("lowResPngUrl")

        if icns_u:
            candidate_urls.append(icns_u)
        if ios_u and ios_u not in candidate_urls:
            candidate_urls.append(ios_u)
        if low_res_u and low_res_u not in candidate_urls:
            candidate_urls.append(low_res_u)

        matched_title = selected.get("appName") or selected.get("title") or clean_name

        for url in candidate_urls:
            ext = ".icns" if ".icns" in url.lower() else ".png"
            temp_download_path = f"/tmp/dl_icon_{path_hash}{ext}"

            if download_icon(url, temp_download_path):
                ok = set_app_icon(app_path, temp_download_path)
                if ok:
                    display_title = matched_title or app_name
                    print(f"  ✅ Icon '{display_title}' injected into {app_name}")
                    if refresh:
                        refresh_mac_cache()
                    return True

    print(f"  ❌ Failed to inject icon for {app_name}.")
    return False

