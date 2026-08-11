"""
Pytest unit & security test suite for Lucide icons dataset, SVG path regex sanitization,
and AGY AI Engine reference context injection.
"""

import os
import sys
import json
import re
import pytest

# Ensure parent directory is in sys.path
BASE_DIR = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
if BASE_DIR not in sys.path:
    sys.path.insert(0, BASE_DIR)

from core.agy_engine import AGYIconEngine

LUCIDE_JSON_PATH = os.path.join(BASE_DIR, "web", "lucide-icons.json")

SVG_PATH_VALID_REGEX = re.compile(r"^[mhvlczsqta0-9\s,\.\-]+$", re.IGNORECASE)
SVG_PATH_SECURITY_REGEX = re.compile(r"[<>'\"`]|script|onerror|javascript:", re.IGNORECASE)


def validate_svg_path(path_str: str) -> bool:
    """
    Validates SVG path against regex format and rejects XSS/script injection payloads.
    Matches the security validation logic in web/app.js.
    """
    if not isinstance(path_str, str) or not path_str.strip():
        return False
    if not SVG_PATH_VALID_REGEX.match(path_str):
        return False
    if SVG_PATH_SECURITY_REGEX.search(path_str):
        return False
    return True


def test_lucide_icons_json_validity():
    """
    Asserts web/lucide-icons.json exists, parses cleanly, contains >= 1,500 icons,
    each holding valid name, category, tags, and path.
    """
    assert os.path.exists(LUCIDE_JSON_PATH), f"web/lucide-icons.json missing at {LUCIDE_JSON_PATH}"

    with open(LUCIDE_JSON_PATH, "r", encoding="utf-8") as f:
        data = json.load(f)

    icons = data if isinstance(data, list) else list(data.values())
    assert len(icons) >= 1500, f"Expected >= 1500 icons, found {len(icons)}"

    for icon in icons:
        assert isinstance(icon, dict), "Icon entry must be a dictionary"
        assert "name" in icon and isinstance(icon["name"], str) and icon["name"].strip(), "Icon missing valid name"
        assert "category" in icon and isinstance(icon["category"], str) and icon["category"].strip(), "Icon missing valid category"
        assert "tags" in icon and isinstance(icon["tags"], list), "Icon missing valid tags list"
        assert "path" in icon and isinstance(icon["path"], str) and icon["path"].strip(), "Icon missing valid path"
        assert validate_svg_path(icon["path"]), f"Icon {icon.get('name')} path failed security validation: {icon['path']}"


def test_svg_path_security_validation():
    """
    Tests regex path validation (valid paths pass; malicious payloads with <script>, onerror=..., javascript:, " quotes are rejected).
    """
    valid_paths = [
        "M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67 0C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.8 17 5 19 5a1 1 0 0 1 1 1z m-11 0l3 3 5-5",
        "M12 2v20M2 12h20",
        "m10,10 h20 v20 h-20 z",
        "M 100 100 L 300 100 L 200 300 z",
        "M12 2a10 10 0 1 0 10 10A10 10 0 0 0 12 2z",
    ]
    for path in valid_paths:
        assert validate_svg_path(path) is True, f"Valid SVG path was incorrectly rejected: {path}"

    malicious_payloads = [
        "<script>alert(1)</script>",
        "M10 10 onerror=alert(1)",
        "M10 10 javascript:alert(1)",
        'M10 10" onload="alert(1)',
        "M10 10' onload='alert(1)",
        "<svg><g></g></svg>",
        "M10 10 <script>",
        'M10 10 " quotes',
        "M10 10 `backticks`",
        "javascript:void(0)",
    ]
    for payload in malicious_payloads:
        assert validate_svg_path(payload) is False, f"Malicious payload was incorrectly accepted: {payload}"


def test_agy_engine_lucide_prompt_injection():
    """
    Verifies format_prompt("Dev App", "3D Glassmorphism", "terminal") includes "terminal" and "central 3D metallic 'terminal' emblem".
    """
    formatted = AGYIconEngine.format_prompt("Dev App", "3D Glassmorphism", "terminal")
    assert "terminal" in formatted
    assert "central 3D metallic 'terminal' emblem" in formatted
    assert "Dev App" in formatted
    assert "High-end 3D glassmorphism" in formatted


def test_agy_engine_generate_icon_spec_lucide():
    """
    Verifies generate_icon_spec() includes "lucideIcon": "terminal".
    """
    spec = AGYIconEngine.generate_icon_spec("Dev App", "3D Glassmorphism", "Dev", lucide_icon_name="terminal")
    assert spec["success"] is True
    assert spec["lucideIcon"] == "terminal"
    assert "terminal" in spec["formattedPrompt"]
