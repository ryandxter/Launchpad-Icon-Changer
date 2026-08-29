"""
Pytest suite for StudioHandler HTTP REST API server & static asset delivery.
Targeting StudioHandler in mac_icon_studio.py.
"""

import os
import sys
import json
import urllib.request
import urllib.error
import threading
from http.server import HTTPServer
import pytest

# Ensure parent directory is in path
BASE_DIR = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
if BASE_DIR not in sys.path:
    sys.path.insert(0, BASE_DIR)

from mac_icon_studio import StudioHandler


def _http_request(url: str, method: str = "GET", json_data: dict = None):
    """Helper function to perform HTTP requests using urllib.request."""
    headers = {}
    data = None
    if json_data is not None:
        data = json.dumps(json_data).encode("utf-8")
        headers["Content-Type"] = "application/json"
    req = urllib.request.Request(url, data=data, headers=headers, method=method)
    try:
        with urllib.request.urlopen(req) as resp:
            content = resp.read()
            return resp.status, dict(resp.headers), content
    except urllib.error.HTTPError as e:
        return e.code, dict(e.headers), e.read()


class TestStaticAssets:
    def test_get_root_serves_index_html(self, studio_server):
        status, headers, content = _http_request(f"{studio_server}/")
        assert status == 200
        assert "text/html" in headers.get("Content-Type", "").lower()
        assert b"macOS Icon Studio" in content

    def test_get_styles_css(self, studio_server):
        status, headers, content = _http_request(f"{studio_server}/styles.css")
        assert status == 200
        assert "text/css" in headers.get("Content-Type", "").lower()
        assert len(content) > 0

    def test_get_app_js(self, studio_server):
        status, headers, content = _http_request(f"{studio_server}/app.js")
        assert status == 200
        assert "javascript" in headers.get("Content-Type", "").lower()
        assert len(content) > 0

    def test_get_playground_js(self, studio_server):
        status, headers, content = _http_request(f"{studio_server}/playground.js")
        assert status == 200
        assert "javascript" in headers.get("Content-Type", "").lower()
        assert len(content) > 0

    def test_get_favicon_returns_200(self, studio_server):
        status, headers, content = _http_request(f"{studio_server}/favicon.ico")
        assert status == 200

    def test_get_nonexistent_file_returns_404(self, studio_server):
        status, headers, content = _http_request(f"{studio_server}/nonexistent_file.xyz")
        assert status == 404


class TestPathTraversalProtection:
    def test_path_traversal_config_returns_403(self, studio_server):
        status, headers, content = _http_request(f"{studio_server}/../core/config.py")
        assert status == 403
        data = json.loads(content.decode("utf-8"))
        assert "Path traversal" in data.get("error", "")

    def test_path_traversal_parent_dir_returns_403(self, studio_server):
        status, headers, content = _http_request(f"{studio_server}/../../mac_icon_studio.py")
        assert status == 403
        data = json.loads(content.decode("utf-8"))
        assert "Forbidden" in data.get("error", "")


