"""
Pytest integration test suite for macOSIcons API integration, domain whitelisting,
magic byte validation, local disk caching, and batch auto-fetch orchestration.
Targeting core/api_client.py and mac_icon_studio.py REST endpoints.
"""

import os
import sys
import json
import urllib.request
import urllib.error
import pytest

BASE_DIR = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
if BASE_DIR not in sys.path:
    sys.path.insert(0, BASE_DIR)

from core.api_client import download_icon, LOCAL_CACHE_DIR, ALLOWED_ICON_DOMAINS
from tests.conftest import MockHTTPResponse


def test_domain_whitelisting(tmp_path, monkeypatch):
    """
    Asserts download_icon permits macosicons.com, cdn.macosicons.com, icns.macosicons.com,
    and returns False / handles untrusted domains properly.
    """
    trusted_urls = [
        "https://macosicons.com/icons/app.icns",
        "https://cdn.macosicons.com/icons/app.icns",
        "https://icns.macosicons.com/icons/app.icns",
        "https://www.macosicons.com/icons/app.png",
        "https://s3-new.macosicons.com/macosicons/parse/icon.icns",
        "https://parsefiles.back4app.com/app/icon.icns",
        "https://raw.githubusercontent.com/user/repo/icon.icns",
    ]
    out_file = str(tmp_path / "test_whitelisting.icns")

    monkeypatch.setattr(
        urllib.request,
        "urlopen",
        lambda req, *args, **kwargs: MockHTTPResponse(status=200, data=b"icns\x00\x00\x00\x10data"),
    )

    for url in trusted_urls:
        ok = download_icon(url, out_file)
        assert ok is True, f"Failed for trusted domain: {url}"

    untrusted_urls = [
        "https://evil.com/malicious.icns",
        "https://phishing-macosicons.com/fake.png",
        "https://example.com/icon.icns",
        "http://untrusted-domain.org/asset.icns",
    ]

    for url in untrusted_urls:
        ok = download_icon(url, out_file)
        assert ok is False, f"Should reject untrusted domain: {url}"


def test_magic_byte_verification(tmp_path, monkeypatch):
    """
    Asserts PNG (\x89PNG) and ICNS (icns) headers pass magic byte verification,
    while corrupted / html payloads are rejected.
    """
    out_file = str(tmp_path / "test_magic.icns")

    # 1. Valid PNG payload
    png_url = "https://cdn.macosicons.com/icons/valid_png.png"
    png_data = b"\x89PNG\r\n\x1a\n\x00\x00\x00\rIHDR..."
    monkeypatch.setattr(
        urllib.request,
        "urlopen",
        lambda req, *args, **kwargs: MockHTTPResponse(status=200, data=png_data),
    )
    assert download_icon(png_url, out_file) is True

    # 2. Valid ICNS payload
    icns_url = "https://cdn.macosicons.com/icons/valid_icns.icns"
    icns_data = b"icns\x00\x00\x00\x20HEADER_DATA..."
    monkeypatch.setattr(
        urllib.request,
        "urlopen",
        lambda req, *args, **kwargs: MockHTTPResponse(status=200, data=icns_data),
    )
    assert download_icon(icns_url, out_file) is True

    # 3. HTML error page payload (Rejected)
    html_url = "https://cdn.macosicons.com/icons/invalid_html.html"
    html_data = b"<!DOCTYPE html><html><body>404 Not Found</body></html>"
    monkeypatch.setattr(
        urllib.request,
        "urlopen",
        lambda req, *args, **kwargs: MockHTTPResponse(status=200, data=html_data),
    )
    assert download_icon(html_url, out_file) is False

    # 4. Corrupted payload (Rejected)
    corrupted_url = "https://cdn.macosicons.com/icons/corrupted.bin"
    corrupted_data = b"\x00\x01\x02\x03CORRUPTED_BYTES"
    monkeypatch.setattr(
        urllib.request,
        "urlopen",
        lambda req, *args, **kwargs: MockHTTPResponse(status=200, data=corrupted_data),
    )
    assert download_icon(corrupted_url, out_file) is False


def test_local_disk_caching(tmp_path, monkeypatch):
    """
    Asserts downloaded ICNS files are cached under ~/.mac_icon_cache/ and re-used on subsequent requests.
    """
    out_file1 = str(tmp_path / "output1.icns")
    out_file2 = str(tmp_path / "output2.icns")
    unique_url = "https://cdn.macosicons.com/icons/unique_cache_test.icns"

    urlopen_calls = 0

    def mock_fetch(req, *args, **kwargs):
        nonlocal urlopen_calls
        urlopen_calls += 1
        return MockHTTPResponse(status=200, data=b"icns\x00\x00\x00\x10CACHE_TEST_DATA")

    monkeypatch.setattr(urllib.request, "urlopen", mock_fetch)

    import hashlib
    url_hash = hashlib.md5(unique_url.encode("utf-8")).hexdigest()
    cached_file = os.path.join(LOCAL_CACHE_DIR, f"icon_{url_hash}.icns")
    if os.path.exists(cached_file):
        try:
            os.remove(cached_file)
        except Exception:
            pass

    # First request: should hit network via urlopen and save to cache
    res1 = download_icon(unique_url, out_file1)
    assert res1 is True
    assert urlopen_calls == 1
    assert os.path.exists(out_file1)

    # Second request for same URL: should re-use local disk cache without calling urlopen again
    res2 = download_icon(unique_url, out_file2)
    assert res2 is True
    assert urlopen_calls == 1, "Subsequent request should use local disk cache instead of hitting urlopen"
    assert os.path.exists(out_file2)
    with open(out_file2, "rb") as f:
        assert f.read() == b"icns\x00\x00\x00\x10CACHE_TEST_DATA"


def test_batch_auto_fetch_orchestration(studio_server, monkeypatch, tmp_path):
    """
    Tests backend auto_fetch batch mode on POST /api/inject with mock HTTP server.
    """
    app1 = str(tmp_path / "App1.app")
    app2 = str(tmp_path / "App2.app")
    os.makedirs(app1, exist_ok=True)
    os.makedirs(app2, exist_ok=True)

    monkeypatch.setattr(
        "mac_icon_studio.StudioHandler._execute_single_inject",
        lambda self, p, n, u, ip, b64: True,
    )
    refreshed = []
    monkeypatch.setattr("mac_icon_studio.refresh_mac_cache", lambda: refreshed.append(True))

    payload = {
        "apps": [
            {"app_path": app1, "icon_url": "https://cdn.macosicons.com/icon1.icns", "app_name": "App1"},
            {"app_path": app2, "icon_url": "https://cdn.macosicons.com/icon2.icns", "app_name": "App2"},
        ],
        "refresh": True,
    }

    url = f"{studio_server}/api/inject"
    data = json.dumps(payload).encode("utf-8")
    req = urllib.request.Request(url, data=data, headers={"Content-Type": "application/json"}, method="POST")

    with urllib.request.urlopen(req) as resp:
        assert resp.status == 200
        res_data = json.loads(resp.read().decode("utf-8"))
        assert res_data["success"] is True
        assert res_data["count"] == 2
        assert len(refreshed) == 1
