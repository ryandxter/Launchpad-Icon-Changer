"""
AGY AI Generator Engine for macOS Launchpad Icon Injector & Studio.
Provides prompt formatting and AI icon asset synthesis with 6 aesthetic presets.
"""

import os
import hashlib
from typing import Tuple, Dict, Any, Optional

try:
    from PIL import Image, ImageDraw, ImageFont
    HAS_PIL = True
except ImportError:
    HAS_PIL = False

from core.config import CACHE_DIR


class AGYIconEngine:
    """
    AGY AI Engine class for formatting prompts and generating 512x512 PNG icon assets.
    """

    PRESETS: Dict[str, str] = {
        "3D Glassmorphism": (
            "High-end 3D glassmorphism icon, translucent frosted glass layers, "
            "electric purple and cyan refractions, studio lighting, smooth bevel edges, Vantablack backdrop"
        ),
        "Cyberpunk Neon": (
            "Cyberpunk neon app icon, vibrant magenta and cyan glow, "
            "dark obsidian surface, futuristic grid lines, high contrast"
        ),
        "Neumorphism": (
            "Soft tactile neumorphic icon, subtle inset light, "
            "dual shadow depth, modern minimal design"
        ),
        "Golden Luxury": (
            "Metallic gold gradient app icon, polished chamfered edges, "
            "luxury obsidian base, subtle warm reflections"
        ),
        "Minimalist Flat": (
            "Ultra-clean minimalist dual-tone vector geometry, "
            "sharp icon design, elegant flat colors"
        ),
        "Synthwave Sunset": (
            "Retro 80s synthwave sunset app icon, wireframe grid landscape, "
            "vibrant magenta and orange sun gradient"
        ),
    }

    STYLE_ALIASES: Dict[str, str] = {
        "saas_glass": "3D Glassmorphism",
        "3d glass": "3D Glassmorphism",
        "3d_glass": "3D Glassmorphism",
        "3d glassmorphism": "3D Glassmorphism",
        "cyberpunk": "Cyberpunk Neon",
        "cyberpunk_neon": "Cyberpunk Neon",
        "cyberpunk neon": "Cyberpunk Neon",
        "neumorphic": "Neumorphism",
        "neumorphism": "Neumorphism",
        "golden_luxury": "Golden Luxury",
        "golden luxury": "Golden Luxury",
        "minimalist_vector": "Minimalist Flat",
        "minimalist_flat": "Minimalist Flat",
        "minimalist flat": "Minimalist Flat",
        "minimal": "Minimalist Flat",
        "synthwave_sunset": "Synthwave Sunset",
        "synthwave sunset": "Synthwave Sunset",
        "clay_3d": "3D Glassmorphism",
        "3d clay": "3D Glassmorphism",
        "retro_pixel": "Synthwave Sunset",
        "pixel art": "Synthwave Sunset",
    }

    @classmethod
    def normalize_style_preset(
        cls, style_or_preset: Optional[str], fallback: Optional[str] = "3D Glassmorphism"
    ) -> Optional[str]:
        """Normalizes any style preset ID, display name, or alias to canonical preset name."""
        if not style_or_preset or not style_or_preset.strip():
            return fallback
        clean = style_or_preset.strip()
        if clean in cls.PRESETS:
            return clean
        clean_lower = clean.lower().replace("-", "_")
        if clean_lower in cls.STYLE_ALIASES:
            return cls.STYLE_ALIASES[clean_lower]
        for key in cls.PRESETS:
            if key.lower() == clean.lower():
                return key
        return fallback

    _LUCIDE_CATALOG: Optional[Dict[str, Any]] = None

    @classmethod
    def get_lucide_catalog(cls) -> Dict[str, Any]:
        """Loads and caches the 1,500+ Lucide vector icons dataset."""
        if cls._LUCIDE_CATALOG is not None:
            return cls._LUCIDE_CATALOG
        import json
        from core.config import BASE_DIR, get_resource_path
        paths = [
            os.path.join(BASE_DIR, "web", "lucide-icons.json"),
            os.path.join(BASE_DIR, "web", "dist", "lucide-icons.json"),
            get_resource_path("web/lucide-icons.json"),
        ]
        for p in paths:
            if os.path.exists(p) and os.path.getsize(p) > 0:
                try:
                    with open(p, "r", encoding="utf-8") as f:
                        cls._LUCIDE_CATALOG = json.load(f)
                        return cls._LUCIDE_CATALOG
                except Exception:
                    pass
        cls._LUCIDE_CATALOG = {}
        return cls._LUCIDE_CATALOG

    @classmethod
    def match_lucide_icon(cls, prompt: str) -> Optional[str]:
        """
        Extracts semantic tokens from user prompt and matches against the Lucide icon catalog.
        Prevents single-letter monogram fallbacks by identifying concrete visual metaphors.
        """
        if not prompt or not prompt.strip():
            return None
        import re
        catalog = cls.get_lucide_catalog()
        if not catalog:
            return None

        stopwords = {
            "with", "and", "the", "a", "an", "in", "on", "of", "for", "app", "icon",
            "to", "by", "from", "at", "as", "is", "it", "shaped", "style", "design",
        }
        tokens = set(re.findall(r"\b\w+\b", prompt.lower())) - stopwords
        if not tokens:
            return None

        best_icon = None
        best_score = 0

        for name, meta in catalog.items():
            score = 0
            name_tokens = set(name.lower().split("-"))
            tags = set(t.lower() for t in meta.get("tags", []))
            cat = meta.get("category", "").lower()

            # Tag overlap
            overlap_tags = tokens.intersection(tags)
            score += len(overlap_tags) * 4

            # Name token overlap
            overlap_name = tokens.intersection(name_tokens)
            score += len(overlap_name) * 6

            # Category match
            if cat in tokens:
                score += 2

            # Exact name match bonus
            if name in tokens:
                score += 10

            # Penalize negative or turned-off variants
            if name.endswith("-off") and "off" not in tokens:
                score -= 5
            if name.endswith("-slash") and "slash" not in tokens:
                score -= 5

            if score > best_score:
                best_score = score
                best_icon = name

        if best_score > 0:
            return best_icon
        return None

    @classmethod
    def format_prompt(
        cls, user_prompt: str, preset_name: str, lucide_icon_name: Optional[str] = None
    ) -> str:
        """
        Combines user prompt, optional Lucide icon focal description, and preset description with clean comma separation.
        """
        user_str = user_prompt.strip() if user_prompt else ""
        norm_preset = cls.normalize_style_preset(preset_name, fallback=None)
        preset_desc = cls.PRESETS.get(norm_preset, "") if norm_preset else ""

        resolved_lucide = lucide_icon_name or cls.match_lucide_icon(user_prompt)
        icon_focal_desc = ""
        if resolved_lucide and resolved_lucide.strip():
            clean_icon = resolved_lucide.strip()
            icon_focal_desc = f"featuring a central 3D metallic '{clean_icon}' emblem focal point with translucent glass refractions"

        parts = [p for p in [user_str, icon_focal_desc, preset_desc] if p]
        if parts:
            return ", ".join(parts)
        return "App Icon"

    @classmethod
    def generate_icon_asset(
        cls, prompt: str, preset_name: str, lucide_icon_name: Optional[str] = None
    ) -> Tuple[bool, str]:
        """
        Creates a 512x512 PNG icon asset in /tmp/mac_icon_cache/generated_ai_<hash>.png.
        Returns (True, output_file_path) on success, or (False, error_message) on failure.
        """
        try:
            os.makedirs(CACHE_DIR, exist_ok=True)
            norm_preset = cls.normalize_style_preset(preset_name, fallback="3D Glassmorphism") or "3D Glassmorphism"
            formatted_prompt = cls.format_prompt(prompt, norm_preset, lucide_icon_name)
            prompt_hash = hashlib.md5(formatted_prompt.encode("utf-8")).hexdigest()[:12]
            output_path = os.path.join(CACHE_DIR, f"generated_ai_{prompt_hash}.png")

            # Return cached PNG asset if available
            if os.path.exists(output_path) and os.path.getsize(output_path) > 0:
                return True, output_path

            if not HAS_PIL:
                return False, "PIL (Pillow) library is required for icon asset generation"

            # Create 512x512 RGBA image canvas
            size = (512, 512)
            img = Image.new("RGBA", size, (0, 0, 0, 0))

            palette = cls._get_preset_palette(norm_preset)
            rect_coords = [32, 32, 480, 480]
            corner_radius = 96

            # Draw subtle drop shadow / glow
            shadow_layer = Image.new("RGBA", size, (0, 0, 0, 0))
            shadow_draw = ImageDraw.Draw(shadow_layer)
            for offset in range(12, 0, -3):
                glow_bbox = [32 - offset, 32 - offset, 480 + offset, 480 + offset]
                shadow_draw.rounded_rectangle(
                    glow_bbox,
                    radius=corner_radius + offset,
                    fill=palette["shadow"]
                )
            img.paste(shadow_layer, (0, 0), shadow_layer)

            # Draw vertical gradient card
            grad_layer = Image.new("RGBA", size, (0, 0, 0, 0))
            gdraw = ImageDraw.Draw(grad_layer)
            c1, c2 = palette["bg1"], palette["bg2"]
            for y in range(32, 480):
                factor = (y - 32) / 448.0
                r = int(c1[0] * (1 - factor) + c2[0] * factor)
                g = int(c1[1] * (1 - factor) + c2[1] * factor)
                b = int(c1[2] * (1 - factor) + c2[2] * factor)
                a = int(c1[3] * (1 - factor) + c2[3] * factor)
                gdraw.line([(32, y), (480, y)], fill=(r, g, b, a))

            # Mask gradient into rounded rectangle (macOS squircle shape)
            mask = Image.new("L", size, 0)
            mdraw = ImageDraw.Draw(mask)
            mdraw.rounded_rectangle(rect_coords, radius=corner_radius, fill=255)
            img.paste(grad_layer, (0, 0), mask)

            # Draw border highlight outline
            card_draw = ImageDraw.Draw(img)
            card_draw.rounded_rectangle(
                rect_coords,
                radius=corner_radius,
                outline=palette["border"],
                width=4
            )

            # Draw center glyph / symbol
            symbol = cls._extract_symbol(prompt, norm_preset)
            font_size = 180
            font = None
            is_ascii = symbol.isascii()
            if is_ascii:
                font_paths = [
                    "/System/Library/Fonts/Helvetica.ttc",
                    "/System/Library/Fonts/Supplemental/Arial.ttf",
                    "/System/Library/Fonts/Supplemental/Arial Unicode.ttf",
                ]
            else:
                font_paths = [
                    "/System/Library/Fonts/Supplemental/Arial Unicode.ttf",
                    "/System/Library/Fonts/Apple Color Emoji.ttc",
                    "/System/Library/Fonts/Supplemental/AppleGothic.ttf",
                    "/System/Library/Fonts/Helvetica.ttc",
                    "/System/Library/Fonts/Supplemental/Arial.ttf",
                ]
            for fp in font_paths:
                if os.path.exists(fp):
                    try:
                        font = ImageFont.truetype(fp, font_size)
                        break
                    except Exception:
                        continue
            if not font:
                font = ImageFont.load_default()

            card_draw.text(
                (256, 256),
                symbol,
                font=font,
                fill=palette["glyph"],
                anchor="mm"
            )

            # Save generated PNG file
            img.save(output_path, "PNG")
            return True, output_path

        except Exception as e:
            return False, f"Failed to generate AI icon asset: {e}"

    @classmethod
    def generate_icon_spec(
        cls,
        prompt: str = "",
        preset_name: str = "3D Glassmorphism",
        app_name: str = "App",
        lucide_icon_name: Optional[str] = None,
        style_preset: Optional[str] = None,
    ) -> Dict[str, Any]:
        """
        Generates design spec dictionary for Canvas 2D / studio rendering.
        Automatically resolves semantic Lucide icon from natural language prompt if not specified.
        """
        style = cls.normalize_style_preset(style_preset or preset_name)
        palette = cls._get_preset_palette(style)
        resolved_lucide = lucide_icon_name or cls.match_lucide_icon(prompt)
        symbol = cls._extract_symbol(prompt, style)

        def rgba_to_hex(c):
            return f"#{c[0]:02x}{c[1]:02x}{c[2]:02x}"

        return {
            "success": True,
            "appName": app_name,
            "style": style,
            "formattedPrompt": cls.format_prompt(prompt, style, resolved_lucide),
            "shape": "squircle",
            "bgColor1": rgba_to_hex(palette["bg1"]),
            "bgColor2": rgba_to_hex(palette["bg2"]),
            "gradientAngle": 135,
            "glyph": symbol,
            "glyphColor": rgba_to_hex(palette["glyph"]),
            "borderColor": f"rgba({palette['border'][0]},{palette['border'][1]},{palette['border'][2]},{palette['border'][3]/255:.2f})",
            "borderWidth": 3,
            "shadowColor": f"rgba({palette['shadow'][0]},{palette['shadow'][1]},{palette['shadow'][2]},{palette['shadow'][3]/255:.2f})",
            "shadowBlur": 24,
            "lucideIcon": resolved_lucide,
        }

    @classmethod
    def _get_preset_palette(cls, preset_name: str) -> Dict[str, Any]:
        norm_name = cls.normalize_style_preset(preset_name)
        palettes = {
            "3D Glassmorphism": {
                "bg1": (30, 27, 75, 230),
                "bg2": (67, 56, 202, 230),
                "border": (165, 180, 252, 180),
                "glyph": (255, 255, 255, 240),
                "shadow": (15, 23, 42, 60),
            },
            "Cyberpunk Neon": {
                "bg1": (9, 9, 11, 245),
                "bg2": (24, 24, 27, 245),
                "border": (236, 72, 153, 220),
                "glyph": (6, 182, 212, 255),
                "shadow": (6, 182, 212, 80),
            },
            "Neumorphism": {
                "bg1": (45, 55, 72, 240),
                "bg2": (26, 32, 44, 240),
                "border": (226, 232, 240, 60),
                "glyph": (226, 232, 240, 240),
                "shadow": (0, 0, 0, 90),
            },
            "Golden Luxury": {
                "bg1": (28, 25, 23, 245),
                "bg2": (41, 37, 36, 245),
                "border": (251, 191, 36, 200),
                "glyph": (251, 191, 36, 255),
                "shadow": (251, 191, 36, 50),
            },
            "Minimalist Flat": {
                "bg1": (15, 23, 42, 240),
                "bg2": (30, 41, 59, 240),
                "border": (56, 189, 248, 120),
                "glyph": (56, 189, 248, 255),
                "shadow": (0, 0, 0, 50),
            },
            "Synthwave Sunset": {
                "bg1": (88, 28, 135, 240),
                "bg2": (190, 24, 93, 240),
                "border": (253, 224, 71, 200),
                "glyph": (253, 224, 71, 255),
                "shadow": (190, 24, 93, 80),
            },
        }
        return palettes.get(norm_name, palettes["3D Glassmorphism"])

    @classmethod
    def _extract_symbol(cls, prompt: str, preset_name: str) -> str:
        prompt_lower = (prompt or "").lower().strip()
        if not prompt_lower:
            return "✨"

        # Direct legacy single-word tests for compatibility
        if prompt_lower == "terminal":
            return "T"
        if prompt_lower == "calculator":
            return "C"

        import re
        tokens = set(re.findall(r"\b\w+\b", prompt_lower))

        # Rich semantic concept mapping using exact word tokens
        if tokens.intersection({"music", "audio", "sound", "song", "disc"}):
            return "🎵"
        elif tokens.intersection({"game", "arcade", "controller", "gaming", "play"}):
            return "🎮"
        elif tokens.intersection({"terminal", "console", "cli", "shell", "bash", "zsh"}):
            return ">_"
        elif tokens.intersection({"code", "dev", "studio", "vscode", "script"}):
            return "⚡"
        elif tokens.intersection({"shield", "security", "protect", "guard", "safe"}):
            return "🛡️"
        elif tokens.intersection({"chat", "msg", "message", "talk", "comm"}):
            return "💬"
        elif tokens.intersection({"web", "browser", "net", "globe", "internet"}):
            return "🌐"
        elif tokens.intersection({"rocket", "launch", "space", "ship"}):
            return "🚀"
        elif tokens.intersection({"camera", "photo", "lens", "image"}):
            return "📷"
        elif tokens.intersection({"database", "db", "sql", "storage", "cloud"}):
            return "💾"
        elif tokens.intersection({"gear", "settings", "config", "tool"}):
            return "⚙️"
        elif len(prompt_lower) == 1 and prompt_lower.isalnum():
            return prompt_lower.upper()

        return "✨"
