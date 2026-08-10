"""
macOS Menu Bar Status Item Tray Application for Launchpad Icon Studio.
Provides quick access to Web GUI, 1-Click Launchpad cleanup, and Dock refresh.
"""

import sys
import webbrowser

from core.config import PORT
from core.mac_utils import (
    refresh_mac_cache,
    clean_launchpad_ghost_icons,
    clean_orphaned_launchpad_records,
)

# Attempt rumps, Cocoa AppKit, or fallback
try:
    import rumps
    HAS_RUMPS = True
except ImportError:
    HAS_RUMPS = False

try:
    import AppKit
    import PyObjCTools.AppHelper
    import objc
    HAS_APPKIT = True
except ImportError:
    HAS_APPKIT = False


if HAS_RUMPS:
    class LaunchpadTrayApp(rumps.App):
        """
        Lightweight macOS status item wrapper powered by rumps.
        """
        def __init__(self, server_instance=None):
            super().__init__("🎨 Studio", quit_button=None)
            self.server_instance = server_instance
            self.menu = [
                rumps.MenuItem("⚡ Launch Web Studio GUI", callback=self.open_web_studio),
                rumps.MenuItem("🧹 1-Click Launchpad Cleanup", callback=self.cleanup_launchpad),
                rumps.MenuItem("🔄 Refresh Dock", callback=self.refresh_dock),
                None,
                rumps.MenuItem("❌ Quit", callback=self.quit_app),
            ]

        def open_web_studio(self, _=None):
            webbrowser.open(f"http://127.0.0.1:{PORT}")

        def cleanup_launchpad(self, _=None):
            clean_launchpad_ghost_icons()
            clean_orphaned_launchpad_records()
            refresh_mac_cache()

        def refresh_dock(self, _=None):
            refresh_mac_cache()

        def quit_app(self, _=None):
            if self.server_instance:
                try:
                    self.server_instance.shutdown()
                    self.server_instance.server_close()
                except Exception as e:
                    print(f"Error shutting down server: {e}")
            rumps.quit_application()

elif HAS_APPKIT:
    class LaunchpadTrayApp(AppKit.NSObject):
        """
        Native Cocoa AppKit status item implementation using PyObjC.
        """
        def __init__(self, server_instance=None):
            super().__init__()
            self.server_instance = server_instance
            self.status_item = None
            self.menu = None

        def run(self):
            app = AppKit.NSApplication.sharedApplication()
            app.setActivationPolicy_(AppKit.NSApplicationActivationPolicyAccessory)
            self.status_item = AppKit.NSStatusBar.systemStatusBar().statusItemWithLength_(-1)
            self.status_item.setTitle_("🎨 Studio")

            self.menu = AppKit.NSMenu.alloc().init()

            item1 = AppKit.NSMenuItem.alloc().initWithTitle_action_keyEquivalent_(
                "⚡ Launch Web Studio GUI", "openWebStudio:", ""
            )
            item1.setTarget_(self)
            self.menu.addItem_(item1)

            item2 = AppKit.NSMenuItem.alloc().initWithTitle_action_keyEquivalent_(
                "🧹 1-Click Launchpad Cleanup", "cleanupLaunchpad:", ""
            )
            item2.setTarget_(self)
            self.menu.addItem_(item2)

            item3 = AppKit.NSMenuItem.alloc().initWithTitle_action_keyEquivalent_(
                "🔄 Refresh Dock", "refreshDock:", ""
            )
            item3.setTarget_(self)
            self.menu.addItem_(item3)

            self.menu.addItem_(AppKit.NSMenuItem.separatorItem())

            item_quit = AppKit.NSMenuItem.alloc().initWithTitle_action_keyEquivalent_(
                "❌ Quit", "quitApp:", ""
            )
            item_quit.setTarget_(self)
            self.menu.addItem_(item_quit)

            self.status_item.setMenu_(self.menu)
            PyObjCTools.AppHelper.runEventLoop()

        @objc.python_method
        def open_web_studio(self, _=None):
            webbrowser.open(f"http://127.0.0.1:{PORT}")

        def openWebStudio_(self, sender):
            self.open_web_studio()

        @objc.python_method
        def cleanup_launchpad(self, _=None):
            clean_launchpad_ghost_icons()
            clean_orphaned_launchpad_records()
            refresh_mac_cache()

        def cleanupLaunchpad_(self, sender):
            self.cleanup_launchpad()

        @objc.python_method
        def refresh_dock(self, _=None):
            refresh_mac_cache()

        def refreshDock_(self, sender):
            self.refresh_dock()

        @objc.python_method
        def quit_app(self, _=None):
            if self.server_instance:
                try:
                    self.server_instance.shutdown()
                    self.server_instance.server_close()
                except Exception as e:
                    print(f"Error shutting down server: {e}")
            PyObjCTools.AppHelper.stopEventLoop()

        def quitApp_(self, sender):
            self.quit_app()

else:
    class LaunchpadTrayApp:
        """
        Fallback tray application when rumps and AppKit are both unavailable.
        """
        def __init__(self, server_instance=None):
            self.server_instance = server_instance

        def run(self):
            print("🎨 Studio status item active (Fallback console mode). Press Ctrl+C to quit.")
            try:
                import time
                while True:
                    time.sleep(1)
            except KeyboardInterrupt:
                self.quit_app()

        def open_web_studio(self, _=None):
            webbrowser.open(f"http://127.0.0.1:{PORT}")

        def cleanup_launchpad(self, _=None):
            clean_launchpad_ghost_icons()
            clean_orphaned_launchpad_records()
            refresh_mac_cache()

        def refresh_dock(self, _=None):
            refresh_mac_cache()

        def quit_app(self, _=None):
            if self.server_instance:
                try:
                    self.server_instance.shutdown()
                    self.server_instance.server_close()
                except Exception as e:
                    print(f"Error shutting down server: {e}")
            print("\nStudio Server & Tray stopped.")
            sys.exit(0)


def run_menu_bar_app(standalone: bool = False, server_instance=None):
    """
    Helper function to initiate the status item menu bar loop.
    """
    if standalone:
        print("🚀 Launching macOS Launchpad Studio Menu Bar Status Item...")
    app = LaunchpadTrayApp(server_instance=server_instance)
    app.run()


if __name__ == "__main__":
    run_menu_bar_app(standalone=True)
