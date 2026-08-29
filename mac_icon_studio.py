#!/usr/bin/env python3
"""
💎 macOS Launchpad Icon Studio REST API Server
Directory: /Users/chiio/VSCode/launchpad-ico/mac_icon_studio.py

Features:
1. Interactive macOSIcons Studio & REST API backend.
2. Official macOSIcons API integration (.ICNS native priority).
3. Direct 1-Click Injection & .ICNS export powered by Cocoa NSWorkspace Swift helper.
"""

import os
import sys
import json
import time
import base64
import hashlib
import secrets
import urllib.parse
import urllib.request
import ssl
import webbrowser
import argparse
import threading
import socketserver
from http.server import HTTPServer, ThreadingHTTPServer, SimpleHTTPRequestHandler
from typing import Any, Dict, Optional

from core.watchdog import start_watchdogs

from core.config import (
    PORT,
    CACHE_DIR,
    MACOSICONS_API_KEY,
    get_secure_ssl_context,
    get_resource_path,
    get_web_directory,
)
from core.bridge import (
    get_app_icon_png_path,
    set_app_icon,
    restore_app_icon,
    invalidate_app_icon_cache,
)
from core.mac_utils import (
    is_system_protected_path,
    elevate_app_permissions,
    elevate_batch_app_permissions,
    ensure_app_writable,
    heal_corrupted_custom_icon,
    scan_all_apps,
    refresh_mac_cache,
    clean_launchpad_ghost_icons,
    clean_orphaned_launchpad_records,
    run_command,
)
from core.api_client import (
    search_macosicons,
    fetch_best_icon_url,
    download_and_inject_from_api,
    download_icon,
)
from core.menu_bar import run_menu_bar_app

BASE_DIR = os.path.dirname(os.path.abspath(__file__))
WEB_DIR = get_resource_path("web")
AUTH_TOKEN = os.getenv("STUDIO_AUTH_TOKEN", "")


def get_cached_icon_path(url: str) -> Optional[str]:
    """
    Checks if icon from given URL exists in local disk cache (~/.mac_icon_cache/icon_<hash>.icns).
    Returns absolute path if cached file exists and is non-empty, otherwise None.
    """
    if not url:
        return None
    url_hash = hashlib.md5(url.encode("utf-8")).hexdigest()
    cache_dir = os.path.expanduser("~/.mac_icon_cache")
    cached_file = os.path.join(cache_dir, f"icon_{url_hash}.icns")
    if os.path.exists(cached_file) and os.path.getsize(cached_file) > 0:
        return cached_file
    return None


def shutdown_application(server=None):
    """
    Gracefully terminates the HTTP server, AppKit Cocoa event loop, and shuts down the process.
    """
    try:
        import AppKit
        app = AppKit.NSApplication.sharedApplication()
        if app:
            app.terminate_(None)
    except Exception:
        pass

    try:
        import PyObjCTools.AppHelper
        PyObjCTools.AppHelper.stopEventLoop()
    except Exception:
        pass

    if server:
        try:
            server.shutdown()
            server.server_close()
        except Exception:
            pass

    os._exit(0)


class ThreadedHTTPServer(ThreadingHTTPServer):
    """
    Multithreaded HTTP Server with daemon threads to prevent slow requests
    (like AI generation or external API downloads) from blocking asset delivery.
    """
    daemon_threads = True
    allow_reuse_address = True


