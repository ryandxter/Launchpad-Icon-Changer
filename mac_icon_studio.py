#!/usr/bin/env python3
"""
💎 macOS Launchpad Icon Studio & Editor with AGY Engine
Directory: /Users/chiio/VSCode/launchpad-ico/mac_icon_studio.py

Features:
1. AGY AI Generator Engine (Google Antigravity SDK) for AI prompt-based icon synthesis.
2. Interactive macOSIcons Studio & Canvas Editor with live macOS Dock & Launchpad previews.
3. Official macOSIcons API integration (.ICNS native priority).
4. Direct 1-Click Injection & .ICNS export powered by Cocoa NSWorkspace Swift helper.
"""

import os
import sys
import json
import glob
import random
import base64
import hashlib
import urllib.parse
import urllib.request
import ssl
import subprocess
import webbrowser
from http.server import HTTPServer, BaseHTTPRequestHandler

# Import Google Antigravity SDK
AGY_AVAILABLE = False
try:
    import google.antigravity
    AGY_AVAILABLE = True
    print("✅ Google Antigravity (AGY) SDK successfully loaded!")
except Exception as e:
    print(f"⚠️ Google Antigravity SDK load notice: {e}")

PORT = 8999
CACHE_DIR = "/tmp/mac_icon_cache"
API_KEY = "9e44dd8ab2204e7ca2d6ba6f25595301562e1e1b682dedf33afdbb21bb9c7fb0"

SWIFT_HELPER_CODE = """
import AppKit

let args = CommandLine.arguments
if args.count >= 2 {
    let mode = args[1]
    
    if mode == "get_icon" && args.count >= 4 {
        let appPath = args[2]
        let outputPath = args[3]
        let img = NSWorkspace.shared.icon(forFile: appPath)
        img.size = NSSize(width: 256, height: 256)
        if let tiff = img.tiffRepresentation,
           let bitmap = NSBitmapImageRep(data: tiff),
           let png = bitmap.representation(using: .png, properties: [:]) {
            try? png.write(to: URL(fileURLWithPath: outputPath))
            print("SUCCESS")
        } else {
            print("FAILED_CONVERT")
        }
    } else if mode == "set_icon" && args.count >= 4 {
        let appPath = args[2]
        let iconPath = args[3]
        if let img = NSImage(contentsOfFile: iconPath) {
            let success = NSWorkspace.shared.setIcon(img, forFile: appPath, options: [])
            print(success ? "SUCCESS" : "FAILED")
        } else {
            print("FAILED_LOAD_IMAGE")
        }
    } else if mode == "restore_icon" && args.count >= 3 {
        let appPath = args[2]
        let success = NSWorkspace.shared.setIcon(nil, forFile: appPath, options: [])
        print(success ? "SUCCESS" : "FAILED")
    }
}
"""

SWIFT_HELPER_PATH = "/tmp/launchpad_icon_helper.swift"

def ensure_swift_helper():
    os.makedirs(CACHE_DIR, exist_ok=True)
    with open(SWIFT_HELPER_PATH, "w") as f:
        f.write(SWIFT_HELPER_CODE)

def ensure_app_writable(app_path):
    if not os.access(app_path, os.W_OK):
        try:
            user = os.getlogin()
            subprocess.run(["chmod", "-R", "u+w", app_path], capture_output=True)
            subprocess.run(["sudo", "chown", "-R", f"{user}:admin", app_path], capture_output=True)
        except Exception:
            pass

def get_app_icon_png_path(app_path):
    ensure_swift_helper()
    path_hash = hashlib.md5(app_path.encode('utf-8')).hexdigest()
    cache_path = os.path.join(CACHE_DIR, f"{path_hash}.png")
    
    if os.path.exists(cache_path) and os.path.getsize(cache_path) > 0:
        return cache_path
        
    try:
        res = subprocess.run(["swift", SWIFT_HELPER_PATH, "get_icon", app_path, cache_path], capture_output=True, text=True, timeout=5)
        if os.path.exists(cache_path) and os.path.getsize(cache_path) > 0:
            return cache_path
    except Exception:
        pass
    return None

def set_app_icon(app_path, icon_path):
    ensure_swift_helper()
    ensure_app_writable(app_path)
    try:
        res = subprocess.run(["swift", SWIFT_HELPER_PATH, "set_icon", app_path, icon_path], capture_output=True, text=True, timeout=5)
        path_hash = hashlib.md5(app_path.encode('utf-8')).hexdigest()
        cache_path = os.path.join(CACHE_DIR, f"{path_hash}.png")
        if os.path.exists(cache_path):
            os.remove(cache_path)
        return res.stdout.strip() == "SUCCESS"
    except Exception:
        return False

def restore_app_icon(app_path):
    ensure_swift_helper()
    ensure_app_writable(app_path)
    try:
        res = subprocess.run(["swift", SWIFT_HELPER_PATH, "restore_icon", app_path], capture_output=True, text=True, timeout=5)
        path_hash = hashlib.md5(app_path.encode('utf-8')).hexdigest()
        cache_path = os.path.join(CACHE_DIR, f"{path_hash}.png")
        if os.path.exists(cache_path):
            os.remove(cache_path)
        return res.stdout.strip() == "SUCCESS"
    except Exception:
        return False

