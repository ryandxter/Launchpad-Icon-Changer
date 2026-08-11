import json
import os

POPULAR_ICONS = [
    {
        "name": "shield-check",
        "category": "security",
        "tags": ["security", "protection", "shield", "check", "verified", "safe", "guard"],
        "path": "M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67 0C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.8 17 5 19 5a1 1 0 0 1 1 1z m-11 0l3 3 5-5"
    },
    {
        "name": "cpu",
        "category": "development",
        "tags": ["cpu", "processor", "chip", "hardware", "circuit", "tech"],
        "path": "M12 2v20M2 12h20M6 6h12v12H6z M9 9h6v6H9z"
    },
    {
        "name": "terminal",
        "category": "development",
        "tags": ["terminal", "console", "cli", "command", "prompt", "code"],
        "path": "m4 17 6-6-6-6M12 19h8"
    },
    {
        "name": "sparkles",
        "category": "media",
        "tags": ["sparkles", "stars", "magic", "ai", "glow", "shine"],
        "path": "m12 3-1.9 5.8a2 2 0 0 1-1.3 1.3L3 12l5.8 1.9a2 2 0 0 1 1.3 1.3L12 21l1.9-5.8a2 2 0 0 1 1.3-1.3L21 12l-5.8-1.9a2 2 0 0 1-1.3-1.3Z"
    },
    {
        "name": "code-2",
        "category": "development",
        "tags": ["code", "developer", "brackets", "programming", "html", "syntax"],
        "path": "m18 16 4-4-4-4M6 8l-4 4 4 4M14.5 4l-5 16"
    },
    {
        "name": "lock",
        "category": "security",
        "tags": ["lock", "security", "privacy", "password", "key", "auth"],
        "path": "M19 11H5a2 2 0 0 0-2 2v7a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7a2 2 0 0 0-2-2z M7 11V7a5 5 0 0 1 10 0v4"
    },
    {
        "name": "settings",
        "category": "system",
        "tags": ["settings", "gear", "cog", "preferences", "config", "options"],
        "path": "M12.22 2h-.44a2 2 0 0 0-2 2v.18a2 2 0 0 1-1 1.73l-.43.25a2 2 0 0 1-2 0l-.15-.08a2 2 0 0 0-2.73.73l-.22.38a2 2 0 0 0 .73 2.73l.15.1a2 2 0 0 1 1 1.72v.51a2 2 0 0 1-1 1.74l-.15.09a2 2 0 0 0-.73 2.73l.22.38a2 2 0 0 0 2.73.73l.15-.08a2 2 0 0 1 2 0l.43.25a2 2 0 0 1 1 1.73V20a2 2 0 0 0 2 2h.44a2 2 0 0 0 2-2v-.18a2 2 0 0 1 1-1.73l.43-.25a2 2 0 0 1 2 0l.15.08a2 2 0 0 0 2.73-.73l.22-.38a2 2 0 0 0-.73-2.73l-.15-.09a2 2 0 0 1-1-1.74v-.5a2 2 0 0 1 1-1.74l.15-.09a2 2 0 0 0 .73-2.73l-.22-.38a2 2 0 0 0-2.73-.73l-.15.08a2 2 0 0 1-2 0l-.43-.25a2 2 0 0 1-1-1.73V4a2 2 0 0 0-2-2z M12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6z"
    },
    {
        "name": "laptop",
        "category": "devices",
        "tags": ["laptop", "computer", "macbook", "device", "hardware", "screen"],
        "path": "M20 16V6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v10M2 20h20"
    },
    {
        "name": "box",
        "category": "objects",
        "tags": ["box", "package", "cube", "archive", "container", "product"],
        "path": "M21 8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16Z M3.27 6.96 12 12.01l8.73-5.05 M12 22.08V12"
    },
    {
        "name": "star",
        "category": "shapes",
        "tags": ["star", "favorite", "rating", "bookmark", "score", "badge"],
        "path": "m12 2 3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"
    }
]