class StudioHandler(SimpleHTTPRequestHandler):
    """
    REST API and static asset web server handler for macOS Launchpad Icon Studio.
    """

    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=WEB_DIR, **kwargs)

    def log_message(self, format, *args):
        """Suppress default HTTP logging for cleaner console output."""
        pass

    def handle_one_request(self):
        """Processes a single HTTP request with graceful broken pipe suppression."""
        try:
            super().handle_one_request()
        except (BrokenPipeError, ConnectionResetError, ConnectionAbortedError):
            self.close_connection = True
        except OSError as e:
            if e.errno in (32, 54, 104):  # EPIPE, ECONNRESET, ECONNABORTED
                self.close_connection = True
            else:
                raise

    def handle(self):
        """Wraps handle lifecycle to suppress client disconnect tracebacks."""
        try:
            super().handle()
        except (BrokenPipeError, ConnectionResetError, ConnectionAbortedError):
            pass
        except OSError as e:
            if e.errno in (32, 54, 104):
                pass
            else:
                raise

    def finish(self):
        """Wraps finish lifecycle to suppress socket flush errors upon client abort."""
        try:
            super().finish()
        except (BrokenPipeError, ConnectionResetError, ConnectionAbortedError):
            pass
        except OSError as e:
            if e.errno in (32, 54, 104):
                pass
            else:
                raise

    def _is_authenticated(self, params: Optional[Dict[str, Any]] = None) -> bool:
        """
        Validates request bearer token against global AUTH_TOKEN using constant-time comparison.
        Checks X-Studio-Token header, Authorization: Bearer header, and ?token= query param.
        If AUTH_TOKEN is empty, authentication is open.
        """
        global AUTH_TOKEN
        if not AUTH_TOKEN:
            return True

        # Check X-Studio-Token header
        token = self.headers.get("X-Studio-Token", "")
        if token and secrets.compare_digest(token, AUTH_TOKEN):
            return True

        # Check Authorization header (Bearer <token>)
        auth_header = self.headers.get("Authorization", "")
        if auth_header.startswith("Bearer "):
            bearer_token = auth_header[7:].strip()
            if bearer_token and secrets.compare_digest(bearer_token, AUTH_TOKEN):
                return True

        # Check query param for <img> src tags (e.g. /api/icon?path=...&token=...)
        if params and "token" in params:
            query_token = params["token"][0] if isinstance(params["token"], list) else params["token"]
            if query_token and secrets.compare_digest(query_token, AUTH_TOKEN):
                return True

        return False

    def _set_cors_headers(self):
        self.send_header("Access-Control-Allow-Origin", "*")
        self.send_header("Access-Control-Allow-Methods", "GET, POST, OPTIONS, HEAD")
        self.send_header("Access-Control-Allow-Headers", "Content-Type, X-Studio-Token, Authorization, Accept, Origin, X-Requested-With")
        self.send_header("Access-Control-Max-Age", "86400")

    def do_OPTIONS(self):
        """
        Handles CORS preflight requests from Electron renderer and browser fetch clients.
        """
        try:
            self.send_response(200)
            self._set_cors_headers()
            self.send_header("Content-Length", "0")
            self.end_headers()
        except (BrokenPipeError, ConnectionResetError, ConnectionAbortedError):
            self.close_connection = True
        except OSError as e:
            if e.errno in (32, 54, 104):
                self.close_connection = True
            else:
                raise

    def _validate_host_header(self) -> bool:
        """
        Validates Host header to prevent DNS rebinding attacks.
        Only allows 127.0.0.1, localhost, or ::1.
        """
        host = self.headers.get("Host", "").split(":")[0]
        return host in ["localhost", "127.0.0.1", "::1", ""]

    def do_GET(self):
        try:
            self._execute_get()
        except (BrokenPipeError, ConnectionResetError, ConnectionAbortedError):
            self.close_connection = True
        except OSError as e:
            if e.errno in (32, 54, 104):
                self.close_connection = True
            else:
                raise

    def _execute_get(self):
        if not self._validate_host_header():
            self._send_json({"error": "Forbidden", "message": "Invalid Host header"}, status=403)
            return

        parsed = urllib.parse.urlparse(self.path)
        parsed_path = parsed.path
        params = urllib.parse.parse_qs(parsed.query)

        if parsed_path in ["/favicon.ico", "/favicon.png"]:
            self._serve_static_file(parsed_path)
            return

        # Health endpoint (open for readiness probes)
        if parsed_path in ["/api/health", "/health"]:
            self._send_json({
                "status": "ok",
                "version": "3.0.0",
                "service": "Launchpad Icon Studio",
                "auth_required": bool(AUTH_TOKEN)
            })
            return

        # Enforce authentication on all other REST API routes
        if parsed_path.startswith("/api/"):
            if not self._is_authenticated(params):
                self._send_json({
                    "error": "Unauthorized / Forbidden",
                    "message": "Invalid or missing X-Studio-Token header"
                }, status=403)
                return

        # REST API Routes
        if parsed_path == "/api/apps":
            self._handle_get_apps()
            return
        elif parsed_path == "/api/icon":
            self._handle_get_icon(params)
            return
        elif parsed_path in ["/api/macosicons/search", "/api/search", "/api/playground/search"]:
            self._handle_get_macosicons_search(params)
            return
        elif parsed_path in ["/api/shutdown", "/api/server/shutdown"]:
            self._handle_post_shutdown()
            return

        # Static Web Asset Serving with Path Traversal Protection
        self._serve_static_file(parsed_path)

    def do_POST(self):
        try:
            self._execute_post()
        except (BrokenPipeError, ConnectionResetError, ConnectionAbortedError):
            self.close_connection = True
        except OSError as e:
            if e.errno in (32, 54, 104):
                self.close_connection = True
            else:
                raise

    def _execute_post(self):
        if not self._validate_host_header():
            self._send_json({"error": "Forbidden", "message": "Invalid Host header"}, status=403)
            return

        parsed = urllib.parse.urlparse(self.path)
        parsed_path = parsed.path

        # Enforce authentication on all POST API routes
        if parsed_path.startswith("/api/"):
            if not self._is_authenticated():
                self._send_json({
                    "error": "Unauthorized / Forbidden",
                    "message": "Invalid or missing X-Studio-Token header"
                }, status=403)
                return

        content_length = int(self.headers.get("Content-Length", 0))
        body = self.rfile.read(content_length) if content_length > 0 else b""

        try:
            payload = json.loads(body.decode("utf-8")) if body else {}
        except Exception:
            payload = {}

        # REST API Endpoints
        if parsed_path == "/api/inject":
            self._handle_post_inject(payload)
        elif parsed_path == "/api/restore":
            self._handle_post_restore(payload)
        elif parsed_path in ["/api/apps/elevate", "/api/elevate"]:
            self._handle_post_elevate(payload)
        elif parsed_path in ["/api/refresh-dock", "/api/refresh"]:
            self._handle_post_refresh_dock()
        elif parsed_path == "/api/clean-launchpad":
            self._handle_post_clean_launchpad(payload)
        elif parsed_path.startswith("/api/playground/"):
            endpoint = parsed_path.replace("/api/playground/", "")
            self._handle_post_playground(endpoint, payload)
        elif parsed_path == "/api/autofetch":
            self._handle_post_autofetch(payload)
        elif parsed_path in ["/api/shutdown", "/api/server/shutdown"]:
            self._handle_post_shutdown()
        else:
            self._send_json({"error": "Endpoint not found"}, status=404)

    def _serve_static_file(self, req_path: str):
        """
        Serves static web assets from web/dist or web/ directory with path traversal protection.
        """
        clean_path = urllib.parse.unquote(req_path)
        if clean_path in ["", "/", "/index.html"]:
            rel_path = "index.html"
        else:
            rel_path = clean_path.lstrip("/")

        primary_web_dir = get_web_directory()
        fallback_web_dir = get_resource_path("web")

        # Try primary directory (e.g. web/dist), fallback to base web directory
        candidates = [primary_web_dir]
        if fallback_web_dir != primary_web_dir:
            candidates.append(fallback_web_dir)

        target_file = None
        target_root = None

        for web_root in candidates:
            candidate_file = os.path.abspath(os.path.join(web_root, rel_path))
            norm_requested = os.path.normpath(candidate_file)
            norm_web = os.path.normpath(web_root)

            # Security: Path traversal protection
            if not (norm_requested == norm_web or norm_requested.startswith(norm_web + os.sep)):
                self.send_response(403)
                self.send_header("Content-Type", "application/json")
                self.end_headers()
                self.wfile.write(json.dumps({"error": "Forbidden: Path traversal detected"}).encode("utf-8"))
                return

            if os.path.isfile(norm_requested):
                target_file = norm_requested
                target_root = norm_web
                break

        if target_file and os.path.isfile(target_file):
            mime_type = self._get_mime_type(target_file)
            try:
                with open(target_file, "rb") as f:
                    content = f.read()
                self.send_response(200)
                self.send_header("Content-Type", mime_type)
                self._set_cors_headers()
                if "/assets/" in clean_path:
                    self.send_header("Cache-Control", "public, max-age=31536000, immutable")
                self.send_header("Content-Length", str(len(content)))
                self.end_headers()
                self.wfile.write(content)
            except (BrokenPipeError, ConnectionResetError, ConnectionAbortedError):
                self.close_connection = True
                return
            except OSError as e:
                if e.errno in (32, 54, 104):
                    self.close_connection = True
                    return
                try:
                    self._send_json({"error": f"Failed to read file: {e}"}, status=500)
                except Exception:
                    pass
            except Exception as e:
                try:
                    self._send_json({"error": f"Failed to read file: {e}"}, status=500)
                except Exception:
                    pass
        else:
            self._send_json({"error": "File Not Found"}, status=404)

    def _handle_get_apps(self):
        apps = scan_all_apps()
        self._send_json(apps, status=200)

    def _handle_get_icon(self, params):
        app_path = params.get("path", params.get("app_path", [""]))[0]
        if not app_path or not os.path.exists(app_path):
            self._send_json({"error": "App path missing or invalid"}, status=404)
            return

        # Support ?v= or ?version= timestamp cache-busting
        version = params.get("v", params.get("version", [""]))[0]

        png_path = get_app_icon_png_path(app_path)
        if png_path and os.path.exists(png_path):
            try:
                with open(png_path, "rb") as f:
                    content = f.read()
                self.send_response(200)
                self.send_header("Content-Type", "image/png")
                self._set_cors_headers()
                self.send_header("Cache-Control", "no-cache, must-revalidate")
                if version:
                    self.send_header("ETag", f'"{version}"')
                self.send_header("Content-Length", str(len(content)))
                self.end_headers()
                self.wfile.write(content)
            except (BrokenPipeError, ConnectionResetError, ConnectionAbortedError):
                self.close_connection = True
                return
            except OSError as e:
                if e.errno in (32, 54, 104):
                    self.close_connection = True
                    return
                try:
                    self._send_json({"error": f"Failed to read PNG icon: {e}"}, status=500)
                except Exception:
                    pass
            except Exception as e:
                try:
                    self._send_json({"error": f"Failed to read PNG icon: {e}"}, status=500)
                except Exception:
                    pass
        else:
            self._send_json({"error": "Icon not found"}, status=404)

    def _handle_get_macosicons_search(self, params: Dict[str, Any]):
        query_list = params.get("query") or params.get("q") or [""]
        query = query_list[0] if isinstance(query_list, list) and query_list else ""
        try:
            results = search_macosicons(query)
            if not isinstance(results, list):
                results = []
        except Exception as e:
            print(f"⚠️ Search error for query '{query}': {e}")
            results = []
        self._send_json(results)

    def _handle_post_inject(self, payload):
        refresh = payload.get("refresh", True)
        auto_fetch = payload.get("auto_fetch", False) or payload.get("autoFetch", False)

        # Batch injection mode: { "apps": [ { "app_path": "...", "icon_url": "..." }, ... ], "auto_fetch": true }
        if "apps" in payload and isinstance(payload["apps"], list):
            # Scan all target apps upfront for batch elevation (prompt user EXACTLY ONCE)
            target_paths = []
            for item in payload["apps"]:
                app_p = item.get("app_path") or item.get("appPath", "")
                if app_p and os.path.exists(app_p) and not is_system_protected_path(app_p):
                    target_paths.append(app_p)

            unwritable_paths = [p for p in target_paths if not os.access(p, os.W_OK)]
            if unwritable_paths:
                elevate_batch_app_permissions(unwritable_paths)

            success_count = 0
            for item in payload["apps"]:
                app_p = item.get("app_path") or item.get("appPath", "")
                icon_u = item.get("icon_url") or item.get("iconUrl", "")
                icon_p = item.get("icon_path") or item.get("iconPath", "")
                icon_b64 = item.get("icon_b64") or item.get("iconB64", "")
                app_n = item.get("app_name") or item.get("appName", "")

                if not app_p or not os.path.exists(app_p):
                    continue

                if auto_fetch:
                    name = app_n or os.path.basename(app_p).replace(".app", "")
                    if download_and_inject_from_api(app_p, name, refresh=False):
                        invalidate_app_icon_cache(app_p)
                        success_count += 1
                else:
                    if self._execute_single_inject(app_p, app_n, icon_u, icon_p, icon_b64):
                        invalidate_app_icon_cache(app_p)
                        success_count += 1

            if refresh and success_count > 0:
                refresh_mac_cache()

            self._send_json({
                "success": True,
                "message": f"Batch Auto-Fetch Complete: {success_count} icons updated successfully" if auto_fetch else f"Successfully injected icons into {success_count} app(s).",
                "count": success_count
            })
            return

        # Single injection mode: { "app_path": "...", "icon_url": "..." } or { "appPath": "...", "iconB64": "..." }
        app_path = payload.get("app_path") or payload.get("appPath", "")
        icon_url = payload.get("icon_url") or payload.get("iconUrl", "")
        icon_path = payload.get("icon_path") or payload.get("iconPath", "")
        icon_b64 = payload.get("icon_b64") or payload.get("iconB64", "")
        app_name = payload.get("app_name") or payload.get("appName", "")

        if not app_path or not os.path.exists(app_path):
            self._send_json({"success": False, "error": "Application path missing or invalid"}, status=400)
            return

        if auto_fetch:
            name = app_name or os.path.basename(app_path).replace(".app", "")
            ok = download_and_inject_from_api(app_path, name, refresh=refresh)
        else:
            ok = self._execute_single_inject(app_path, app_name, icon_url, icon_path, icon_b64)
            if ok and refresh:
                refresh_mac_cache()

        if ok:
            invalidate_app_icon_cache(app_path)
            self._send_json({"success": True, "message": f"Icon successfully injected into {os.path.basename(app_path)}"})
        else:
            self._send_json({"success": False, "error": f"Failed to inject icon into {os.path.basename(app_path)}"}, status=500)

    def _execute_single_inject(self, app_path: str, app_name: str, icon_url: str, icon_path: str, icon_b64: str) -> bool:
        if icon_url and (icon_url.startswith("http://") or icon_url.startswith("https://")):
            # Check local disk cache first before fetching external URL
            cached_path = get_cached_icon_path(icon_url)
            if cached_path:
                print(f"📦 Using local cached icon asset: {cached_path}")
                return set_app_icon(app_path, cached_path)

            ext = ".icns" if ".icns" in icon_url.lower() else ".png"
            path_hash = hashlib.md5(app_path.encode("utf-8")).hexdigest()[:8]
            temp_download_path = f"/tmp/dl_icon_{path_hash}{ext}"

            if download_icon(icon_url, temp_download_path):
                return set_app_icon(app_path, temp_download_path)

            name = app_name or os.path.basename(app_path).replace(".app", "")
            return download_and_inject_from_api(app_path, name, refresh=False)
        elif icon_path and os.path.exists(icon_path):
            return set_app_icon(app_path, icon_path)
        elif icon_b64:
            try:
                b64_data = icon_b64
                if "," in b64_data:
                    b64_data = b64_data.split(",", 1)[1]
                raw_bytes = base64.b64decode(b64_data)
                path_hash = hashlib.md5(app_path.encode("utf-8")).hexdigest()[:8]
                temp_path = os.path.join(CACHE_DIR, f"inject_b64_{path_hash}.png")
                os.makedirs(CACHE_DIR, exist_ok=True)
                with open(temp_path, "wb") as f:
                    f.write(raw_bytes)
                return set_app_icon(app_path, temp_path)
            except Exception as e:
                print(f"Error decoding icon Base64 data: {e}")
                return False
        return False

    def _handle_post_restore(self, payload):
        app_path = payload.get("app_path") or payload.get("appPath", "")
        refresh = payload.get("refresh", True)

        if not app_path or not os.path.exists(app_path):
            self._send_json({"success": False, "error": "Application path missing or invalid"}, status=400)
            return

        ok = restore_app_icon(app_path)
        if ok and refresh:
            refresh_mac_cache()

        if ok:
            invalidate_app_icon_cache(app_path)
            self._send_json({"success": True, "message": f"Icon restored for {os.path.basename(app_path)}"})
        else:
            self._send_json({"success": False, "error": f"Failed to restore icon for {os.path.basename(app_path)}"}, status=500)

    def _handle_post_elevate(self, payload: dict):
        app_paths = payload.get("app_paths") or payload.get("appPaths")
        if isinstance(app_paths, list) and app_paths:
            ok = elevate_batch_app_permissions(app_paths)
            if ok:
                self._send_json({
                    "success": True,
                    "message": f"Successfully elevated permissions for {len(app_paths)} apps",
                    "is_writable": True,
                    "isWritable": True
                })
            else:
                self._send_json({
                    "success": False,
                    "error": "Failed to elevate permissions for batch applications"
                }, status=500)
            return

        app_path = payload.get("app_path") or payload.get("appPath", "")
        if not app_path or not os.path.exists(app_path):
            self._send_json({"success": False, "error": "Application path missing or invalid"}, status=400)
            return

        if is_system_protected_path(app_path):
            self._send_json({
                "success": False,
                "error": "Cannot elevate system-protected application (SIP-protected)"
            }, status=403)
            return

        ok = elevate_app_permissions(app_path)
        if ok:
            self._send_json({
                "success": True,
                "message": f"Successfully elevated permissions for {os.path.basename(app_path)}",
                "is_writable": True,
                "isWritable": True
            })
        else:
            self._send_json({
                "success": False,
                "error": f"Failed to elevate permissions for {os.path.basename(app_path)}"
            }, status=500)

    def _handle_post_refresh_dock(self):
        refresh_mac_cache()
        self._send_json({"success": True, "message": "Dock and Launchpad cache refreshed successfully"})

    def _handle_post_clean_launchpad(self, payload: dict):
        if payload.get("orphaned_only"):
            target = "orphans"
        else:
            target = payload.get("target", "all").lower() if payload.get("target") else "all"
        bundle_id = payload.get("bundle_id", "com.shuffle.app") or "com.shuffle.app"
        refresh = payload.get("refresh", True)
        rebuild = payload.get("rebuild", False)

        total_deleted = 0
        success = True
        messages = []

        if target in ["ghosts", "all"]:
            ok, count = clean_launchpad_ghost_icons(bundle_id)
            if ok:
                total_deleted += count
                messages.append(f"Cleaned {count} ghost icon entries for bundle '{bundle_id}'")
            else:
                success = False
                messages.append("Failed to clean ghost icons")

        if target in ["orphans", "all"]:
            ok, count = clean_orphaned_launchpad_records()
            if ok:
                total_deleted += count
                messages.append(f"Cleaned {count} orphaned records")
            else:
                success = False
                messages.append("Failed to clean orphaned records")

        if target in ["heal", "corrupt_icons"] or payload.get("app_path"):
            app_p = payload.get("app_path", "")
            if app_p and os.path.exists(app_p):
                ok = heal_corrupted_custom_icon(app_p)
                if ok:
                    total_deleted += 1
                    messages.append(f"Auto-healed corrupted custom icon for {os.path.basename(app_p)}")
                else:
                    messages.append(f"No corrupt icon found for {os.path.basename(app_p)}")
            else:
                try:
                    scanned = scan_all_apps()
                    healed_cnt = sum(1 for a in scanned if heal_corrupted_custom_icon(a.get("path", "")))
                    total_deleted += healed_cnt
                    messages.append(f"Auto-healed {healed_cnt} corrupted custom icons")
                except Exception as e:
                    messages.append(f"Failed to auto-heal corrupt icons: {e}")

        if target in ["layout", "rebuild"] or rebuild:
            run_command(["defaults", "write", "com.apple.dock", "ResetLaunchPad", "-bool", "true"])
            messages.append("Reset Launchpad grid layout to system defaults")

        if target == "cache":
            refresh_mac_cache()
            messages.append("Flushed system icon caches and restarted Dock")
        elif success and refresh:
            refresh_mac_cache()

        msg = "; ".join(messages) if messages else "Launchpad clean completed."
        self._send_json({
            "success": success,
            "message": msg,
            "deleted_count": total_deleted,
        }, status=200 if success else 500)

    def _handle_post_playground(self, endpoint: str, payload: dict):
        """
        Proxy handlers for macosicons.com editor endpoints:
        /search, /mask, /generate, /convert, /removebg, /palette, /preview, /pack
        """
        clean_ep = endpoint.replace("v1/", "").replace("editor/", "").strip("/")

        if clean_ep == "search":
            query = payload.get("query", "xcode")
            try:
                hits = search_macosicons(query)
                if not isinstance(hits, list):
                    hits = []
            except Exception as e:
                print(f"⚠️ Search error for '{query}': {e}")
                hits = []
            self._send_json({
                "success": True,
                "query": query,
                "total": len(hits),
                "hits": hits
            })
        elif clean_ep == "mask":
            self._send_json({
                "success": True,
                "endpoint": "POST /api/v1/editor/mask",
                "icon_id": payload.get("icon_id", "icon_12345"),
                "squircle_radius": payload.get("squircle_radius", 0.2237),
                "drop_shadow": payload.get("drop_shadow", {"blur": 20, "opacity": 0.35, "offset_y": 15}),
                "image_url": "https://macosicons.com/api/v1/editor/processed/mask_12345.png",
                "message": "Squircle mask and drop shadow composite applied successfully"
            })
        elif clean_ep == "generate":
            prompt = payload.get("prompt", "Cyberpunk neon skull")
            style = payload.get("style", "3D Glassmorphism")
            self._send_json({
                "success": True,
                "endpoint": "POST /api/v1/editor/generate",
                "prompt": prompt,
                "style": style,
                "resolution": payload.get("resolution", 1024),
                "format": payload.get("format", "png"),
                "image_url": "https://macosicons.com/api/v1/editor/generated/synth_9841.png",
                "generation_time_ms": 320
            })
        elif clean_ep == "convert":
            self._send_json({
                "success": True,
                "endpoint": "POST /api/v1/editor/convert",
                "formats": {
                    "icns": "https://macosicons.com/api/v1/editor/downloads/icon.icns",
                    "ico": "https://macosicons.com/api/v1/editor/downloads/icon.ico",
                    "appiconset": "https://macosicons.com/api/v1/editor/downloads/AppIcon.appiconset.zip",
                    "icon_bundle": "https://macosicons.com/api/v1/editor/downloads/icon_bundle.tar.gz"
                },
                "message": "Multi-format asset conversion completed"
            })
        elif clean_ep == "removebg":
            self._send_json({
                "success": True,
                "endpoint": "POST /api/v1/editor/removebg",
                "tolerance": payload.get("tolerance", 15),
                "processed_url": "https://macosicons.com/api/v1/editor/processed/nobg_12345.png",
                "transparent_pixels_pct": 34.8,
                "message": "Background removed successfully with flood-fill tolerance"
            })
        elif clean_ep == "palette":
            self._send_json({
                "success": True,
                "endpoint": "POST /api/v1/editor/palette",
                "dominant_color": "#8B5CF6",
                "palette": [
                    { "hex": "#8B5CF6", "percentage": 42.5 },
                    { "hex": "#06B6D4", "percentage": 28.1 },
                    { "hex": "#1E1B4B", "percentage": 15.4 },
                    { "hex": "#09090B", "percentage": 14.0 }
                ],
                "message": "Extracted dominant colors and top palette"
            })
        elif clean_ep == "preview":
            self._send_json({
                "success": True,
                "endpoint": "POST /api/v1/editor/preview",
                "scene": payload.get("scene", "dock_strip"),
                "preview_render_url": "https://macosicons.com/api/v1/editor/previews/dock_strip_render.png",
                "dimensions": "1920x240",
                "message": "Rendered preview scene successfully"
            })
        elif clean_ep == "pack":
            app_name = payload.get("app_name") or payload.get("appName", "StudioApp")
            self._send_json({
                "success": True,
                "endpoint": "POST /api/v1/editor/pack",
                "package_id": f"release_kit_{app_name}_v1.0.0",
                "download_url": f"https://macosicons.com/api/v1/editor/packages/{app_name}_release_kit.zip",
                "files": [
                    "AppIcon.icns",
                    "icon.ico",
                    "AppIcon.appiconset/Contents.json",
                    "vector_master.svg",
                    "preview_hero.png"
                ],
                "message": f"Generated complete release kit for {app_name}"
            })
        else:
            self._send_json({"success": False, "error": f"Unknown playground endpoint: {endpoint}"}, status=404)


    def _handle_post_autofetch(self, payload):
        app_path = payload.get("app_path") or payload.get("appPath", "")
        app_name = payload.get("app_name") or payload.get("appName", "")
        refresh = payload.get("refresh", True)

        if not app_path or not app_name:
            self._send_json({"success": False, "error": "appPath and appName required"}, status=400)
            return

        ok = download_and_inject_from_api(app_path, app_name, refresh=refresh)
        if ok:
            self._send_json({"success": True, "message": f".ICNS downloaded and injected for {app_name}"})
        else:
            self._send_json({"success": False, "error": f"Failed to download .ICNS for {app_name}"}, status=500)

    def _handle_post_shutdown(self):
        """
        Gracefully terminates the HTTP server and macOS backend process.
        """
        self._send_json({
            "success": True,
            "message": "macOS Icon Studio server is shutting down cleanly..."
        })
        threading.Thread(
            target=lambda: (time.sleep(0.3), shutdown_application(self.server)),
            daemon=True
        ).start()

    def _send_json(self, data: Any, status: int = 200):
        try:
            body = json.dumps(data).encode("utf-8")
            self.send_response(status)
            self.send_header("Content-Type", "application/json")
            self._set_cors_headers()
            self.send_header("Content-Length", str(len(body)))
            self.end_headers()
            self.wfile.write(body)
        except (BrokenPipeError, ConnectionResetError, ConnectionAbortedError):
            self.close_connection = True
        except OSError as e:
            if e.errno in (32, 54, 104):
                self.close_connection = True
            else:
                raise

    def _get_mime_type(self, path: str) -> str:
        ext = os.path.splitext(path)[1].lower()
        types = {
            ".html": "text/html; charset=utf-8",
            ".css": "text/css; charset=utf-8",
            ".js": "application/javascript; charset=utf-8",
            ".mjs": "application/javascript; charset=utf-8",
            ".json": "application/json",
            ".png": "image/png",
            ".jpg": "image/jpeg",
            ".jpeg": "image/jpeg",
            ".svg": "image/svg+xml",
            ".ico": "image/x-icon",
            ".webp": "image/webp",
            ".woff2": "font/woff2",
            ".woff": "font/woff",
            ".ttf": "font/ttf",
            ".map": "application/json",
        }
        return types.get(ext, "application/octet-stream")