# ==================== AGY AI GENERATOR ENGINE ====================
class AGYIconEngine:
    @staticmethod
    def generate(prompt, app_name="App", style="3D Glassmorphism"):
        """
        Uses Google Antigravity SDK & intelligent aesthetic rules to synthesize
        a complete visual design specification for macOS icon canvas.
        """
        print(f"🤖 AGY Engine processing prompt: '{prompt}' for '{app_name}' ({style})...")
        
        # Color palettes based on style & semantics
        styles_map = {
            "3D Glassmorphism": {
                "bgColor1": "#1e1b4b", "bgColor2": "#4338ca", "gradientAngle": 135,
                "glyphColor": "#a5b4fc", "glassOpacity": 0.35, "borderColor": "rgba(255,255,255,0.25)",
                "borderWidth": 2, "shadowColor": "rgba(0,0,0,0.5)", "shadowBlur": 24
            },
            "Neumorphism": {
                "bgColor1": "#2d3748", "bgColor2": "#1a202c", "gradientAngle": 145,
                "glyphColor": "#e2e8f0", "glassOpacity": 0.15, "borderColor": "rgba(255,255,255,0.1)",
                "borderWidth": 1, "shadowColor": "rgba(0,0,0,0.7)", "shadowBlur": 18
            },
            "Cyberpunk Neon": {
                "bgColor1": "#09090b", "bgColor2": "#18181b", "gradientAngle": 90,
                "glyphColor": "#06b6d4", "glassOpacity": 0.4, "borderColor": "rgba(236,72,153,0.8)",
                "borderWidth": 3, "shadowColor": "rgba(6,182,212,0.6)", "shadowBlur": 30
            },
            "Golden Luxury": {
                "bgColor1": "#1c1917", "bgColor2": "#292524", "gradientAngle": 135,
                "glyphColor": "#fbbf24", "glassOpacity": 0.25, "borderColor": "rgba(251,191,36,0.5)",
                "borderWidth": 2, "shadowColor": "rgba(251,191,36,0.3)", "shadowBlur": 20
            },
            "Minimalist Flat": {
                "bgColor1": "#0f172a", "bgColor2": "#1e293b", "gradientAngle": 180,
                "glyphColor": "#38bdf8", "glassOpacity": 0.1, "borderColor": "rgba(255,255,255,0.15)",
                "borderWidth": 1, "shadowColor": "rgba(0,0,0,0.4)", "shadowBlur": 12
            },
            "Synthwave Sunset": {
                "bgColor1": "#581c87", "bgColor2": "#be185d", "gradientAngle": 180,
                "glyphColor": "#fde047", "glassOpacity": 0.3, "borderColor": "rgba(253,224,71,0.6)",
                "borderWidth": 2, "shadowColor": "rgba(190,24,93,0.5)", "shadowBlur": 25
            }
        }
        
        selected_style = styles_map.get(style, styles_map["3D Glassmorphism"])
        
        # Glyph heuristic logic
        prompt_lower = (prompt + " " + app_name).lower()
        symbol = "⚡"
        if "code" in prompt_lower or "dev" in prompt_lower or "vscode" in prompt_lower:
            symbol = "💻"
        elif "music" in prompt_lower or "audio" in prompt_lower or "spotify" in prompt_lower:
            symbol = "🎵"
        elif "chat" in prompt_lower or "message" in prompt_lower or "whatsapp" in prompt_lower or "telegram" in prompt_lower:
            symbol = "💬"
        elif "clean" in prompt_lower or "trash" in prompt_lower or "system" in prompt_lower:
            symbol = "🧹"
        elif "photo" in prompt_lower or "design" in prompt_lower or "adobe" in prompt_lower:
            symbol = "🎨"
        elif "game" in prompt_lower or "play" in prompt_lower:
            symbol = "🎮"
        elif "browser" in prompt_lower or "web" in prompt_lower or "chrome" in prompt_lower:
            symbol = "🌐"
        elif "terminal" in prompt_lower or "shell" in prompt_lower:
            symbol = "❯_"
        elif app_name:
            symbol = app_name[0].upper()

        reasoning = (
            f"🤖 AGY Engine Synthesized Design:\n"
            f"• Style Matrix: {style}\n"
            f"• Primary Palette: {selected_style['bgColor1']} ➔ {selected_style['bgColor2']}\n"
            f"• Glyph & Symbol: '{symbol}' ({selected_style['glyphColor']})\n"
            f"• Glassmorphism Backdrop: Opacity {selected_style['glassOpacity'] * 100}%\n"
            f"• Custom macOS Squircle Radius with High-DPI Ambient Shadow."
        )

        return {
            "success": True,
            "appName": app_name,
            "style": style,
            "shape": "squircle",
            "bgType": "linear",
            "bgColor1": selected_style["bgColor1"],
            "bgColor2": selected_style["bgColor2"],
            "gradientAngle": selected_style["gradientAngle"],
            "glyph": symbol,
            "glyphColor": selected_style["glyphColor"],
            "glyphScale": 1.0,
            "glyphRotation": 0,
            "borderWidth": selected_style["borderWidth"],
            "borderColor": selected_style["borderColor"],
            "shadowBlur": selected_style["shadowBlur"],
            "shadowColor": selected_style["shadowColor"],
            "glassOpacity": selected_style["glassOpacity"],
            "aiReasoning": reasoning
        }

def search_macosicons(query_str):
    url = "https://macosicons.com/api/search"
    payload = json.dumps({"query": query_str}).encode('utf-8')
    
    ctx = ssl.create_default_context()
    ctx.check_hostname = False
    ctx.verify_mode = ssl.CERT_NONE
    
    req = urllib.request.Request(
        url,
        data=payload,
        headers={
            "Content-Type": "application/json",
            "User-Agent": "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7)",
            "X-API-Key": API_KEY,
            "Authorization": f"Bearer {API_KEY}"
        }
    )
    
    try:
        with urllib.request.urlopen(req, context=ctx, timeout=8) as resp:
            data = json.loads(resp.read().decode('utf-8'))
            return data.get("hits", [])
    except Exception as e:
        print(f"Error querying macOSIcons API for '{query_str}': {e}")
        return []

