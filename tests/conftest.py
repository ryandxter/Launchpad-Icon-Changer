"""
Shared pytest fixtures for macOS Launchpad Icon Injector & Studio test suite.
"""

import os
import sys
import json
import sqlite3
import subprocess
from http.server import HTTPServer
import threading
import urllib.request
import pytest

# Ensure project root directory is present in sys.path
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


@pytest.fixture
def temp_app_bundle(tmp_path):
    """Creates a mock .app bundle directory structure in tmp_path."""
    app_dir = tmp_path / "TestApp.app"
    app_dir.mkdir()
    contents_dir = app_dir / "Contents"
    contents_dir.mkdir()
    info_plist = contents_dir / "Info.plist"
    info_plist.write_text('<?xml version="1.0" encoding="UTF-8"?>\n<plist></plist>')
    return str(app_dir)


@pytest.fixture
def mock_launchpad_db(tmp_path, monkeypatch):
    """Creates a mock Launchpad SQLite DB and monkeypatches get_launchpad_db_path."""
    db_dir = tmp_path / "com.apple.dock.launchpad" / "db"
    db_dir.mkdir(parents=True)
    db_file = db_dir / "db"

    conn = sqlite3.connect(str(db_file))
    cursor = conn.cursor()
    cursor.execute(
        "CREATE TABLE apps (item_id INTEGER PRIMARY KEY, title TEXT, bundleid TEXT)"
    )
    cursor.execute(
        "INSERT INTO apps (item_id, title, bundleid) VALUES (1, 'Shuffle', 'com.shuffle.app')"
    )
    cursor.execute(
        "INSERT INTO apps (item_id, title, bundleid) VALUES (2, 'OtherApp', 'com.other.app')"
    )
    conn.commit()
    conn.close()

    import core.mac_utils
    monkeypatch.setattr(core.mac_utils, "get_launchpad_db_path", lambda: str(db_file))
    return str(db_file)


class MockHTTPResponse:
    """Mock HTTP response object compatible with urllib.request.urlopen context manager."""
    def __init__(self, status=200, data=b""):
        self.status = status
        self._data = data

    def read(self):
        return self._data

    def __enter__(self):
        return self

    def __exit__(self, exc_type, exc_val, exc_tb):
        pass


@pytest.fixture
def mock_macos_api(monkeypatch):
    """Monkeypatches urllib.request.urlopen to mock macOSIcons REST API and icon downloads."""
    orig_urlopen = urllib.request.urlopen

    def fake_urlopen(req, *args, **kwargs):
        if isinstance(req, str):
            url = req
        else:
            url = req.full_url

        if "127.0.0.1" in url or "localhost" in url:
            return orig_urlopen(req, *args, **kwargs)

        if "macosicons.com/api/search" in url:
            body_data = getattr(req, "data", b"")
            query = ""
            if body_data:
                try:
                    payload = json.loads(body_data.decode("utf-8"))
                    query = payload.get("query", "")
                except Exception:
                    query = ""

            if query in ["NotFound", "nonexistent"]:
                res_data = json.dumps({"hits": []}).encode("utf-8")
            else:
                hits = [
                    {
                        "appName": "TestApp",
                        "title": "TestApp Modern",
                        "icnsUrl": "https://cdn.macosicons.com/icons/testapp.icns",
                        "iOSUrl": "https://cdn.macosicons.com/icons/testapp.png",
                        "lowResPngUrl": "https://cdn.macosicons.com/icons/testapp_low.png",
                    }
                ]
                res_data = json.dumps({"hits": hits}).encode("utf-8")
            return MockHTTPResponse(status=200, data=res_data)

        elif "macosicons.com" in url or "example.com" in url or url.endswith(".icns") or url.endswith(".png"):
            return MockHTTPResponse(status=200, data=b"icns\x00\x00\x00\x10_FAKE_ICNS_DATA")
        else:
            return MockHTTPResponse(status=404, data=b"Not Found")

    monkeypatch.setattr(urllib.request, "urlopen", fake_urlopen)
    return fake_urlopen


@pytest.fixture
def mock_swift_bridge(monkeypatch):
    """Monkeypatches subprocess.run to simulate Swift helper execution and macOS CLI tools."""
    original_run = subprocess.run

    def fake_run(cmd, *args, **kwargs):
        if isinstance(cmd, list):
            cmd_args = cmd
        else:
            cmd_args = str(cmd).split()

        cmd_str = " ".join(cmd_args)

        if "launchpad_helper" in cmd_str:
            stdout = "SUCCESS\n"
            if "fail_mode" in cmd_str:
                stdout = "FAILED\n"
            if len(cmd_args) >= 4 and cmd_args[1] in ("get", "get_icon"):
                out_path = cmd_args[3]
                try:
                    os.makedirs(os.path.dirname(out_path), exist_ok=True)
                    with open(out_path, "wb") as f:
                        f.write(b"FAKE_PNG_CACHE_DATA")
                except Exception:
                    pass
            return subprocess.CompletedProcess(args=cmd_args, returncode=0, stdout=stdout, stderr="")

        elif "swift" in cmd_str:
            stdout = "SUCCESS\n"
            if "fail_mode" in cmd_str:
                stdout = "FAILED\n"
            # If it's get_icon command, write fake cached PNG to destination file (cmd_args[4])
            if len(cmd_args) >= 5 and cmd_args[2] in ("get", "get_icon"):
                out_path = cmd_args[4]
                try:
                    os.makedirs(os.path.dirname(out_path), exist_ok=True)
                    with open(out_path, "wb") as f:
                        f.write(b"FAKE_PNG_CACHE_DATA")
                except Exception:
                    pass

            return subprocess.CompletedProcess(args=cmd_args, returncode=0, stdout=stdout, stderr="")

        elif "sips" in cmd_str:
            if "--out" in cmd_args:
                out_idx = cmd_args.index("--out") + 1
                if out_idx < len(cmd_args):
                    out_path = cmd_args[out_idx]
                    try:
                        os.makedirs(os.path.dirname(out_path), exist_ok=True)
                        with open(out_path, "wb") as f:
                            f.write(b"FAKE_PNG_SIPS_DATA")
                    except Exception:
                        pass
            return subprocess.CompletedProcess(args=cmd_args, returncode=0, stdout="", stderr="")

        elif "chmod" in cmd_str or "chown" in cmd_str:
            return subprocess.CompletedProcess(args=cmd_args, returncode=0, stdout="", stderr="")
        elif "getconf" in cmd_str:
            return subprocess.CompletedProcess(args=cmd_args, returncode=0, stdout="/tmp/user_dir/\n", stderr="")
        elif "ps" in cmd_str:
            stdout = "/Applications/TestApp.app/Contents/MacOS/TestApp\n/usr/bin/login\n"
            return subprocess.CompletedProcess(args=cmd_args, returncode=0, stdout=stdout, stderr="")
        elif "defaults" in cmd_str or "killall" in cmd_str or "rm" in cmd_str or "xattr" in cmd_str or "touch" in cmd_str:
            return subprocess.CompletedProcess(args=cmd_args, returncode=0, stdout="", stderr="")

        return original_run(cmd, *args, **kwargs)

    monkeypatch.setattr(subprocess, "run", fake_run)
    return fake_run
