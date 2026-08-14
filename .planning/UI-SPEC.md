# UI Design Contract: Icon Studio 3-Column Studio Workbench & Earth Liquid Glass Theme

## 1. Color Palette & Token Contract (Absolute Reference)

| Token Name | Hex / Value | Semantic Role |
|---|---|---|
| `--color-primary` | `#4a7c59` | Earthy Forest / Matcha Green (Primary CTA, Active states, Brand title) |
| `--color-on-primary` | `#ffffff` | Text / Icon on primary surfaces |
| `--color-primary-container` | `#cce8d0` | Soft Sage container background |
| `--color-on-primary-container` | `#06210f` | High contrast dark green text on sage container |
| `--color-secondary` | `#526350` | Slate Olive green |
| `--color-on-secondary` | `#ffffff` | Text on secondary surfaces |
| `--color-secondary-container` | `#d5e8d1` | Secondary light accent container |
| `--color-on-secondary-container` | `#111f0f` | Text on secondary container |
| `--color-tertiary` | `#39656d` | Deep Teal / Sea Pine accent |
| `--color-on-tertiary` | `#ffffff` | Text on tertiary surfaces |
| `--color-tertiary-container` | `#bcebf4` | Light teal container background |
| `--color-on-tertiary-container` | `#001f24` | Text on light teal container |
| `--color-surface` | `#f8fbf2` | Soft warm organic sage-white surface |
| `--color-on-surface` | `#191d17` | Dark charcoal text on surface |
| `--color-surface-variant` | `#dee5d9` | Subtle muted surface |
| `--color-on-surface-variant` | `#424940` | Medium-dark text on surface variant |
| `--color-outline` | `#72796f` | Neutral outline & slider tracks |
| `--color-outline-variant` | `#c2c9bd` | Light hairline borders |
| `--color-background` | `#f8fbf2` | App canvas background |
| `--color-on-background` | `#191d17` | Text on app canvas background |
| `--color-surface-container-lowest` | `#ffffff` | Pure white card surface |
| `--color-surface-container-low` | `#f2f4ec` | Low elevation container |
| `--color-surface-container` | `#ecede7` | Default container fill |
| `--color-surface-container-high` | `#e6e8e2` | Elevated container fill |
| `--color-surface-container-highest` | `#e0e3dc` | Highest elevation container |
| `--color-glass-bg` | `rgba(255, 255, 255, 0.7)` | Light frosted glass surface |
| `--color-glass-border` | `rgba(0, 0, 0, 0.08)` | Light frosted glass border |
| `--color-liquid-pink` | `#F472B6` | Liquid pink badge / dock accent |
| `--color-liquid-cyan` | `#22D3EE` | Liquid cyan badge / dock accent |
| `--color-liquid-purple` | `#A855F7` | Liquid purple badge / dock accent |
| `--color-error` | `#ba1a1a` | High priority error red |
| `--color-on-error` | `#ffffff` | Text on error red |
| `--color-error-container` | `#ffdad6` | Soft error red container |
| `--color-on-error-container` | `#410002` | Dark text on error red container |

### Dark Mode Semantic Mapping
| Token Name | Hex / Value | Semantic Role |
|---|---|---|
| `--color-background` | `#0c140e` | Deep obsidian forest black |
| `--color-surface` | `#111914` | Deep forest dark surface |
| `--color-on-surface` | `#f2f6ee` | Crisp light text |
| `--color-glass-bg` | `rgba(18, 26, 20, 0.75)` | Dark frosted glass surface |
| `--color-glass-border` | `rgba(255, 255, 255, 0.12)` | Subtle glass hairline border |
| `--color-primary` | `#68a679` | Bright forest matcha green |
| `--color-primary-container` | `#1b3022` | Dark sage container |

---

## 2. Typography Hierarchy