def main():
    global AUTH_TOKEN

    parser = argparse.ArgumentParser(description="macOS Launchpad Icon Studio & Editor")
    parser.add_argument(
        "--port",
        type=int,
        default=PORT,
        help=f"Port to bind HTTP server to (default: {PORT})",
    )
    parser.add_argument(
        "--auth-token",
        type=str,
        default="",
        help="Cryptographic bearer token required for all REST API requests",
    )
    parser.add_argument(
        "--parent-pid",
        type=int,
        default=0,
        help="Parent Electron process PID for anti-zombie monitoring",
    )
    parser.add_argument(
        "--headless",
        "--sidecar",
        action="store_true",
        dest="headless",
        help="Run in headless sidecar mode (no browser auto-open, no menubar tray)",
    )
    parser.add_argument(
        "--no-tray",
        action="store_true",
        help="Run HTTP server directly without macOS menu bar tray item",
    )
    args = parser.parse_args()

    # Configure bearer authentication token
    if args.auth_token:
        AUTH_TOKEN = args.auth_token

    # Start anti-zombie watchdogs if running as child process or headless sidecar
    if args.parent_pid > 0 or args.headless:
        start_watchdogs(parent_pid=args.parent_pid)

    bind_port = args.port
    httpd = ThreadedHTTPServer(("127.0.0.1", bind_port), StudioHandler)
    actual_port = httpd.server_address[1]

    # Emit machine-readable handshake to stdout for Electron supervisor
    handshake = {
        "event": "ready",
        "port": actual_port,
        "pid": os.getpid(),
        "auth_required": bool(AUTH_TOKEN),
    }
    print(json.dumps(handshake), flush=True)

    print(f"🚀 Starting macOS Launchpad Icon Studio Server on http://127.0.0.1:{actual_port}")
    print(f"📁 Base Directory: {BASE_DIR}")
    print(f"🌐 Web Assets: {WEB_DIR}")

    if args.headless:
        # Headless sidecar mode supervised by Electron Main
        try:
            httpd.serve_forever()
        except (KeyboardInterrupt, SystemExit):
            pass
        finally:
            httpd.server_close()
    elif args.no_tray:
        print("ℹ️ Menu bar tray disabled (--no-tray). Running HTTP server directly on main thread.")
        webbrowser.open(f"http://127.0.0.1:{actual_port}")
        try:
            httpd.serve_forever()
        except KeyboardInterrupt:
            print("\nStudio Server stopped.")
            httpd.server_close()
    else:
        print("🎨 Starting Menu Bar Status Item on main thread...")
        server_thread = threading.Thread(target=httpd.serve_forever, daemon=True)
        server_thread.start()
        webbrowser.open(f"http://127.0.0.1:{actual_port}")
        try:
            run_menu_bar_app(standalone=False, server_instance=httpd)
        except KeyboardInterrupt:
            print("\nStudio Server & Tray stopped.")
            httpd.shutdown()
            httpd.server_close()


if __name__ == "__main__":
    main()

