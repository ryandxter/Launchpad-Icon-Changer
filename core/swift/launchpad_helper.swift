import Cocoa
import Foundation
import Darwin

// MARK: - Launchpad & Cocoa NSWorkspace Icon Helper
// Precompiled Mach-O binary helper for extracting, setting, and restoring macOS application icons.

func printUsage() {
    print("Usage: launchpad_helper <get|get_icon|set|restore|touch> <app_path> [icon_path_or_output_path]")
    print("  get <app_path> <output_path>      - Extracts application icon as PNG (256x256)")
    print("  get_icon <app_path> <output_path> - Alias for get")
    print("  set <app_path> <icon_path>        - Injects custom icon (.icns/.png) to application bundle")
    print("  restore <app_path>                - Restores default system icon for application bundle")
    print("  touch <app_path>                  - Forces Finder/Dock cache refresh via utime update")
}

func getAppIcon(appPath: String, outputPath: String) -> Bool {
    let ws = NSWorkspace.shared
    let img = ws.icon(forFile: appPath)
    img.size = NSSize(width: 256, height: 256)
    
    guard let tiffData = img.tiffRepresentation,
          let bitmapRep = NSBitmapImageRep(data: tiffData),
          let pngData = bitmapRep.representation(using: .png, properties: [:]) else {
        fputs("Error: Failed to convert icon to PNG for \(appPath)\n", stderr)
        return false
    }
    
    do {
        let outputURL = URL(fileURLWithPath: outputPath)
        let outputDir = outputURL.deletingLastPathComponent()
        try FileManager.default.createDirectory(at: outputDir, withIntermediateDirectories: true, attributes: nil)
        try pngData.write(to: outputURL)
        print("SUCCESS: Extracted icon for \(appPath) to \(outputPath)")
        return true
    } catch {
        fputs("Error: Failed to write PNG to \(outputPath): \(error.localizedDescription)\n", stderr)
        return false
    }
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
    let fileManager = FileManager.default
    
    // Explicitly remove 0-byte or corrupted Icon\r custom icon files
    let iconRPath = (appPath as NSString).appendingPathComponent("Icon\r")
    if fileManager.fileExists(atPath: iconRPath) {
        try? fileManager.removeItem(atPath: iconRPath)
    }
    let iconCRPath = (appPath as NSString).appendingPathComponent("Icon\r\r")
    if fileManager.fileExists(atPath: iconCRPath) {
        try? fileManager.removeItem(atPath: iconCRPath)
    }
    
    // Delete FinderInfo & ResourceFork extended attributes
    removexattr(appPath, "com.apple.FinderInfo", 0)
    removexattr(appPath, "com.apple.ResourceFork", 0)
    
    let ws = NSWorkspace.shared
    _ = ws.setIcon(nil, forFile: appPath, options: [])
    
    // Touch application bundle to notify Finder / Launchpad / Dock
    let now = Date()
    try? fileManager.setAttributes([.modificationDate: now], ofItemAtPath: appPath)
    print("SUCCESS: Restored icon for \(appPath)")
    return true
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
case "get", "get_icon":
    guard args.count >= 4 else {
        fputs("Error: Missing output_path for '\(command)' command\n", stderr)
        exit(1)
    }
    let outputPath = args[3]
    if getAppIcon(appPath: targetAppPath, outputPath: outputPath) {
        exit(0)
    } else {
        exit(1)
    }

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