class TestRestApiRoutes:
    def test_get_apps_route(self, studio_server, monkeypatch):
        mock_apps = [
            {"name": "Safari", "path": "/Applications/Safari.app", "bundleId": "com.apple.Safari"},
            {"name": "Xcode", "path": "/Applications/Xcode.app", "bundleId": "com.apple.dt.Xcode"},
        ]
        monkeypatch.setattr("mac_icon_studio.scan_all_apps", lambda: mock_apps)

        status, headers, content = _http_request(f"{studio_server}/api/apps")
        assert status == 200
        assert "application/json" in headers.get("Content-Type", "").lower()
        data = json.loads(content.decode("utf-8"))
        assert isinstance(data, list)
        assert len(data) == 2
        assert data[0]["name"] == "Safari"

    def test_get_icon_route_missing_or_invalid_path(self, studio_server):
        status, headers, content = _http_request(f"{studio_server}/api/icon")
        assert status == 404

        status, headers, content = _http_request(f"{studio_server}/api/icon?path=/invalid/app.app")
        assert status == 404

    def test_get_icon_route_valid_path(self, studio_server, monkeypatch, tmp_path):
        dummy_png = tmp_path / "app_icon.png"
        dummy_png.write_bytes(b"\x89PNG\r\n\x1a\n\x00\x00\x00\rIHDR...")

        monkeypatch.setattr("mac_icon_studio.get_app_icon_png_path", lambda p: str(dummy_png))

        status, headers, content = _http_request(
            f"{studio_server}/api/icon?path=/Applications/Safari.app&v=123456"
        )
        assert status == 200
        assert "image/png" in headers.get("Content-Type", "").lower()
        assert "no-cache" in headers.get("Cache-Control", "").lower()
        assert headers.get("ETag") == '"123456"'
        assert content.startswith(b"\x89PNG")

    def test_post_inject_single_mode_invalid_app(self, studio_server):
        payload = {"app_path": "/invalid/nonexistent.app", "icon_url": "https://example.com/icon.png"}
        status, headers, content = _http_request(f"{studio_server}/api/inject", method="POST", json_data=payload)
        assert status == 400
        data = json.loads(content.decode("utf-8"))
        assert data["success"] is False

    def test_post_inject_single_mode_success(self, studio_server, monkeypatch):
        monkeypatch.setattr(os.path, "exists", lambda p: True)
        monkeypatch.setattr("mac_icon_studio.StudioHandler._execute_single_inject", lambda *args, **kwargs: True)
        monkeypatch.setattr("mac_icon_studio.refresh_mac_cache", lambda: None)

        payload = {"app_path": "/Applications/Test.app", "icon_path": "/tmp/icon.png"}
        status, headers, content = _http_request(f"{studio_server}/api/inject", method="POST", json_data=payload)
        assert status == 200
        data = json.loads(content.decode("utf-8"))
        assert data["success"] is True

    def test_post_inject_batch_mode_success(self, studio_server, monkeypatch, tmp_path):
        app1 = tmp_path / "App1.app"
        app2 = tmp_path / "App2.app"
        app1.mkdir()
        app2.mkdir()

        icon1 = tmp_path / "icon1.png"
        icon2 = tmp_path / "icon2.png"
        icon1.write_bytes(b"\x89PNG\r\n\x1a\n\x00\x00\x00\rIHDR...")
        icon2.write_bytes(b"\x89PNG\r\n\x1a\n\x00\x00\x00\rIHDR...")

        monkeypatch.setattr("mac_icon_studio.set_app_icon", lambda app_path, icon_path: True)
        monkeypatch.setattr("mac_icon_studio.refresh_mac_cache", lambda: None)

        payload = {
            "apps": [
                {"app_path": str(app1), "icon_path": str(icon1)},
                {"app_path": str(app2), "icon_path": str(icon2)},
            ]
        }
        status, headers, content = _http_request(f"{studio_server}/api/inject", method="POST", json_data=payload)
        assert status == 200
        data = json.loads(content.decode("utf-8"))
        assert data["success"] is True
        assert data["count"] == 2

    def test_post_restore_route(self, studio_server, monkeypatch):
        # Invalid app path
        payload = {"app_path": "/invalid/app.app"}
        status, headers, content = _http_request(f"{studio_server}/api/restore", method="POST", json_data=payload)
        assert status == 400

        # Valid app path mocked
        monkeypatch.setattr(os.path, "exists", lambda p: True)
        monkeypatch.setattr("mac_icon_studio.restore_app_icon", lambda p: True)
        monkeypatch.setattr("mac_icon_studio.refresh_mac_cache", lambda: None)

        payload = {"app_path": "/Applications/Test.app"}
        status, headers, content = _http_request(f"{studio_server}/api/restore", method="POST", json_data=payload)
        assert status == 200
        data = json.loads(content.decode("utf-8"))
        assert data["success"] is True

    def test_post_elevate_route_success(self, studio_server, monkeypatch):
        monkeypatch.setattr(os.path, "exists", lambda p: True)
        monkeypatch.setattr("mac_icon_studio.elevate_app_permissions", lambda p: True)

        payload = {"app_path": "/Applications/RootApp.app"}
        status, headers, content = _http_request(f"{studio_server}/api/apps/elevate", method="POST", json_data=payload)
        assert status == 200
        data = json.loads(content.decode("utf-8"))
        assert data["success"] is True
        assert data["is_writable"] is True

    def test_post_elevate_batch_route_success(self, studio_server, monkeypatch):
        monkeypatch.setattr(os.path, "exists", lambda p: True)
        monkeypatch.setattr("mac_icon_studio.elevate_batch_app_permissions", lambda p: True)

        payload = {"app_paths": ["/Applications/App1.app", "/Applications/App2.app"]}
        status, headers, content = _http_request(f"{studio_server}/api/apps/elevate", method="POST", json_data=payload)
        assert status == 200
        data = json.loads(content.decode("utf-8"))
        assert data["success"] is True
        assert data["is_writable"] is True

    def test_post_elevate_route_invalid_path(self, studio_server):
        payload = {"app_path": "/invalid/app.app"}
        status, headers, content = _http_request(f"{studio_server}/api/apps/elevate", method="POST", json_data=payload)
        assert status == 400
        data = json.loads(content.decode("utf-8"))
        assert data["success"] is False

    def test_post_elevate_route_system_path(self, studio_server):
        payload = {"app_path": "/System/Applications/Calculator.app"}
        status, headers, content = _http_request(f"{studio_server}/api/apps/elevate", method="POST", json_data=payload)
        assert status == 403
        data = json.loads(content.decode("utf-8"))
        assert data["success"] is False
        assert "SIP" in data["error"] or "system-protected" in data["error"]

    def test_post_elevate_route_failure(self, studio_server, monkeypatch):
        monkeypatch.setattr(os.path, "exists", lambda p: True)
        monkeypatch.setattr("mac_icon_studio.elevate_app_permissions", lambda p: False)

        payload = {"app_path": "/Applications/LockedApp.app"}
        status, headers, content = _http_request(f"{studio_server}/api/apps/elevate", method="POST", json_data=payload)
        assert status == 500
        data = json.loads(content.decode("utf-8"))
        assert data["success"] is False

    def test_post_refresh_dock_route(self, studio_server, monkeypatch):
        monkeypatch.setattr("mac_icon_studio.refresh_mac_cache", lambda: None)

        status, headers, content = _http_request(f"{studio_server}/api/refresh-dock", method="POST")
        assert status == 200
        data = json.loads(content.decode("utf-8"))
        assert data["success"] is True

        status, headers, content = _http_request(f"{studio_server}/api/refresh", method="POST")
        assert status == 200

    def test_post_clean_launchpad_route(self, studio_server, monkeypatch):
        monkeypatch.setattr("mac_icon_studio.clean_launchpad_ghost_icons", lambda bundle_id: (True, 2))
        monkeypatch.setattr("mac_icon_studio.clean_orphaned_launchpad_records", lambda: (True, 3))
        refreshed = []
        monkeypatch.setattr("mac_icon_studio.refresh_mac_cache", lambda: refreshed.append(True))

        payload = {"target": "all", "bundle_id": "com.shuffle.app", "refresh": True}
        status, headers, content = _http_request(f"{studio_server}/api/clean-launchpad", method="POST", json_data=payload)
        assert status == 200
        data = json.loads(content.decode("utf-8"))
        assert data["success"] is True
        assert data["deleted_count"] == 5
        assert len(refreshed) == 1

    def test_post_clean_launchpad_targets(self, studio_server, monkeypatch):
        from core.bridge import CommandResult
        monkeypatch.setattr("mac_icon_studio.clean_launchpad_ghost_icons", lambda bundle_id: (True, 1))
        monkeypatch.setattr("mac_icon_studio.clean_orphaned_launchpad_records", lambda: (True, 4))
        commands = []
        def mock_run_cmd(cmd):
            commands.append(cmd)
            return CommandResult(True, "", "", 0)
        monkeypatch.setattr("mac_icon_studio.run_command", mock_run_cmd)
        refreshed = []
        monkeypatch.setattr("mac_icon_studio.refresh_mac_cache", lambda: refreshed.append(True))

        # Test orphans target
        status, _, content = _http_request(
            f"{studio_server}/api/clean-launchpad",
            method="POST",
            json_data={"target": "orphans", "refresh": False},
        )
        assert status == 200
        assert json.loads(content.decode("utf-8"))["deleted_count"] == 4

        # Test layout target
        status, _, content = _http_request(
            f"{studio_server}/api/clean-launchpad",
            method="POST",
            json_data={"target": "layout", "refresh": False},
        )
        assert status == 200
        assert any("ResetLaunchPad" in cmd for cmd in commands)

        # Test cache target
        status, _, content = _http_request(
            f"{studio_server}/api/clean-launchpad",
            method="POST",
            json_data={"target": "cache"},
        )
        assert status == 200
        assert len(refreshed) >= 1