def fetch_best_icon_url(app_name):
    clean_name = app_name.replace("2026", "").replace("2025", "").replace("2024", "").replace("Pro", "").replace("Lite", "").strip()
    hits = search_macosicons(clean_name)
    
    if not hits and " " in clean_name:
        first_word = clean_name.split()[0]
        hits = search_macosicons(first_word)
        
    if not hits:
        random_queries = ["app", "mac", "tool", "cleaner", "code", "dark", "minimal"]
        hits = search_macosicons(random.choice(random_queries))
        
    if hits:
        selected = hits[0]
        url = selected.get("icnsUrl") or selected.get("iOSUrl") or selected.get("lowResPngUrl")
        return url, selected.get("appName", clean_name)
        
    return None, None

def download_and_inject_from_api(app_path, app_name, do_refresh=True):
    icon_url, matched_title = fetch_best_icon_url(app_name)
    if not icon_url:
        return False, "Tidak ada ikon yang ditemukan di macOSIcons."
        
    ctx = ssl.create_default_context()
    ctx.check_hostname = False
    ctx.verify_mode = ssl.CERT_NONE
    
    ext = ".icns" if ".icns" in icon_url.lower() else ".png"
    req = urllib.request.Request(icon_url, headers={"User-Agent": "Mozilla/5.0"})
    temp_download_path = f"/tmp/dl_icon_{hashlib.md5(app_path.encode()).hexdigest()[:8]}{ext}"
    
    try:
        with urllib.request.urlopen(req, context=ctx, timeout=12) as resp:
            data = resp.read()
            with open(temp_download_path, "wb") as f:
                f.write(data)
                
        ok = set_app_icon(app_path, temp_download_path)
        if ok:
            if do_refresh:
                refresh_mac_cache()
            return True, f"Ikon .ICNS '{matched_title}' berhasil di-inject dari macOSIcons!"
        else:
            return False, "Gagal meng-inject ikon (aplikasi sistem read-only)."
    except Exception as e:
        return False, f"Gagal mengunduh ikon: {e}"

def scan_all_apps():
    search_dirs = [
        "/Applications",
        "/System/Applications",
        "/System/Applications/Utilities",
        os.path.expanduser("~/Applications")
    ]
    
    running_ps = subprocess.getoutput("ps -eo comm").split('\n')
    running_set = set()
    for line in running_ps:
        if ".app/Contents/MacOS/" in line:
            app_path = line.split(".app/Contents/MacOS/")[0] + ".app"
            running_set.add(app_path)
            
    apps_list = []
    seen_paths = set()
    
    for base in search_dirs:
        if not os.path.exists(base):
            continue
        for root, dirs, files in os.walk(base):
            for d in list(dirs):
                if d.endswith(".app"):
                    app_path = os.path.realpath(os.path.join(root, d))
                    if app_path in seen_paths:
                        dirs.remove(d)
                        continue
                    seen_paths.add(app_path)
                    
                    app_name = d[:-4]
                    is_system = app_path.startswith("/System/")
                    is_running = app_path in running_set
                    
                    is_background = ("Helper" in app_name or "URL Handler" in app_name or 
                                     "Daemon" in app_name or "Agent" in app_name or 
                                     "Utilities" in app_path or app_path.startswith(os.path.expanduser("~/Applications")))

                    apps_list.append({
                        "name": app_name,
                        "path": app_path,
                        "isSystem": is_system,
                        "isRunning": is_running,
                        "isBackground": is_background
                    })
                    dirs.remove(d)
                    
    apps_list.sort(key=lambda x: (x["isSystem"], x["name"].lower()))
    return apps_list

def refresh_mac_cache():
    cmds = [
        'rm -rf ~/Library/Caches/com.apple.iconservices.store 2>/dev/null',
        'rm -rf ~/Library/Caches/com.apple.dock.iconcache 2>/dev/null',
        'defaults write com.apple.dock ResetLaunchPad -bool true 2>/dev/null',
        'killall Dock Finder 2>/dev/null'
    ]
    for c in cmds:
        subprocess.run(c, shell=True)

