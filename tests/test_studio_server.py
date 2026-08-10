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


@pytest.fixture(scope="module")
def studio_server():
    """Runs StudioHandler on an ephemeral port in a background daemon thread."""
    server = HTTPServer(("127.0.0.1", 0), StudioHandler)
    port = server.server_address[1]
    thread = threading.Thread(target=server.serve_forever, daemon=True)
    thread.start()
    base_url = f"http://127.0.0.1:{port}"
    yield base_url
    server.shutdown()
    server.server_close()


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

    def test_get_favicon_returns_204(self, studio_server):
        status, headers, content = _http_request(f"{studio_server}/favicon.ico")
        assert status == 204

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
            f"{studio_server}/api/icon?path=/Applications/Safari.app"
        )
        assert status == 200
        assert "image/png" in headers.get("Content-Type", "").lower()
        assert content.startswith(b"\x89PNG")

    def test_post_inject_single_mode_invalid_app(self, studio_server):
        payload = {"app_path": "/invalid/nonexistent.app", "icon_url": "https://example.com/icon.png"}
        status, headers, content = _http_request(f"{studio_server}/api/inject", method="POST", json_data=payload)
        assert status == 400
        data = json.loads(content.decode("utf-8"))
        assert data["success"] is False

    def test_post_inject_single_mode_success(self, studio_server, monkeypatch):
        monkeypatch.setattr(os.path, "exists", lambda p: True)
        monkeypatch.setattr("mac_icon_studio.StudioHandler._execute_single_inject", lambda s, p, n, u, ip, b64: True)
        monkeypatch.setattr("mac_icon_studio.refresh_mac_cache", lambda: None)

        payload = {"app_path": "/Applications/Test.app", "icon_path": "/tmp/icon.png"}
        status, headers, content = _http_request(f"{studio_server}/api/inject", method="POST", json_data=payload)
        assert status == 200
        data = json.loads(content.decode("utf-8"))
        assert data["success"] is True

    def test_post_inject_batch_mode_success(self, studio_server, monkeypatch):
        monkeypatch.setattr("mac_icon_studio.StudioHandler._execute_single_inject", lambda s, p, n, u, ip, b64: True)
        monkeypatch.setattr("mac_icon_studio.refresh_mac_cache", lambda: None)

        payload = {
            "apps": [
                {"app_path": "/Applications/App1.app", "icon_path": "/tmp/icon1.png"},
                {"app_path": "/Applications/App2.app", "icon_path": "/tmp/icon2.png"},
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


    def test_post_generate_ai_route(self, studio_server, monkeypatch, tmp_path):
        dummy_png = tmp_path / "generated_icon.png"
        dummy_png.write_bytes(b"\x89PNG\r\n\x1a\n\x00\x00\x00\rIHDR...")

        def fake_gen(prompt, preset):
            return True, str(dummy_png)

        monkeypatch.setattr("core.agy_engine.AGYIconEngine.generate_icon_asset", fake_gen)

        payload = {"prompt": "neon cat", "preset": "Cyberpunk Neon", "app_name": "CatApp"}
        status, headers, content = _http_request(f"{studio_server}/api/generate-ai", method="POST", json_data=payload)
        assert status == 200
        data = json.loads(content.decode("utf-8"))
        assert data["success"] is True
        assert data["preset"] == "Cyberpunk Neon"
        assert "image_b64" in data

        # Test alias endpoint /api/agy/generate
        status, headers, content = _http_request(f"{studio_server}/api/agy/generate", method="POST", json_data=payload)
        assert status == 200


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
