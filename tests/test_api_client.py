"""
Unit tests for core/api_client.py: macOSIcons REST API client and icon injector.
"""

import os
import pytest
from core.api_client import (
    clean_app_query_name,
    search_macosicons,
    fetch_best_icon_url,
    download_and_inject_from_api,
)


def test_clean_app_query_name():
    """Tests normalisation of app names by stripping version tags and years."""
    assert clean_app_query_name("Xcode 2025 Pro") == "Xcode"
    assert clean_app_query_name("Final Cut Pro 2026 Lite") == "Final Cut"
    assert clean_app_query_name("Photoshop 2024") == "Photoshop"
    assert clean_app_query_name(" Slack ") == "Slack"


def test_search_macosicons_success(mock_macos_api):
    """Tests search_macosicons querying API and returning hit list."""
    hits = search_macosicons("TestApp")
    assert isinstance(hits, list)
    assert len(hits) == 1
    assert hits[0]["appName"] == "TestApp"


def test_search_macosicons_with_api_key(mock_macos_api, monkeypatch):
    """Tests search_macosicons including X-API-Key and Authorization headers when key is configured."""
    monkeypatch.setattr("core.api_client.MACOSICONS_API_KEY", "test_secret_key")
    hits = search_macosicons("TestApp")
    assert len(hits) == 1


def test_search_macosicons_empty_or_error(mock_macos_api, monkeypatch):
    """Tests search_macosicons handling empty results and exceptions cleanly."""
    hits = search_macosicons("NotFound")
    assert hits == []

    import urllib.request
    monkeypatch.setattr(urllib.request, "urlopen", lambda *args, **kwargs: 1 / 0)
    hits_err = search_macosicons("TestApp")
    assert hits_err == []


def test_fetch_best_icon_url_priority(monkeypatch):
    """Tests fetch_best_icon_url prioritizing icnsUrl > iOSUrl > lowResPngUrl."""
    # Test icnsUrl priority
    monkeypatch.setattr(
        "core.api_client.search_macosicons",
        lambda query: [
            {
                "appName": "TestApp",
                "icnsUrl": "https://example.com/best.icns",
                "iOSUrl": "https://example.com/ios.png",
                "lowResPngUrl": "https://example.com/low.png",
            }
        ],
    )
    url, title = fetch_best_icon_url("TestApp")
    assert url == "https://example.com/best.icns"
    assert title == "TestApp"

    # Test iOSUrl priority when icnsUrl is missing
    monkeypatch.setattr(
        "core.api_client.search_macosicons",
        lambda query: [
            {
                "appName": "TestApp",
                "iOSUrl": "https://example.com/ios.png",
                "lowResPngUrl": "https://example.com/low.png",
            }
        ],
    )
    url2, _ = fetch_best_icon_url("TestApp")
    assert url2 == "https://example.com/ios.png"

    # Test lowResPngUrl priority when icnsUrl and iOSUrl are missing
    monkeypatch.setattr(
        "core.api_client.search_macosicons",
        lambda query: [
            {"appName": "TestApp", "lowResPngUrl": "https://example.com/low.png"}
        ],
    )
    url3, _ = fetch_best_icon_url("TestApp")
    assert url3 == "https://example.com/low.png"


def test_fetch_best_icon_url_fallback(monkeypatch):
    """Tests fetch_best_icon_url falling back to single-word query when full name returns no hits."""
    searches = []

    def fake_search(query):
        searches.append(query)
        if query == "My":
            return [{"appName": "My App", "icnsUrl": "https://example.com/my.icns"}]
        return []

    monkeypatch.setattr("core.api_client.search_macosicons", fake_search)
    url, title = fetch_best_icon_url("My Custom 2025")
    assert url == "https://example.com/my.icns"
    assert "My" in searches


def test_fetch_best_icon_url_none(monkeypatch):
    """Tests fetch_best_icon_url returning (None, None) when no hits match."""
    monkeypatch.setattr("core.api_client.search_macosicons", lambda query: [])
    url, title = fetch_best_icon_url("nonexistent")
    assert url is None
    assert title is None


def test_download_and_inject_from_api_success(
    mock_macos_api, temp_app_bundle, mock_swift_bridge, monkeypatch
):
    """Tests download_and_inject_from_api downloading asset and injecting icon."""
    monkeypatch.setattr("core.api_client.set_app_icon", lambda app_path, icon_path: True)
    monkeypatch.setattr("core.api_client.refresh_mac_cache", lambda: True)

    res = download_and_inject_from_api(temp_app_bundle, "TestApp", refresh=True)
    assert res is True


def test_download_and_inject_from_api_no_icon(temp_app_bundle, monkeypatch):
    """Tests download_and_inject_from_api returning False when no icon is found."""
    monkeypatch.setattr("core.api_client.fetch_best_icon_url", lambda app_name: (None, None))
    res = download_and_inject_from_api(temp_app_bundle, "TestApp")
    assert res is False


def test_download_and_inject_from_api_http_error(temp_app_bundle, monkeypatch):
    """Tests download_and_inject_from_api returning False when HTTP download fails."""
    monkeypatch.setattr(
        "core.api_client.fetch_best_icon_url",
        lambda app_name: ("https://example.com/fail.icns", "TestApp"),
    )
    import urllib.request
    monkeypatch.setattr(urllib.request, "urlopen", lambda *args, **kwargs: 1 / 0)

    res = download_and_inject_from_api(temp_app_bundle, "TestApp")
    assert res is False
