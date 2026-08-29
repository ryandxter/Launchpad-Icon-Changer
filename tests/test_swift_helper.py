"""
Unit tests for Swift Cocoa Mach-O helper and bridge resolver.
"""

import os
import subprocess
from core.bridge import get_precompiled_helper_path, run_command


def test_precompiled_helper_discovery():
    """Verifies that precompiled launchpad_helper in dist/bin is detected and executable."""
    helper = get_precompiled_helper_path()
    assert helper is not None, "Expected precompiled launchpad_helper Mach-O binary in dist/bin"
    assert os.path.exists(helper)
    assert os.access(helper, os.X_OK)


def test_helper_cli_usage():
    """Verifies executing helper with no arguments returns non-zero code and usage."""
    helper = get_precompiled_helper_path()
    assert helper is not None
    res = run_command([helper], timeout=5)
    assert res.returncode == 1
    assert "Usage: launchpad_helper" in res.stdout or "Usage: launchpad_helper" in res.stderr
    assert "get" in res.stdout or "get" in res.stderr


def test_helper_cli_get_icon(tmp_path):
    """Verifies executing precompiled launchpad_helper get command extracts valid PNG."""
    helper = get_precompiled_helper_path()
    assert helper is not None
    calc_path = "/System/Applications/Calculator.app"
    if not os.path.exists(calc_path):
        calc_path = "/Applications/Safari.app"
    if os.path.exists(calc_path):
        out_png = tmp_path / "calc_icon.png"
        res = run_command([helper, "get", calc_path, str(out_png)], timeout=10)
        assert res.success is True
        assert os.path.exists(out_png)
        assert os.path.getsize(out_png) > 0

