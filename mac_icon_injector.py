#!/usr/bin/env python3
"""
🎨 macOS Launchpad Icon Injector CLI with AGY Engine
Directory: /Users/chiio/VSCode/launchpad-ico/mac_icon_injector.py
"""

import os
import sys
import json
import glob
import random
import hashlib
import urllib.request
import urllib.parse
import ssl
import subprocess

API_KEY = "9e44dd8ab2204e7ca2d6ba6f25595301562e1e1b682dedf33afdbb21bb9c7fb0"

SWIFT_HELPER_CODE = """
import AppKit

let args = CommandLine.arguments
if args.count >= 2 {
    let mode = args[1]
    
    if mode == "set_icon" && args.count >= 4 {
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

SWIFT_HELPER_PATH = "/tmp/launchpad_icon_helper_cli.swift"

def ensure_swift_helper():
    if not os.path.exists(SWIFT_HELPER_PATH):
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

def set_app_icon(app_path, icon_path):
    ensure_swift_helper()
    ensure_app_writable(app_path)
    try:
        res = subprocess.run(["swift", SWIFT_HELPER_PATH, "set_icon", app_path, icon_path], capture_output=True, text=True, timeout=5)
        return res.stdout.strip() == "SUCCESS"
    except Exception:
        return False

def restore_app_icon(app_path):
    ensure_swift_helper()
    ensure_app_writable(app_path)
    try:
        res = subprocess.run(["swift", SWIFT_HELPER_PATH, "restore_icon", app_path], capture_output=True, text=True, timeout=5)
        return res.stdout.strip() == "SUCCESS"
    except Exception:
        return False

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
        print(f"⚠️ Error querying macOSIcons API for '{query_str}': {e}")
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

def download_and_inject_from_api(app_path, app_name, refresh=True):
    icon_url, matched_title = fetch_best_icon_url(app_name)
    if not icon_url:
        print(f"❌ Tidak ada ikon ditemukan untuk '{app_name}'.")
        return False
        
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
            print(f"  ✅ Ikon .ICNS '{matched_title}' di-inject ke {app_name}")
            if refresh:
                refresh_mac_cache()
            return True
        else:
            print(f"  ❌ Gagal meng-inject {app_name} (read-only system app).")
            return False
    except Exception as e:
        print(f"  ❌ Gagal mengunduh ikon: {e}")
        return False

def scan_apps():
    search_dirs = ["/Applications", os.path.expanduser("~/Applications")]
    apps = []
    for d in search_dirs:
        if os.path.exists(d):
            for item in os.listdir(d):
                if item.endswith(".app"):
                    apps.append((item[:-4], os.path.join(d, item)))
    return apps

def refresh_mac_cache():
    print("⚡ Mereset cache Dock & Launchpad...")
    cmds = [
        'rm -rf ~/Library/Caches/com.apple.iconservices.store 2>/dev/null',
        'rm -rf ~/Library/Caches/com.apple.dock.iconcache 2>/dev/null',
        'defaults write com.apple.dock ResetLaunchPad -bool true 2>/dev/null',
        'killall Dock Finder 2>/dev/null'
    ]
    for c in cmds:
        subprocess.run(c, shell=True)
    print("✅ Launchpad di-refresh!")

def main():
    if len(sys.argv) < 2:
        print("Penggunaan CLI macOSIcons Launchpad:")
        print("  python3 mac_icon_injector.py scan")
        print("  python3 mac_icon_injector.py autofetch <nama_app_atau_all>")
        print("  python3 mac_icon_injector.py inject <path_app> <path_icon>")
        print("  python3 mac_icon_injector.py restore <path_app_atau_all>")
        print("  python3 mac_icon_injector.py refresh")
        sys.exit(1)
        
    cmd = sys.argv[1]
    
    if cmd == "scan":
        apps = scan_apps()
        print(f"🔎 Ditemukan {len(apps)} aplikasi:")
        for name, path in apps:
            print(f"  - {name}: {path}")
            
    elif cmd == "autofetch":
        target = sys.argv[2] if len(sys.argv) > 2 else "all"
        apps = scan_apps()
        if target.lower() == "all":
            print(f"✨ Auto-fetching ikon .ICNS untuk {len(apps)} aplikasi...")
            for name, path in apps:
                download_and_inject_from_api(path, name, refresh=False)
            refresh_mac_cache()
        else:
            for name, path in apps:
                if target.lower() in name.lower():
                    download_and_inject_from_api(path, name, refresh=True)
                    break
                    
    elif cmd == "inject" and len(sys.argv) >= 4:
        app_path = sys.argv[2]
        icon_path = sys.argv[3]
        if set_app_icon(app_path, icon_path):
            print(f"✅ Ikon berhasil di-inject ke {app_path}")
            refresh_mac_cache()
        else:
            print("❌ Gagal meng-inject ikon.")
            
    elif cmd == "restore":
        target = sys.argv[2] if len(sys.argv) > 2 else "all"
        apps = scan_apps()
        if target.lower() == "all":
            for name, path in apps:
                restore_app_icon(path)
            refresh_mac_cache()
        else:
            for name, path in apps:
                if target.lower() in name.lower():
                    restore_app_icon(path)
                    refresh_mac_cache()
                    break
                    
    elif cmd == "refresh":
        refresh_mac_cache()

if __name__ == "__main__":
    main()
