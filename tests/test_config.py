"""
Unit tests for core/config.py: API key loading, path constants, and secure SSL context creation.
"""

import os
import ssl
from core.config import (
    BASE_DIR,
    CACHE_DIR,
    SWIFT_HELPER_PATH,
    PORT,
    MACOSICONS_API_KEY,
    get_secure_ssl_context,
)


def test_path_constants():
    """Verifies path and port constants are defined correctly."""
    assert os.path.exists(BASE_DIR)
    assert os.path.isdir(BASE_DIR)
    assert CACHE_DIR == "/tmp/mac_icon_cache"
    assert SWIFT_HELPER_PATH == "/tmp/launchpad_icon_helper.swift"
    assert PORT == 8999


def test_api_key_loading():
    """Verifies MACOSICONS_API_KEY is loaded as a string."""
    assert isinstance(MACOSICONS_API_KEY, str)


def test_get_secure_ssl_context():
    """Verifies get_secure_ssl_context enforces certificate checking and hostname verification."""
    ctx = get_secure_ssl_context()
    assert isinstance(ctx, ssl.SSLContext)
    assert ctx.check_hostname is True
    assert ctx.verify_mode == ssl.CERT_REQUIRED


def test_get_secure_ssl_context_without_certifi(monkeypatch):
    """Verifies get_secure_ssl_context falls back gracefully when certifi import fails."""
    import sys
    monkeypatch.setitem(sys.modules, "certifi", None)
    ctx = get_secure_ssl_context()
    assert isinstance(ctx, ssl.SSLContext)
    assert ctx.check_hostname is True
    assert ctx.verify_mode == ssl.CERT_REQUIRED

