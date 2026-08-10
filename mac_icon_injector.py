#!/usr/bin/env python3
"""
🎨 macOS Launchpad Icon Injector CLI with AGY Engine
Directory: /Users/chiio/VSCode/launchpad-ico/mac_icon_injector.py
"""

import sys
import argparse
from typing import List

from core import (
    scan_all_apps,
    refresh_mac_cache,
    clean_launchpad_ghost_icons,
    set_app_icon,
    restore_app_icon,
    download_and_inject_from_api,
)


def build_parser() -> argparse.ArgumentParser:
    parser = argparse.ArgumentParser(
        description="🎨 macOS Launchpad Icon Injector CLI"
    )
    subparsers = parser.add_subparsers(dest="command", help="Available CLI commands")

    # scan
    subparsers.add_parser("scan", help="Scan installed macOS applications")

    # autofetch
    fetch_parser = subparsers.add_parser("autofetch", help="Auto-fetch icons from macOSIcons API")
    fetch_parser.add_argument("target", nargs="?", default="all", help="Target app name or 'all'")

    # inject
    inject_parser = subparsers.add_parser("inject", help="Inject custom icon into app")
    inject_parser.add_argument("app_path", help="Path to .app bundle")
    inject_parser.add_argument("icon_path", help="Path to icon file (.icns or .png)")

    # restore
    restore_parser = subparsers.add_parser("restore", help="Restore default app bundle icon")
    restore_parser.add_argument("target", nargs="?", default="all", help="Target app name/path or 'all'")

    # refresh
    subparsers.add_parser("refresh", help="Refresh macOS Dock & Launchpad cache")

    # clean-ghosts
    ghost_parser = subparsers.add_parser("clean-ghosts", help="Clean Launchpad ghost icons from SQLite DB")
    ghost_parser.add_argument("--bundle-id", default="com.shuffle.app", help="Bundle ID to clean")

    return parser


def main(cli_args: List[str] = None):
    parser = build_parser()
    args = parser.parse_args(cli_args)

    if not args.command:
        parser.print_help()
        sys.exit(1)

    cmd = args.command

    if cmd == "scan":
        apps = scan_all_apps()
        print(f"🔎 Ditemukan {len(apps)} aplikasi:")
        for app in apps:
            print(f"  - {app['name']}: {app['path']}")

    elif cmd == "autofetch":
        target = args.target or "all"
        apps = scan_all_apps()
        if target.lower() == "all":
            print(f"✨ Auto-fetching ikon .ICNS untuk {len(apps)} aplikasi...")
            for app in apps:
                download_and_inject_from_api(app["path"], app["name"], refresh=False)
            refresh_mac_cache()
        else:
            found = False
            for app in apps:
                if target.lower() in app["name"].lower():
                    download_and_inject_from_api(app["path"], app["name"], refresh=True)
                    found = True
                    break
            if not found:
                print(f"❌ Aplikasi '{target}' tidak ditemukan.")

    elif cmd == "inject":
        if set_app_icon(args.app_path, args.icon_path):
            print(f"✅ Ikon berhasil di-inject ke {args.app_path}")
            refresh_mac_cache()
        else:
            print("❌ Gagal meng-inject ikon.")

    elif cmd == "restore":
        target = args.target or "all"
        apps = scan_all_apps()
        if target.lower() == "all":
            for app in apps:
                restore_app_icon(app["path"])
            refresh_mac_cache()
        else:
            found = False
            for app in apps:
                if target.lower() in app["name"].lower() or target == app["path"]:
                    restore_app_icon(app["path"])
                    refresh_mac_cache()
                    found = True
                    break
            if not found:
                print(f"❌ Aplikasi '{target}' tidak ditemukan.")

    elif cmd == "refresh":
        print("⚡ Mereset cache Dock & Launchpad...")
        refresh_mac_cache()
        print("✅ Launchpad di-refresh!")

    elif cmd == "clean-ghosts":
        bundle_id = getattr(args, "bundle_id", "com.shuffle.app")
        ok, count = clean_launchpad_ghost_icons(bundle_id)
        if ok:
            print(f"✅ Cleaned {count} ghost icon entries for bundle '{bundle_id}'.")
        else:
            print("❌ Failed to clean ghost icons.")


if __name__ == "__main__":
    main()
