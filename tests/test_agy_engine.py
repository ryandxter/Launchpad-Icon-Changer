"""
Pytest suite for AGYIconEngine prompt formatting, preset palettes, spec generation, and 512x512 icon asset synthesis.
"""

import os
import sys
import pytest

try:
    from PIL import Image
    HAS_PIL = True
except ImportError:
    HAS_PIL = False

# Ensure parent directory is in path
BASE_DIR = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
if BASE_DIR not in sys.path:
    sys.path.insert(0, BASE_DIR)

from core.agy_engine import AGYIconEngine

EXPECTED_PRESETS = [
    "3D Glassmorphism",
    "Cyberpunk Neon",
    "Neumorphism",
    "Golden Luxury",
    "Minimalist Flat",
    "Synthwave Sunset",
]


class TestAGYIconEnginePresets:
    def test_presets_coverage(self):
        """Verify all 6 aesthetic presets exist in AGYIconEngine.PRESETS."""
        presets = AGYIconEngine.PRESETS
        assert len(presets) == 6
        for preset_name in EXPECTED_PRESETS:
            assert preset_name in presets
            assert isinstance(presets[preset_name], str)
            assert len(presets[preset_name]) > 0

    @pytest.mark.parametrize("preset_name", EXPECTED_PRESETS)
    def test_preset_palette_values(self, preset_name):
        """Verify palette dictionary for each aesthetic preset."""
        palette = AGYIconEngine._get_preset_palette(preset_name)
        assert "bg1" in palette
        assert "bg2" in palette
        assert "border" in palette
        assert "glyph" in palette
        assert "shadow" in palette

        for key in ["bg1", "bg2", "border", "glyph", "shadow"]:
            rgba = palette[key]
            assert isinstance(rgba, tuple)
            assert len(rgba) == 4
            for val in rgba:
                assert 0 <= val <= 255


class TestAGYIconEngineFormatting:
    def test_format_prompt_user_and_preset(self):
        formatted = AGYIconEngine.format_prompt("Music Player", "Cyberpunk Neon")
        assert "Music Player" in formatted
        assert "Cyberpunk neon app icon" in formatted

    def test_format_prompt_preset_only(self):
        formatted = AGYIconEngine.format_prompt("", "3D Glassmorphism")
        assert formatted == AGYIconEngine.PRESETS["3D Glassmorphism"]

    def test_format_prompt_user_only_invalid_preset(self):
        formatted = AGYIconEngine.format_prompt("Custom App", "Unknown Preset")
        assert formatted == "Custom App"

    def test_format_prompt_empty_and_invalid_preset(self):
        formatted = AGYIconEngine.format_prompt("", "Unknown Preset")
        assert formatted == "App Icon"


class TestAGYIconEngineSymbols:
    @pytest.mark.parametrize(
        "prompt,expected_symbol",
        [
            ("vscode code editor", "⚡"),
            ("dev studio", "⚡"),
            ("apple music player", "🎵"),
            ("chat messenger", "💬"),
            ("retro game player", "🎮"),
            ("web browser", "🌐"),
            ("Calculator", "C"),
            ("Terminal", "T"),
            ("", "✨"),
        ],
    )
    def test_extract_symbol(self, prompt, expected_symbol):
        symbol = AGYIconEngine._extract_symbol(prompt, "3D Glassmorphism")
        assert symbol == expected_symbol


class TestAGYIconEngineSpec:
    def test_generate_icon_spec(self):
        spec = AGYIconEngine.generate_icon_spec("code editor", "Golden Luxury", "VSCode")
        assert spec["success"] is True
        assert spec["appName"] == "VSCode"
        assert spec["style"] == "Golden Luxury"
        assert spec["shape"] == "squircle"
        assert spec["bgColor1"].startswith("#")
        assert spec["bgColor2"].startswith("#")
        assert spec["glyph"] == "⚡"
        assert "shadowColor" in spec


class TestAGYIconEngineAssetGeneration:
    @pytest.mark.parametrize("preset_name", EXPECTED_PRESETS)
    def test_generate_icon_asset_all_presets(self, preset_name):
        """Test asset generation for all 6 presets returns valid 512x512 PNG."""
        success, path_or_err = AGYIconEngine.generate_icon_asset(
            f"Test Icon for {preset_name}", preset_name
        )
        assert success is True, f"Asset generation failed for {preset_name}: {path_or_err}"
        assert os.path.exists(path_or_err)
        assert os.path.getsize(path_or_err) > 0

        if HAS_PIL:
            with Image.open(path_or_err) as img:
                assert img.size == (512, 512)
                assert img.format == "PNG"

    def test_generate_icon_asset_caching(self):
        """Verify second call with same prompt returns cached PNG file."""
        prompt = "Cached App Icon"
        preset = "Synthwave Sunset"
        success1, path1 = AGYIconEngine.generate_icon_asset(prompt, preset)
        assert success1 is True

        mtime1 = os.path.getmtime(path1)
        success2, path2 = AGYIconEngine.generate_icon_asset(prompt, preset)
        assert success2 is True
        assert path1 == path2
        assert os.path.getmtime(path2) == mtime1


class TestAGYStyleNormalization:
    @pytest.mark.parametrize(
        "input_style,expected_canonical",
        [
            ("saas_glass", "3D Glassmorphism"),
            ("3d glass", "3D Glassmorphism"),
            ("clay_3d", "3D Glassmorphism"),
            ("cyberpunk", "Cyberpunk Neon"),
            ("minimalist_vector", "Minimalist Flat"),
            ("minimal", "Minimalist Flat"),
            ("retro_pixel", "Synthwave Sunset"),
            ("neumorphic", "Neumorphism"),
            ("golden_luxury", "Golden Luxury"),
            ("3D Glassmorphism", "3D Glassmorphism"),
            ("", "3D Glassmorphism"),
            (None, "3D Glassmorphism"),
        ],
    )
    def test_normalize_style_preset(self, input_style, expected_canonical):
        """Verifies frontend style preset IDs and aliases normalize to canonical names."""
        canonical = AGYIconEngine.normalize_style_preset(input_style)
        assert canonical == expected_canonical