class TestPlaygroundProxyRoutes:
    @pytest.mark.parametrize(
        "endpoint,req_payload,expected_field",
        [
            ("mask", {"maskType": "squircle"}, "squircle_radius"),
            ("convert", {"targetFormat": "icns"}, "formats"),
            ("removebg", {"tolerance": 15}, "tolerance"),
            ("palette", {"colorsCount": 5}, "palette"),
            ("preview", {"previewMode": "dock"}, "preview_render_url"),
            ("pack", {"appName": "CustomApp"}, "download_url"),
        ],
    )
    def test_playground_endpoints(self, studio_server, endpoint, req_payload, expected_field):
        url = f"{studio_server}/api/playground/{endpoint}"
        status, headers, content = _http_request(url, method="POST", json_data=req_payload)
        assert status == 200
        data = json.loads(content.decode("utf-8"))
        assert data["success"] is True
        assert endpoint in data["endpoint"]
        assert expected_field in data

    def test_playground_unknown_endpoint_returns_404(self, studio_server):
        url = f"{studio_server}/api/playground/unknown_endpoint"
        status, headers, content = _http_request(url, method="POST", json_data={})
        assert status == 404


class TestMacosiconsRoute:
    def test_playground_search_proxy(self, studio_server, mock_macos_api):
        """Asserts POST /api/playground/search proxies queries to macosicons.com search API and returns valid hits array."""
        url = f"{studio_server}/api/playground/search"
        payload = {"query": "xcode"}
        status, headers, content = _http_request(url, method="POST", json_data=payload)
        assert status == 200
        data = json.loads(content.decode("utf-8"))
        assert data["success"] is True
        assert data["query"] == "xcode"
        assert "hits" in data
        hits = data["hits"]
        assert isinstance(hits, list)
        assert data["total"] == len(hits)
        assert len(hits) > 0

    def test_playground_search_proxy_error_fallback(self, studio_server, monkeypatch):
        """Asserts POST /api/playground/search handles search errors gracefully by returning empty hits."""
        def fake_search_error(q):
            raise RuntimeError("Network error")

        monkeypatch.setattr("mac_icon_studio.search_macosicons", fake_search_error)

        url = f"{studio_server}/api/playground/search"
        payload = {"query": "error_test"}
        status, headers, content = _http_request(url, method="POST", json_data=payload)
        assert status == 200
        data = json.loads(content.decode("utf-8"))
        assert data["success"] is True
        assert data["query"] == "error_test"
        assert data["total"] == 0
        assert data["hits"] == []

    def test_post_inject_with_icon_url(self, studio_server, monkeypatch, tmp_path):
        """Asserts POST /api/inject with icon_url downloads icon and calls set_app_icon."""
        app_path = str(tmp_path / "Safari.app")
        os.makedirs(app_path, exist_ok=True)

        download_calls = []
        set_app_icon_calls = []

        def fake_download(url, out_path):
            download_calls.append((url, out_path))
            return True

        def fake_set_icon(app_p, icon_p):
            set_app_icon_calls.append((app_p, icon_p))
            return True

        monkeypatch.setattr("mac_icon_studio.download_icon", fake_download)
        monkeypatch.setattr("mac_icon_studio.set_app_icon", fake_set_icon)
        monkeypatch.setattr("mac_icon_studio.refresh_mac_cache", lambda: None)
        monkeypatch.setattr("mac_icon_studio.get_cached_icon_path", lambda url: None)

        payload = {
            "app_path": app_path,
            "icon_url": "https://cdn.macosicons.com/icons/safari.icns",
            "app_name": "Safari",
        }
        status, headers, content = _http_request(f"{studio_server}/api/inject", method="POST", json_data=payload)
        assert status == 200
        data = json.loads(content.decode("utf-8"))
        assert data["success"] is True
        assert len(download_calls) == 1
        assert download_calls[0][0] == "https://cdn.macosicons.com/icons/safari.icns"
        assert len(set_app_icon_calls) == 1
        assert set_app_icon_calls[0][0] == app_path

    def test_post_shutdown_route(self, studio_server, monkeypatch):
        """Asserts POST /api/shutdown invokes shutdown_application and returns clean JSON."""
        shutdown_calls = []
        monkeypatch.setattr("mac_icon_studio.shutdown_application", lambda server=None: shutdown_calls.append(True))

        status, headers, content = _http_request(f"{studio_server}/api/shutdown", method="POST", json_data={})
        assert status == 200
        data = json.loads(content.decode("utf-8"))
        assert data["success"] is True
        assert "shutting down" in data["message"].lower()

    def test_get_shutdown_route(self, studio_server, monkeypatch):
        """Asserts GET /api/shutdown triggers clean server shutdown."""
        shutdown_calls = []
        monkeypatch.setattr("mac_icon_studio.shutdown_application", lambda server=None: shutdown_calls.append(True))

        status, headers, content = _http_request(f"{studio_server}/api/shutdown", method="GET")
        assert status == 200
        data = json.loads(content.decode("utf-8"))
        assert data["success"] is True