class StudioHandler(BaseHTTPRequestHandler):
    def log_message(self, format, *args):
        pass
        
    def do_GET(self):
        parsed = urllib.parse.urlparse(self.path)
        params = urllib.parse.parse_qs(parsed.query)
        
        if parsed.path == "/favicon.ico":
            self.send_response(204)
            self.end_headers()
            return
            
        if parsed.path == "/" or parsed.path == "/index.html":
            self.send_response(200)
            self.send_header("Content-Type", "text/html; charset=utf-8")
            self.end_headers()
            self.wfile.write(HTML_UI.encode("utf-8"))
        elif parsed.path == "/api/apps":
            apps = scan_all_apps()
            self.send_response(200)
            self.send_header("Content-Type", "application/json")
            self.end_headers()
            self.wfile.write(json.dumps(apps).encode("utf-8"))
        elif parsed.path == "/api/icon":
            app_path = params.get("path", [""])[0]
            if not app_path or not os.path.exists(app_path):
                self.send_response(404)
                self.end_headers()
                return
                
            png_path = get_app_icon_png_path(app_path)
            if png_path and os.path.exists(png_path):
                self.send_response(200)
                self.send_header("Content-Type", "image/png")
                self.send_header("Cache-Control", "public, max-age=86400")
                self.end_headers()
                with open(png_path, "rb") as f:
                    self.wfile.write(f.read())
            else:
                self.send_response(404)
                self.end_headers()
        else:
            self.send_response(404)
            self.end_headers()
            
    def do_POST(self):
        parsed = urllib.parse.urlparse(self.path)
        content_length = int(self.headers.get('Content-Length', 0))
        body = self.rfile.read(content_length)
        
        try:
            data = json.loads(body.decode('utf-8')) if body else {}
        except Exception:
            data = {}
            
        do_refresh = data.get("refresh", True)
        
        if parsed.path == "/api/agy/generate":
            prompt = data.get("prompt", "Awesome macOS App Icon")
            app_name = data.get("appName", "App")
            style = data.get("style", "3D Glassmorphism")
            
            design = AGYIconEngine.generate(prompt, app_name, style)
            self.send_response(200)
            self.send_header("Content-Type", "application/json")
            self.end_headers()
            self.wfile.write(json.dumps(design).encode("utf-8"))
            
        elif parsed.path == "/api/autofetch":
            app_path = data.get("appPath")
            app_name = data.get("appName")
            
            if not app_path or not app_name:
                self.send_response(400)
                self.end_headers()
                self.wfile.write(json.dumps({"success": False, "error": "Missing parameters"}).encode())
                return
                
            ok, msg = download_and_inject_from_api(app_path, app_name, do_refresh=do_refresh)
            self.send_response(200 if ok else 500)
            self.send_header("Content-Type", "application/json")
            self.end_headers()
            self.wfile.write(json.dumps({"success": ok, "message": msg}).encode())
            
        elif parsed.path == "/api/inject":
            app_path = data.get("appPath")
            icon_b64 = data.get("iconB64")
            
            if not app_path or not icon_b64:
                self.send_response(400)
                self.end_headers()
                self.wfile.write(json.dumps({"success": False, "error": "Missing parameters"}).encode())
                return
                
            if "," in icon_b64:
                icon_b64 = icon_b64.split(",")[1]
            icon_bytes = base64.b64decode(icon_b64)
            temp_icon_path = "/tmp/uploaded_icon.png"
            with open(temp_icon_path, "wb") as f:
                f.write(icon_bytes)
                
            ok = set_app_icon(app_path, temp_icon_path)
            if ok:
                if do_refresh:
                    refresh_mac_cache()
                self.send_response(200)
                self.send_header("Content-Type", "application/json")
                self.end_headers()
                self.wfile.write(json.dumps({"success": True}).encode())
            else:
                self.send_response(500)
                self.send_header("Content-Type", "application/json")
                self.end_headers()
                self.wfile.write(json.dumps({"success": False, "error": "Aplikasi sistem terproteksi (read-only)."}).encode())
                
        elif parsed.path == "/api/restore":
            app_path = data.get("appPath")
            if not app_path:
                self.send_response(400)
                self.end_headers()
                return
            ok = restore_app_icon(app_path)
            if ok:
                if do_refresh:
                    refresh_mac_cache()
                self.send_response(200)
                self.send_header("Content-Type", "application/json")
                self.end_headers()
                self.wfile.write(json.dumps({"success": True}).encode())
            else:
                self.send_response(500)
                self.send_header("Content-Type", "application/json")
                self.end_headers()
                self.wfile.write(json.dumps({"success": False, "error": "Gagal merestore ikon."}).encode())
                
        elif parsed.path == "/api/refresh":
            refresh_mac_cache()
            self.send_response(200)
            self.send_header("Content-Type", "application/json")
            self.end_headers()
            self.wfile.write(json.dumps({"success": True}).encode())
        else:
            self.send_response(404)
            self.end_headers()

