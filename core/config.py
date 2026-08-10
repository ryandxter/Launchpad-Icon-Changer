"""
Configuration loader and secure SSL context for macOS Launchpad Icon Injector & Studio.
"""

import os
import ssl

try:
    from dotenv import load_dotenv
    load_dotenv()
except ImportError:
    pass

BASE_DIR = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
CACHE_DIR = "/tmp/mac_icon_cache"
SWIFT_HELPER_PATH = "/tmp/launchpad_icon_helper.swift"
PORT = 8999

MACOSICONS_API_KEY = os.getenv("MACOSICONS_API_KEY", "")


def get_secure_ssl_context() -> ssl.SSLContext:
    """
    Creates and returns a secure SSL context enforcing certificate verification
    and hostname checking.
    """
    ctx = ssl.create_default_context()
    ctx.check_hostname = True
    ctx.verify_mode = ssl.CERT_REQUIRED
    return ctx