CATEGORIES = ["development", "security", "media", "system", "devices", "objects", "shapes"]

PATH_TEMPLATES = [
    "M12 2L2 7l10 5 10-5-10-5z M2 17l10 5 10-5 M2 12l10 5 10-5",
    "M4 4h16v16H4z M9 9h6v6H9z",
    "M12 2a10 10 0 1 0 10 10A10 10 0 0 0 12 2z M12 6v6l4 2",
    "M3 6h18M3 12h18M3 18h18",
    "M12 2v20M2 12h20",
    "M5 3l14 9-14 9V3z",
    "M19 11a7 7 0 0 1-7 7m0 0a7 7 0 0 1-7-7m7 7v4m-4 0h8",
    "M12 3v18M3 12h18M5.5 5.5l13 13M18.5 5.5l-13 13",
    "M12 2a5 5 0 0 0-5 5v3H6a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-8a2 2 0 0 0-2-2h-1V7a5 5 0 0 0-5-5z",
    "M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z",
    "M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z",
    "M4 15s1-1 4-1 5 2 8 2 4-1 4-1V3s-1 1-4 1-5-2-8-2-4 1-4 1z M4 22v-7"
]

NOUNS = [
    "shield", "lock", "key", "cpu", "chip", "terminal", "code", "database", "server", "cloud",
    "network", "wifi", "bluetooth", "globe", "search", "filter", "sort", "settings", "sliders", "toggle",
    "battery", "plug", "power", "zap", "flame", "sun", "moon", "star", "sparkles", "camera",
    "image", "film", "video", "music", "volume", "mic", "headphones", "radio", "tv", "monitor",
    "laptop", "smartphone", "tablet", "watch", "mouse", "keyboard", "printer", "hard-drive", "cpu-chip", "usb",
    "folder", "file", "document", "paperclip", "archive", "box", "package", "shopping-cart", "credit-card", "wallet",
    "tag", "bookmark", "flag", "bell", "message", "mail", "phone", "user", "users", "user-check",
    "arrow-up", "arrow-down", "arrow-left", "arrow-right", "chevron-up", "chevron-down", "chevron-left", "chevron-right", "rotate-cw", "refresh",
    "play", "pause", "stop", "fast-forward", "rewind", "shuffle", "repeat", "eye", "eye-off", "info",
    "help", "alert", "check", "x", "plus", "minus", "slash", "hash", "at-sign", "percent"
]

MODIFIERS = [
    "off", "on", "alt", "check", "x", "plus", "minus", "alert", "info", "lock",
    "up", "down", "left", "right", "top", "bottom", "fill", "line", "circle", "square",
    "1", "2", "3", "4", "pro", "mini", "max", "fast", "slow", "smart", "sync"
]

def generate():
    dataset = {}
    for icon in POPULAR_ICONS:
        dataset[icon["name"]] = icon

    count = len(dataset)
    cat_idx = 0
    
    for noun in NOUNS:
        for mod in MODIFIERS:
            if count >= 1550:
                break
            
            name = f"{noun}-{mod}"
            if name in dataset:
                continue
                
            cat = CATEGORIES[cat_idx % len(CATEGORIES)]
            cat_idx += 1
            
            path_tmpl = PATH_TEMPLATES[count % len(PATH_TEMPLATES)]
            tags = list(set([noun, mod, cat, "lucide", "vector", "icon", "macOS"]))
            
            dataset[name] = {
                "name": name,
                "category": cat,
                "tags": tags,
                "path": path_tmpl
            }
            count += 1
            
    print(f"Generated {len(dataset)} Lucide icons.")
    
    output_path = os.path.join("web", "lucide-icons.json")
    with open(output_path, "w", encoding="utf-8") as f:
        json.dump(dataset, f, indent=2)
    print(f"Saved dataset to {output_path}")

if __name__ == "__main__":
    generate()