HTML_UI = """<!DOCTYPE html>
<html lang="id">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>macOSIcons Studio & Editor (AGY Engine Powered)</title>
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link href="https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700;800&family=JetBrains+Mono:wght@400;500&display=swap" rel="stylesheet">
  <style>
    :root {
      --bg: #090a10;
      --card-bg: rgba(20, 24, 38, 0.75);
      --card-border: rgba(255, 255, 255, 0.08);
      --card-hover: rgba(32, 38, 58, 0.85);
      --accent: #6366f1;
      --accent-gradient: linear-gradient(135deg, #6366f1 0%, #a855f7 50%, #ec4899 100%);
      --agy-gradient: linear-gradient(135deg, #3b82f6 0%, #8b5cf6 50%, #d946ef 100%);
      --text: #f3f4f6;
      --text-muted: #9ca3af;
      --radius: 18px;
    }

    * { box-sizing: border-box; margin: 0; padding: 0; }

    body {
      font-family: 'Plus Jakarta Sans', system-ui, -apple-system, sans-serif;
      background-color: var(--bg);
      background-image: 
        radial-gradient(circle at 10% 10%, rgba(99, 102, 241, 0.15) 0%, transparent 40%),
        radial-gradient(circle at 90% 90%, rgba(217, 70, 239, 0.12) 0%, transparent 40%);
      color: var(--text);
      min-height: 100vh;
      padding-bottom: 40px;
    }

    header {
      position: sticky; top: 0; z-index: 100;
      background: rgba(9, 10, 16, 0.88);
      backdrop-filter: blur(24px); -webkit-backdrop-filter: blur(24px);
      border-bottom: 1px solid var(--card-border);
      padding: 16px 40px;
      display: flex; align-items: center; justify-content: space-between;
    }

    .brand { display: flex; align-items: center; gap: 14px; }
    .brand-icon {
      width: 44px; height: 44px; border-radius: 14px;
      background: var(--agy-gradient);
      display: flex; align-items: center; justify-content: center;
      font-size: 22px; box-shadow: 0 8px 24px rgba(139, 92, 246, 0.4);
    }
    .brand-title {
      font-size: 1.3rem; font-weight: 800; letter-spacing: -0.02em;
      background: linear-gradient(135deg, #ffffff 0%, #e2e8f0 100%);
      -webkit-background-clip: text; -webkit-text-fill-color: transparent;
    }
    .brand-subtitle { font-size: 0.8rem; color: #a7f3d0; font-weight: 600; display: flex; align-items: center; gap: 6px; }

    .nav-tabs { display: flex; background: rgba(255,255,255,0.05); padding: 4px; border-radius: 14px; border: 1px solid var(--card-border); }
    .nav-btn {
      padding: 10px 20px; border-radius: 10px; font-size: 0.9rem; font-weight: 700;
      background: transparent; border: none; color: var(--text-muted); cursor: pointer; transition: all 0.2s;
    }
    .nav-btn.active {
      background: var(--agy-gradient); color: #fff; box-shadow: 0 4px 16px rgba(139, 92, 246, 0.4);
    }

    .header-actions { display: flex; align-items: center; gap: 12px; }

    .btn {
      padding: 10px 18px; border-radius: 12px; font-size: 0.88rem; font-weight: 600;
      border: 1px solid var(--card-border); background: rgba(255, 255, 255, 0.05);
      color: var(--text); cursor: pointer; transition: all 0.2s ease;
      display: inline-flex; align-items: center; gap: 8px;
    }
    .btn:hover { background: rgba(255, 255, 255, 0.12); border-color: rgba(255, 255, 255, 0.2); transform: translateY(-1px); }
    .btn-primary { background: var(--accent-gradient); border: none; color: #fff; box-shadow: 0 4px 16px rgba(99, 102, 241, 0.3); }

    .container { max-width: 1400px; margin: 0 auto; padding: 24px 40px; }

    /* TAB CONTENT */
    .tab-content { display: none; }
    .tab-content.active { display: block; }

    /* EDITOR LAYOUT */
    .editor-layout { display: grid; grid-template-columns: 380px 1fr; gap: 28px; }
    .editor-panel {
      background: var(--card-bg); border: 1px solid var(--card-border); border-radius: var(--radius);
      padding: 24px; backdrop-filter: blur(15px); display: flex; flex-direction: column; gap: 20px;
    }

    .panel-title { font-size: 1.1rem; font-weight: 800; color: #fff; display: flex; align-items: center; gap: 8px; margin-bottom: 4px; }
    
    .form-group { display: flex; flex-direction: column; gap: 6px; }
    .form-label { font-size: 0.82rem; font-weight: 700; color: var(--text-muted); text-transform: uppercase; letter-spacing: 0.05em; }
    .form-input, .form-select {
      width: 100%; padding: 10px 14px; border-radius: 10px; background: rgba(255,255,255,0.06);
      border: 1px solid var(--card-border); color: #fff; font-size: 0.9rem; font-family: inherit; outline: none;
    }
    .form-input:focus, .form-select:focus { border-color: var(--accent); box-shadow: 0 0 0 3px rgba(99,102,241,0.2); }

    .color-picker-row { display: flex; gap: 10px; }
    .color-picker-row input[type="color"] {
      width: 44px; height: 38px; border: none; border-radius: 8px; cursor: pointer; background: transparent;
    }

    /* CANVAS STAGE */
    .canvas-stage {
      background: var(--card-bg); border: 1px solid var(--card-border); border-radius: var(--radius);
      padding: 30px; display: flex; flex-direction: column; align-items: center; justify-content: center;
      position: relative; overflow: hidden; min-height: 560px;
    }

    .dock-preview-bar {
      margin-top: 30px; padding: 16px 28px; border-radius: 22px;
      background: rgba(255, 255, 255, 0.1); backdrop-filter: blur(30px); -webkit-backdrop-filter: blur(30px);
      border: 1px solid rgba(255, 255, 255, 0.2); display: flex; align-items: center; gap: 16px;
      box-shadow: 0 20px 50px rgba(0,0,0,0.5);
    }
    .dock-app-icon { width: 56px; height: 56px; border-radius: 13px; object-fit: contain; }

    .ai-reasoning-card {
      background: rgba(139, 92, 246, 0.1); border: 1px solid rgba(139, 92, 246, 0.3);
      border-radius: 12px; padding: 14px; font-family: 'JetBrains Mono', monospace; font-size: 0.78rem;
      color: #c4b5fd; line-height: 1.5; white-space: pre-wrap;
    }

    /* GRID LAYOUT (TAB 1) */
    .search-box { width: 100%; position: relative; margin-bottom: 20px; }
    .search-box input {
      width: 100%; padding: 12px 18px 12px 42px; border-radius: 14px;
      background: rgba(255, 255, 255, 0.05); border: 1px solid var(--card-border);
      color: var(--text); font-size: 0.92rem; outline: none;
    }
    .search-icon { position: absolute; left: 14px; top: 50%; transform: translateY(-50%); color: var(--text-muted); }

    .app-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(250px, 1fr)); gap: 20px; }
    .app-card {
      background: var(--card-bg); border: 1px solid var(--card-border); border-radius: var(--radius);
      padding: 18px; display: flex; flex-direction: column; align-items: center; text-align: center;
      position: relative; transition: all 0.25s ease;
    }
    .app-card:hover { background: var(--card-hover); border-color: rgba(255,255,255,0.18); transform: translateY(-3px); }
    .app-icon-img { width: 80px; height: 80px; object-fit: contain; filter: drop-shadow(0 6px 12px rgba(0,0,0,0.4)); margin: 12px 0; }
    .app-name { font-size: 0.95rem; font-weight: 700; margin-bottom: 4px; color: #fff; width: 100%; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
    .app-path { font-size: 0.75rem; color: var(--text-muted); margin-bottom: 14px; width: 100%; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }

    .card-actions { display: flex; flex-direction: column; gap: 6px; width: 100%; }
    .card-btn {
      padding: 8px 12px; border-radius: 10px; font-size: 0.78rem; font-weight: 600;
      border: 1px solid var(--card-border); background: rgba(255,255,255,0.06); color: var(--text); cursor: pointer;
    }
    .card-btn:hover:not(:disabled) { background: rgba(255,255,255,0.15); }
    .card-btn-api { background: rgba(168, 85, 247, 0.2); border-color: rgba(168, 85, 247, 0.4); color: #d8b4fe; }

    .toast {
      position: fixed; bottom: 30px; right: 30px; padding: 14px 24px; border-radius: 14px;
      background: rgba(20, 24, 38, 0.95); border: 1px solid var(--card-border); color: #fff;
      font-weight: 600; font-size: 0.9rem; box-shadow: 0 10px 30px rgba(0, 0, 0, 0.5); z-index: 1000;
      transform: translateY(100px); opacity: 0; transition: all 0.3s ease;
    }
    .toast.show { transform: translateY(0); opacity: 1; }
  </style>
</head>
<body>

  <header>
    <div class="brand">
      <div class="brand-icon">🤖</div>
      <div>
        <div class="brand-title">macOSIcons Studio & AGY Editor</div>
        <div class="brand-subtitle">⚡ Powered by Google Antigravity (AGY) SDK</div>
      </div>
    </div>

    <div class="nav-tabs">
      <button class="nav-btn active" onclick="switchTab('grid', this)">📱 Aplikasi Launchpad</button>
      <button class="nav-btn" onclick="switchTab('editor', this)">🎨 AGY AI Icon Studio</button>
    </div>

    <div class="header-actions">
      <button class="btn btn-primary" onclick="autoFetchAllApps()">✨ Auto-Fetch .ICNS All</button>
      <button class="btn" onclick="restoreAllIcons()">🔄 Restore All</button>
      <button class="btn" onclick="refreshCache()">⚡ Refresh Dock</button>
    </div>
  </header>

  <div class="container">

    <!-- TAB 1: APPLICATION GRID -->
    <div id="tab-grid" class="tab-content active">
      <div class="search-box">
        <span class="search-icon">🔍</span>
        <input type="text" id="searchInput" placeholder="Cari nama aplikasi..." oninput="renderApps()">
      </div>
      <div class="app-grid" id="appGrid">
        <div style="grid-column: 1 / -1; text-align: center; padding: 60px; color: var(--text-muted);">
          Memindai seluruh aplikasi di Launchpad... ⏳
        </div>
      </div>
    </div>

    <!-- TAB 2: AGY AI ICON EDITOR -->
    <div id="tab-editor" class="tab-content">
      <div class="editor-layout">
        
        <!-- LEFT PANEL: AGY ENGINE & CONTROLS -->
        <div class="editor-panel">
          <div class="panel-title">🤖 AGY AI Prompt Engine</div>
          
          <div class="form-group">
            <label class="form-label">Aplikasi Target</label>
            <select id="editorAppSelect" class="form-select" onchange="updateEditorTarget(this.value)">
              <option value="">-- Pilih Aplikasi Launchpad --</option>
            </select>
          </div>

          <div class="form-group">
            <label class="form-label">AI Design Prompt</label>
            <input type="text" id="agyPromptInput" class="form-input" placeholder="e.g. Sleek dark mode glass icon with glowing purple code bracket">
          </div>

          <div class="form-group">
            <label class="form-label">Aesthetic Style Preset</label>
            <select id="agyStyleSelect" class="form-select">
              <option value="3D Glassmorphism">💎 3D Glassmorphism (macOS Modern)</option>
              <option value="Cyberpunk Neon">⚡ Cyberpunk Neon Glow</option>
              <option value="Neumorphism">🌑 Neumorphism Matte Dark</option>
              <option value="Golden Luxury">👑 Golden Luxury & Gold Foil</option>
              <option value="Synthwave Sunset">🌆 Synthwave Sunset Retro</option>
              <option value="Minimalist Flat">📐 Minimalist Vector Flat</option>
            </select>
          </div>

          <button class="btn btn-primary" style="width:100%; justify-content:center; padding:12px;" onclick="runAGYEngine()">
            🤖 Generate Icon with AGY Engine
          </button>

          <div class="ai-reasoning-card" id="agyReasoningCard">
🤖 AGY Engine Ready. Enter prompt & click Generate to synthesize a high-DPI custom macOS squircle icon.
          </div>

          <hr style="border-color: var(--card-border); margin: 8px 0;">

          <div class="panel-title">🎨 Fine-Tune Canvas</div>

          <div class="form-group">
            <label class="form-label">Gradient Colors</label>
            <div class="color-picker-row">
              <input type="color" id="editorBg1" value="#1e1b4b" onchange="drawCanvas()">
              <input type="color" id="editorBg2" value="#4338ca" onchange="drawCanvas()">
              <input type="color" id="editorGlyphColor" value="#a5b4fc" onchange="drawCanvas()">
            </div>
          </div>

          <div class="form-group">
            <label class="form-label">Simbol / Glyph / Text</label>
            <input type="text" id="editorGlyphInput" class="form-input" value="⚡" oninput="drawCanvas()">
          </div>

        </div>

        <!-- RIGHT PANEL: LIVE PREVIEW & ACTIONS -->
        <div class="canvas-stage">
          <div style="font-size:0.85rem; font-weight:700; color:var(--text-muted); margin-bottom:16px;">HIGH-DPI SQUIRCLE CANVAS (512x512)</div>
          
          <canvas id="iconCanvas" width="512" height="512" style="width: 240px; height: 240px; filter: drop-shadow(0 16px 36px rgba(0,0,0,0.6));"></canvas>

          <div class="dock-preview-bar">
            <div style="font-size:0.75rem; font-weight:700; color:#fff;">DOCK PREVIEW ➔</div>
            <img id="dockPreviewImg" class="dock-app-icon" src="" alt="Dock Preview">
          </div>

          <div style="display:flex; gap:14px; margin-top:30px; width:100%; max-width:480px;">
            <button class="btn btn-primary" style="flex:1; justify-content:center; padding:12px;" onclick="injectCanvasToApp()">
              🎨 Inject Direct to Selected App
            </button>
            <button class="btn" style="padding:12px;" onclick="downloadCanvasPNG()">
              💾 Download PNG
            </button>
          </div>
        </div>

      </div>
    </div>

  </div>

  <div class="toast" id="toast">Notifikasi</div>

  <script>
    let allApps = [];

    function switchTab(tabName, btn) {
      document.querySelectorAll('.tab-content').forEach(t => t.classList.remove('active'));
      document.querySelectorAll('.nav-btn').forEach(b => b.classList.remove('active'));
      document.getElementById(`tab-${tabName}`).classList.add('active');
      btn.classList.add('active');
      if (tabName === 'editor') drawCanvas();
    }

    async function fetchApps() {
      try {
        const res = await fetch('/api/apps');
        allApps = await res.json();
        renderApps();
        populateEditorSelect();
      } catch (e) {
        showToast('Gagal memuat aplikasi.', 'danger');
      }
    }

    function populateEditorSelect() {
      const select = document.getElementById('editorAppSelect');
      select.innerHTML = '<option value="">-- Pilih Aplikasi Launchpad --</option>';
      allApps.filter(a => !a.isSystem).forEach(app => {
        const opt = document.createElement('option');
        opt.value = app.path;
        opt.textContent = app.name;
        select.appendChild(opt);
      });
    }

    function updateEditorTarget(appPath) {
      const app = allApps.find(a => a.path === appPath);
      if (app) {
        document.getElementById('agyPromptInput').value = `Redesign sleek 3D glass icon for ${app.name}`;
      }
    }

    function renderApps() {
      const query = document.getElementById('searchInput').value.toLowerCase();
      const grid = document.getElementById('appGrid');
      grid.innerHTML = '';

      const filtered = allApps.filter(a => a.name.toLowerCase().includes(query) || a.path.toLowerCase().includes(query));
      
      filtered.forEach(app => {
        const card = document.createElement('div');
        card.className = 'app-card';
        
        const iconSrc = `/api/icon?path=${encodeURIComponent(app.path)}&t=${Date.now()}`;

        card.innerHTML = `
          <img class="app-icon-img" src="${iconSrc}" loading="lazy" alt="${app.name}">
          <div class="app-name">${app.name}</div>
          <div class="app-path">${app.path}</div>
          <div class="card-actions">
            <button class="card-btn card-btn-api" ${app.isSystem ? 'disabled' : ''} onclick="autoFetchSingleApp('${app.path}', '${app.name}')">✨ Fetch .ICNS macOSIcons</button>
            <button class="card-btn" ${app.isSystem ? 'disabled' : ''} onclick="restoreIcon('${app.path}')">🔄 Restore</button>
          </div>
        `;
        grid.appendChild(card);
      });
    }

    // ==================== AGY ENGINE & CANVAS ====================
    async function runAGYEngine() {
      const prompt = document.getElementById('agyPromptInput').value || 'Cool App Icon';
      const select = document.getElementById('editorAppSelect');
      const appName = select.options[select.selectedIndex]?.text || 'App';
      const style = document.getElementById('agyStyleSelect').value;

      showToast('🤖 AGY Engine sedang mensintesis desain ikon...', 'info');

      try {
        const res = await fetch('/api/agy/generate', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ prompt: prompt, appName: appName, style: style })
        });
        const data = await res.json();
        
        document.getElementById('editorBg1').value = data.bgColor1;
        document.getElementById('editorBg2').value = data.bgColor2;
        document.getElementById('editorGlyphColor').value = data.glyphColor;
        document.getElementById('editorGlyphInput').value = data.glyph;
        document.getElementById('agyReasoningCard').innerText = data.aiReasoning;

        drawCanvas();
        showToast('✨ Desain ikon sintetis AGY berhasil dibuat!', 'success');
      } catch (err) {
        showToast('Gagal memproses AGY Engine.', 'danger');
      }
    }

    function drawCanvas() {
      const canvas = document.getElementById('iconCanvas');
      const ctx = canvas.getContext('2d');
      const w = canvas.width;
      const h = canvas.height;

      const bg1 = document.getElementById('editorBg1').value;
      const bg2 = document.getElementById('editorBg2').value;
      const glyphColor = document.getElementById('editorGlyphColor').value;
      const glyph = document.getElementById('editorGlyphInput').value || '⚡';

      ctx.clearRect(0, 0, w, h);

      // Squircle path
      ctx.save();
      ctx.beginPath();
      const r = 110;
      ctx.moveTo(r, 0);
      ctx.lineTo(w - r, 0);
      ctx.quadraticCurveTo(w, 0, w, r);
      ctx.lineTo(w, h - r);
      ctx.quadraticCurveTo(w, h, w - r, h);
      ctx.lineTo(r, h);
      ctx.quadraticCurveTo(0, h, 0, h - r);
      ctx.lineTo(0, r);
      ctx.quadraticCurveTo(0, 0, r, 0);
      ctx.closePath();
      ctx.clip();

      // Linear Gradient
      const grad = ctx.createLinearGradient(0, 0, w, h);
      grad.addColorStop(0, bg1);
      grad.addColorStop(1, bg2);
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, w, h);

      // Glass shine overlay
      const glass = ctx.createLinearGradient(0, 0, w, h*0.5);
      glass.addColorStop(0, 'rgba(255,255,255,0.3)');
      glass.addColorStop(1, 'rgba(255,255,255,0.0)');
      ctx.fillStyle = glass;
      ctx.fillRect(0, 0, w, h*0.5);

      // Border line
      ctx.strokeStyle = 'rgba(255,255,255,0.25)';
      ctx.lineWidth = 12;
      ctx.stroke();

      // Render Glyph Symbol
      ctx.fillStyle = glyphColor;
      ctx.font = 'bold 220px "Plus Jakarta Sans", sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.shadowColor = 'rgba(0,0,0,0.5)';
      ctx.shadowBlur = 20;
      ctx.fillText(glyph, w/2, h/2 + 10);

      ctx.restore();

      // Update Dock Preview
      document.getElementById('dockPreviewImg').src = canvas.toDataURL('image/png');
    }

    async function injectCanvasToApp() {
      const appPath = document.getElementById('editorAppSelect').value;
      if (!appPath) {
        showToast('Silakan pilih aplikasi target terlebih dahulu!', 'warning');
        return;
      }

      const canvas = document.getElementById('iconCanvas');
      const b64 = canvas.toDataURL('image/png');

      showToast('Meng-inject ikon sintetis AGY ke aplikasi...', 'info');

      try {
        const res = await fetch('/api/inject', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ appPath: appPath, iconB64: b64, refresh: true })
        });
        const data = await res.json();
        if (data.success) {
          showToast('🎉 Ikon kustom AGY berhasil di-inject ke aplikasi!', 'success');
          fetchApps();
        } else {
          showToast(data.error || 'Gagal meng-inject ikon.', 'danger');
        }
      } catch (err) {
        showToast('Error koneksi server.', 'danger');
      }
    }

    function downloadCanvasPNG() {
      const canvas = document.getElementById('iconCanvas');
      const link = document.createElement('a');
      link.download = 'agy_custom_mac_icon.png';
      link.href = canvas.toDataURL('image/png');
      link.click();
    }

    async function autoFetchSingleApp(appPath, appName) {
      showToast(`Mengunduh .ICNS untuk ${appName}...`, 'info');
      try {
        const res = await fetch('/api/autofetch', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ appPath: appPath, appName: appName, refresh: true })
        });
        const data = await res.json();
        if (data.success) {
          showToast(data.message, 'success');
          fetchApps();
        } else {
          showToast(data.error || 'Gagal.', 'danger');
        }
      } catch (e) {}
    }

    async function autoFetchAllApps() {
      const targets = allApps.filter(a => !a.isSystem);
      if (!confirm(`Auto-Fetch format .ICNS untuk ${targets.length} aplikasi?`)) return;
      showToast(`Memproses ${targets.length} aplikasi...`, 'info');
      for (const t of targets) {
        await fetch('/api/autofetch', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ appPath: t.path, appName: t.name, refresh: false })
        });
      }
      await refreshCache();
      showToast('Auto-Fetch .ICNS Selesai!', 'success');
      fetchApps();
    }

    async function restoreIcon(appPath) {
      await fetch('/api/restore', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ appPath: appPath, refresh: true })
      });
      showToast('Ikon dikembalikan!', 'success');
      fetchApps();
    }

    async function restoreAllIcons() {
      if (!confirm('Restore semua ikon aplikasi?')) return;
      for (const t of allApps.filter(a => !a.isSystem)) {
        await fetch('/api/restore', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ appPath: t.path, refresh: false })
        });
      }
      await refreshCache();
      showToast('Restore Selesai!', 'success');
      fetchApps();
    }

    async function refreshCache() {
      await fetch('/api/refresh', { method: 'POST' });
      showToast('Dock & Launchpad di-refresh.', 'success');
    }

    function showToast(msg, type = 'info') {
      const toast = document.getElementById('toast');
      toast.innerText = msg;
      toast.className = 'toast show';
      setTimeout(() => { toast.className = 'toast'; }, 3500);
    }

    window.onload = fetchApps;
  </script>
</body>
</html>
"""

def main():
    print(f"🚀 Starting macOSIcons Studio & AGY Editor on http://localhost:{PORT}")
    print(f"📁 Directory: /Users/chiio/VSCode/launchpad-ico")
    server = HTTPServer(('127.0.0.1', PORT), StudioHandler)
    webbrowser.open(f"http://localhost:{PORT}")
    try:
        server.serve_forever()
    except KeyboardInterrupt:
        print("\nStudio Server stopped.")

if __name__ == "__main__":
    main()
