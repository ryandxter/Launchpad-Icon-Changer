#!/usr/bin/env python3
"""
Proof of Execution: Injects macOSIcons.com assets into root-owned applications:
1. /Applications/Cloudflare WARP.app
2. /Applications/BlueStacks.app
3. /Applications/BlueStacks Air multi-instance manager.app
"""

import os
import sys
import time
import subprocess
from typing import List, Tuple

BASE_DIR = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
sys.path.insert(0, BASE_DIR)

from core.api_client import search_macosicons, download_icon
from core.bridge import set_app_icon, get_precompiled_helper_path, run_command
from core.mac_utils import elevate_batch_app_permissions, check_has_custom_icon, refresh_mac_cache

TARGETS: List[Tuple[str, str]] = [
    ("/Applications/Cloudflare WARP.app", "Cloudflare WARP"),
    ("/Applications/BlueStacks.app", "BlueStacks"),
    ("/Applications/BlueStacks Air multi-instance manager.app", "BlueStacks"),
]

def main():
    print("=================================================================")
    print("🧪 PROOF OF EXECUTION: ROOT-OWNED APP ICON INJECTION & UAT AUDIT")
    print("=================================================================\n")

    helper_bin = get_precompiled_helper_path()
    print(f"🔧 Precompiled Swift Mach-O Helper: {helper_bin}")
    if not helper_bin or not os.path.exists(helper_bin):
        print("🔨 Compiling Swift helper binary...")
        subprocess.run(["bash", os.path.join(BASE_DIR, "scripts", "compile_swift.sh")], check=True)
        helper_bin = get_precompiled_helper_path()
        print(f"✅ Precompiled Swift Helper ready: {helper_bin}")

    # Phase 1: Download authentic assets from macosicons.com
    print("\n--- PHASE 1: ASSET RETRIEVAL FROM MACOSICONS.COM ---")
    downloaded_assets = {}
    for app_path, query_name in TARGETS:
        if not os.path.exists(app_path):
            print(f"⚠️ App not found: {app_path}")
            continue

        hits = search_macosicons(query_name)
        if not hits:
            print(f"❌ No search hits for {query_name}")
            continue

        selected = hits[0]
        url = selected.get("icnsUrl") or selected.get("previewUrl") or selected.get("lowResPngUrl")
        title = selected.get("appName") or selected.get("title") or query_name
        dest = f"/tmp/proof_asset_{abs(hash(app_path))}.icns"

        print(f"📥 Fetching '{title}' from macosicons.com:")
        print(f"   URL: {url}")
        ok = download_icon(url, dest)
        if ok and os.path.exists(dest):
            size = os.path.getsize(dest)
            print(f"   ✅ Saved {dest} ({size:,} bytes)")
            downloaded_assets[app_path] = dest
        else:
            print(f"   ❌ Download failed for {query_name}")

    # Phase 2: Batch Elevation for root-owned applications
    print("\n--- PHASE 2: PERMISSION ELEVATION AUDIT ---")
    unwritable = [p for p, _ in TARGETS if os.path.exists(p) and not os.access(p, os.W_OK)]
    if unwritable:
        print(f"🔒 Unwritable root-owned apps detected ({len(unwritable)}):")
        for p in unwritable:
            print(f"   - {p}")
        print("🔐 Requesting native macOS administrator elevation...")
        elevate_ok = elevate_batch_app_permissions(unwritable)
        print(f"   Elevation Result: {elevate_ok}")
    else:
        print("🔓 All target apps are already writable by current user.")

    # Phase 3: Icon Injection & Verification
    print("\n--- PHASE 3: ICON INJECTION & VERIFICATION ---")
    audit_results = []

    for app_path, query_name in TARGETS:
        if not os.path.exists(app_path):
            continue

        icon_path = downloaded_assets.get(app_path)
        if not icon_path or not os.path.exists(icon_path):
            print(f"❌ Missing icon asset for {app_path}")
            continue

        app_name = os.path.basename(app_path)
        print(f"\n💉 Injecting icon into: {app_name}")
        t0 = time.time()
        injected = set_app_icon(app_path, icon_path)
        elapsed = time.time() - t0

        # Deep Verification Checks
        icon_r_path = os.path.join(app_path, "Icon\r")
        icon_r_exists = os.path.exists(icon_r_path)
        icon_r_size = os.path.getsize(icon_r_path) if icon_r_exists else 0
        has_custom_flag = check_has_custom_icon(app_path)

        # Extract icon back to PNG using Cocoa helper to prove macOS recognizes it
        proof_png = f"/tmp/verified_{abs(hash(app_path))}.png"
        extract_res = run_command([helper_bin, "get", app_path, proof_png])
        extract_ok = extract_res.success and os.path.exists(proof_png) and os.path.getsize(proof_png) > 0
        proof_png_size = os.path.getsize(proof_png) if extract_ok else 0

        status = "✅ SUCCESS" if (injected and icon_r_exists and has_custom_flag and extract_ok) else "❌ FAILED"
        print(f"   Status: {status} ({elapsed:.2f}s)")
        print(f"   - Icon\\r File: {'EXISTS' if icon_r_exists else 'MISSING'} ({icon_r_size:,} bytes)")
        print(f"   - FinderInfo Custom Icon Flag: {'ACTIVE' if has_custom_flag else 'INACTIVE'}")
        print(f"   - Cocoa NSWorkspace Extracted PNG: {'VALID' if extract_ok else 'FAILED'} ({proof_png_size:,} bytes)")

        audit_results.append({
            "app": app_name,
            "path": app_path,
            "injected": injected,
            "icon_r_exists": icon_r_exists,
            "icon_r_size": icon_r_size,
            "has_custom_flag": has_custom_flag,
            "extract_ok": extract_ok,
            "proof_png": proof_png,
            "status": status,
        })

    # Phase 4: macOS Dock & Finder Cache Flush
    print("\n--- PHASE 4: SYSTEM CACHE FLUSH ---")
    print("🔄 Restarting macOS Dock & Finder icon services...")
    refresh_mac_cache()
    print("✅ System caches refreshed.")

    # Phase 5: Final Summary Table
    print("\n=================================================================")
    print("📊 FINAL AUDIT & PROOF SUMMARY")
    print("=================================================================")
    for r in audit_results:
        print(f"App: {r['app']}")
        print(f"  Path: {r['path']}")
        print(f"  Result: {r['status']}")
        print(f"  Custom Icon Layer (Icon\\r): {r['icon_r_size']:,} bytes")
        print(f"  Extracted Proof Image: {r['proof_png']}")
        print("-----------------------------------------------------------------")

if __name__ == "__main__":
    main()