class TestBrokenPipeHandling:
    def test_handle_get_icon_broken_pipe_suppressed(self, tmp_path, monkeypatch):
        """Verifies that BrokenPipeError raised during icon streaming is suppressed cleanly."""
        from mac_icon_studio import StudioHandler

        dummy_png = tmp_path / "app_icon.png"
        dummy_png.write_bytes(b"\x89PNG\r\n\x1a\n\x00\x00\x00\rIHDR...")
        monkeypatch.setattr("mac_icon_studio.get_app_icon_png_path", lambda p: str(dummy_png))

        class BrokenPipeStream:
            def write(self, b):
                raise BrokenPipeError(32, "Broken pipe")
            def flush(self):
                pass

        class MockRequest:
            def makefile(self, *args, **kwargs):
                return BrokenPipeStream()

        handler = StudioHandler.__new__(StudioHandler)
        handler.wfile = BrokenPipeStream()
        handler.headers = {}
        handler.send_response = lambda *args: None
        handler.send_header = lambda *args: None
        handler.end_headers = lambda *args: None

        # Should return without raising BrokenPipeError
        handler._handle_get_icon({"path": [str(tmp_path / "App.app")]})
        assert handler.close_connection is True

    def test_send_json_broken_pipe_suppressed(self):
        """Verifies that BrokenPipeError in _send_json sets close_connection without raising."""
        from mac_icon_studio import StudioHandler

        class BrokenPipeStream:
            def write(self, b):
                raise BrokenPipeError(32, "Broken pipe")

        handler = StudioHandler.__new__(StudioHandler)
        handler.wfile = BrokenPipeStream()
        handler.send_response = lambda *args: None
        handler.send_header = lambda *args: None
        handler.end_headers = lambda *args: None

        # Should not raise exception
        handler._send_json({"test": "data"}, status=200)
        assert handler.close_connection is True

    def test_serve_static_file_broken_pipe_suppressed(self, tmp_path, monkeypatch):
        """Verifies that BrokenPipeError during static file streaming is suppressed."""
        from mac_icon_studio import StudioHandler

        test_file = tmp_path / "test.html"
        test_file.write_text("<html>hello</html>")
        monkeypatch.setattr("mac_icon_studio.get_web_directory", lambda: str(tmp_path))
        monkeypatch.setattr("mac_icon_studio.get_resource_path", lambda rel: str(tmp_path))

        class BrokenPipeStream:
            def write(self, b):
                raise BrokenPipeError(32, "Broken pipe")

        handler = StudioHandler.__new__(StudioHandler)
        handler.wfile = BrokenPipeStream()
        handler.send_response = lambda *args: None
        handler.send_header = lambda *args: None
        handler.end_headers = lambda *args: None

        handler._serve_static_file("/test.html")
        assert handler.close_connection is True


