import Cocoa
import Foundation

// MARK: - Launchpad & Cocoa NSWorkspace Icon Helper
// Precompiled Mach-O binary helper for setting and restoring macOS application icons.

func printUsage() {
    print("Usage: launchpad_helper <set|restore|touch> <app_path> [icon_path]")
    print("  set <app_path> <icon_path>     - Injects custom icon (.icns/.png) to application bundle")
    print("  restore <app_path>             - Restores default system icon for application bundle")
    print("  touch <app_path>               - Forces Finder/Dock cache refresh via utime update")
}

func setAppIcon(appPath: String, iconPath: String) -> Bool {
    guard let image = NSImage(contentsOfFile: iconPath) else {
        fputs("Error: Failed to load icon image at \(iconPath)\n", stderr)
        return false
    }
    
    let ws = NSWorkspace.shared
    let success = ws.setIcon(image, forFile: appPath, options: [])
    if success {
        // Touch application bundle to notify Finder / Launchpad of icon change
        let fileManager = FileManager.default
        let now = Date()
        try? fileManager.setAttributes([.modificationDate: now], ofItemAtPath: appPath)
        print("SUCCESS: Set icon for \(appPath)")
        return true
    } else {
        fputs("Error: NSWorkspace setIcon returned false for \(appPath)\n", stderr)
        return false
    }
}

func restoreAppIcon(appPath: String) -> Bool {
    let ws = NSWorkspace.shared
    let success = ws.setIcon(nil, forFile: appPath, options: [])
    if success {
        let fileManager = FileManager.default
        let now = Date()
        try? fileManager.setAttributes([.modificationDate: now], ofItemAtPath: appPath)
        print("SUCCESS: Restored icon for \(appPath)")
        return true
    } else {
        fputs("Error: NSWorkspace setIcon(nil) returned false for \(appPath)\n", stderr)
        return false
    }
}

func touchApp(appPath: String) -> Bool {
    let fileManager = FileManager.default
    let now = Date()
    do {
        try fileManager.setAttributes([.modificationDate: now], ofItemAtPath: appPath)
        print("SUCCESS: Touched \(appPath)")
        return true
    } catch {
        fputs("Error: Failed to touch \(appPath): \(error.localizedDescription)\n", stderr)
        return false
    }
}

// MARK: - CLI Entrypoint
let args = CommandLine.arguments

guard args.count >= 3 else {
    printUsage()
    exit(1)
}

let command = args[1].lowercased()
let targetAppPath = args[2]

switch command {
case "set":
    guard args.count >= 4 else {
        fputs("Error: Missing icon_path for 'set' command\n", stderr)
        exit(1)
    }
    let iconPath = args[3]
    if setAppIcon(appPath: targetAppPath, iconPath: iconPath) {
        exit(0)
    } else {
        exit(1)
    }

case "restore":
    if restoreAppIcon(appPath: targetAppPath) {
        exit(0)
    } else {
        exit(1)
    }

case "touch":
    if touchApp(appPath: targetAppPath) {
        exit(0)
    } else {
        exit(1)
    }

default:
    fputs("Error: Unknown command '\(command)'\n", stderr)
    printUsage()
    exit(1)
}
