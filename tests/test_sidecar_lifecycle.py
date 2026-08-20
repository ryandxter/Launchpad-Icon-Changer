"""
Unit and integration tests for Python sidecar daemon lifecycle, watchdog supervision,
and cryptographic bearer token authentication.
"""

import os
import sys
import json
import time
import urllib.request
import urllib.error
import subprocess
import pytest
from core.watchdog import start_watchdogs


def test_watchdog_starts_without_error():
    """Verify start_watchdogs initializes daemon threads safely."""
    # Running with parent_pid=0 should not raise exceptions
    start_watchdogs(parent_pid=0)


def test_sidecar_bearer_token_enforcement():
    """
    Spawns mac_icon_studio.py on an ephemeral port with --auth-token,
    verifies:
    1. /api/health responds 200 without token (for readiness probes).
    2. /api/apps returns 403 Forbidden without token.
    3. /api/apps returns 200 OK with valid X-Studio-Token.
    4. /api/shutdown cleanly exits the server.
    """
    test_token = "test-secret-token-1234567890abcdef"
    
    # Spawn sidecar process
    proc = subprocess.Popen(
        [
            sys.executable,
            "mac_icon_studio.py",
            "--port", "0",
            "--auth-token", test_token,
            "--parent-pid", str(os.getpid()),
            "--headless"
        ],
        stdout=subprocess.PIPE,
        stderr=subprocess.PIPE,
        stdin=subprocess.PIPE,
        text=True
    )

    try:
        # Read JSON handshake line from stdout
        handshake_line = proc.stdout.readline()
        assert handshake_line, "Expected handshake line from sidecar stdout"
        handshake = json.loads(handshake_line.strip())
        assert handshake["event"] == "ready"
        assert handshake["auth_required"] is True
        port = handshake["port"]
        assert port > 0

        base_url = f"http://127.0.0.1:{port}"

        # 1. Test /api/health (readiness probe - should succeed)
        req = urllib.request.Request(f"{base_url}/api/health")
        with urllib.request.urlopen(req, timeout=3) as resp:
            assert resp.status == 200
            data = json.loads(resp.read().decode("utf-8"))
            assert data["status"] == "ok"
            assert data["auth_required"] is True

        # 2. Test /api/apps WITHOUT token -> expect 403 Forbidden
        with pytest.raises(urllib.error.HTTPError) as exc_info:
            req_no_auth = urllib.request.Request(f"{base_url}/api/apps")
            urllib.request.urlopen(req_no_auth, timeout=3)
        assert exc_info.value.code == 403

        # 3. Test /api/apps WITH valid token -> expect 200 OK
        req_auth = urllib.request.Request(
            f"{base_url}/api/apps",
            headers={"X-Studio-Token": test_token}
        )
        with urllib.request.urlopen(req_auth, timeout=3) as resp:
            assert resp.status == 200
            data = json.loads(resp.read().decode("utf-8"))
            assert isinstance(data, list) or "apps" in data or "total" in data

        # 4. Test /api/shutdown WITH valid token
        req_shutdown = urllib.request.Request(
            f"{base_url}/api/shutdown",
            data=json.dumps({"reason": "test"}).encode("utf-8"),
            headers={"Content-Type": "application/json", "X-Studio-Token": test_token},
            method="POST"
        )
        with urllib.request.urlopen(req_shutdown, timeout=3) as resp:
            assert resp.status == 200

        # Wait for process to exit cleanly
        proc.wait(timeout=3)
        assert proc.poll() is not None

    finally:
        if proc.poll() is None:
            proc.kill()
            proc.wait()