- **Font Family:** `Nunito Sans` with system fallback (`-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif`).
- **Icon Typography:** `Material Symbols Outlined` + Lucide vector SVG icons.
- **Display:** `64px`, Line Height `1.1`, Letter Spacing `-0.04em`, Weight `800`.
- **Headline-LG:** `32px` (`24px` mobile), Line Height `1.2`, Weight `700`.
- **Body-LG:** `18px`, Line Height `1.6`, Weight `400`.
- **Body-MD:** `16px`, Line Height `1.5`, Weight `400`.
- **Label-MD:** `14px`, Line Height `1`, Letter Spacing `0.02em`, Weight `600`.
- **Caption:** `12px`, Line Height `1.4`, Weight `500`.

---

## 3. Layout Architecture: 3-Column Studio Workbench

```
+----------------------------------------------------------------------------------------------------------------+
| TopNavBar (h-16 sticky glass): [Icon Studio]  [Editor | Canvas | macosicons.com | API]    [Online | Theme | Dock]  |
+----------------------------------------------------------------------------------------------------------------+
| Main Studio Grid (h-[calc(100vh-4rem)] p-4/6 gap-4/6 max-w-container-max flex flex-row overflow-hidden):    |
|                                                                                                                |
|  [Left Column (w-80 lg:w-[340px])]   |   [Center Column (flex-1)]         |   [Right Column (w-80 lg:w-[380px])] |
|  - Search Applications Box           |   - Retina Studio Header           |   - AGY AI Generator Box             |
|  - Category Pills (All/Custom/Native)|   - 1024x1024 Squircle Hero Canvas |     * Prompt Textarea + Suggestions  |
|  - Selection Toolbar & Batch CTA     |   - Gradient & Sheen Controls      |     * 6 Style Presets (Glass/Clay/..)|
|  - Scrollable macOS App Cards List   |   - Vector Icon & Lucide Picker    |     * "Generate Icon" Button         |
|                                      |   - Actions (Reset/Export/Inject)  |   - Live macOS Dock Preview          |
|                                      |                                    |     * Glass Dock with bouncy icons   |
|                                      |                                    |     * Active Canvas Live Mirror      |
+----------------------------------------------------------------------------------------------------------------+
```

---

## 4. Component Interfaces & Interactions

1. **TopNavBar**:
   - Sticky glass navbar with blur `50px`.
   - Brand logo and green title `Icon Studio`.
   - Navigation tabs: `Editor`, `Canvas`, `macosicons.com`, `API Playground`, `Maintenance`.
   - Action icons: Server status (`cloud_done`), Notifications/Maintenance (`notifications`), Theme Switcher (`light_mode`/`dark_mode`), Refresh Dock.

2. **Left Column (App Selection & Batch Management)**:
   - Live query fuzzy search over scanned macOS applications.
   - Filter chips: `All`, `Custom`, `Native`, `Running`.
   - Selection bar with Select Filtered, Deselect, batch auto-match & inject buttons.
   - Smooth scrollable app list with application icons, bundle IDs, status badges, checkboxes, and 1-click action triggers.

3. **Center Column (Retina Studio Canvas)**:
   - High-DPI Squircle Canvas Viewport backed by 1024×1024 HTML5 Canvas with Apple continuous superellipse math ($n=4.5$).
   - Live real-time sliders for Gradient Angle, Glass Shine Arc (with % value), Shadow Blur/Opacity, and Vector Stroke/Scale/Glow.
   - Quick symbol chips and 1,500+ Lucide vector icon picker modal.
   - Export Master PNG, Export ICNS, and 1-Click Inject.

4. **Right Column (AGY AI Generator & Live macOS Dock Preview)**:
   - AGY AI prompt input with quick style presets (`3D Glass`, `Minimal`, `Neumorphic`, `Cyberpunk`, `Golden Luxury`, `Synthwave`).
   - "Generate Icon" CTA button with live backend synthesis.
   - Live macOS Dock Shelf with active app dots, parabolic magnification spring hover physics, and live active preview of the generated/canvas icon right in the dock shelf!

5. **Cloud Gallery & Playground Views**:
   - `macosicons.com` tab smoothly displays the 10,000+ community gallery grid.
   - Developer API Playground modal allows interactive HTTP execution of all REST API endpoints.
