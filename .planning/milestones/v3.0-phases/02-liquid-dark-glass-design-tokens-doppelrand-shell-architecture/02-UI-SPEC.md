# Phase 2 UI Design Contract (UI-SPEC.md)

**Phase:** 02-liquid-dark-glass-design-tokens-doppelrand-shell-architecture  
**Status:** Locked Contract  
**Design Philosophy:** AAS Product Design Studio (Apple Liquid Glass & Linear Haptic Aesthetics)

---

## 1. Visual Hierarchy & Color Tokens

### 1.1 Dual Theme Palette

| Token | Dark Mode (OLED) | Light Mode (Studio) | Purpose |
| :--- | :--- | :--- | :--- |
| `--bg-app` | `#050505` | `#F8FAFC` | Deepest root background canvas |
| `--bg-surface` | `#0B0D14` | `#FFFFFF` | Primary container surface |
| `--bg-card` | `rgba(18, 22, 34, 0.72)` | `rgba(255, 255, 255, 0.88)` | Liquid glass card background |
| `--bg-card-hover` | `rgba(28, 34, 52, 0.85)` | `rgba(248, 250, 252, 0.95)` | Interactive card hover state |
| `--border-hairline` | `rgba(255, 255, 255, 0.08)` | `rgba(0, 0, 0, 0.06)` | Ultra-thin structural dividers |
| `--border-glass` | `rgba(255, 255, 255, 0.12)` | `rgba(0, 0, 0, 0.10)` | Glass card perimeter border |
| `--text-primary` | `#FFFFFF` | `#0F172A` | Primary titles and high-emphasis copy |
| `--text-secondary` | `rgba(255, 255, 255, 0.75)` | `#475569` | Body text and secondary captions |
| `--text-muted` | `rgba(255, 255, 255, 0.45)` | `#94A3B8` | Subtitles, keyboard shortcuts, disabled |
| `--accent-purple` | `#8B5CF6` | `#7C3AED` | Primary brand accent and focus ring |
| `--accent-cyan` | `#06B6D4` | `#0891B2` | Studio secondary glow and live indicator |
| `--accent-emerald` | `#10B981` | `#059669` | Success notifications and online badge |
| `--accent-rose` | `#F43F5E` | `#E11D48` | Danger / Error alerts |

### 1.2 Contrast & Accessibility
- All primary text on `--bg-card` meets **WCAG AAA** (minimum 7:1 ratio).
- Focusable interactive elements feature an unambiguous focus ring: `ring-2 ring-brand-purple/60 ring-offset-2 ring-offset-black`.
- Icon-only action buttons carry mandatory `aria-label` attributes.

---

## 2. Typography Hierarchy

| Level | Font Stack | Size / Line-Height | Weight | Letter Spacing |
| :--- | :--- | :--- | :--- | :--- |
| **Hero Title** | `Geist Sans`, `Plus Jakarta Sans` | `28px / 36px` | 700 (Bold) | `-0.03em` |
| **Section Header** | `Geist Sans`, `Plus Jakarta Sans` | `18px / 26px` | 600 (SemiBold) | `-0.02em` |
| **Card Title** | `Geist Sans` | `15px / 22px` | 600 (SemiBold) | `-0.01em` |
| **Body Text** | `Geist Sans` | `13px / 19px` | 400 (Regular) | `0em` |
| **Eyebrow / Badge**| `Geist Sans` | `11px / 14px` | 600 (SemiBold) | `+0.08em` (Uppercase) |
| **Code / Shortcode**| `Geist Mono` | `11px / 16px` | 500 (Medium) | `0em` |

---

## 3. Doppelrand Architecture & Component Geometry

### 3.1 Doppelrand Concentric Formula
```
Outer Shell:  border: 1px solid var(--border-glass)
              border-radius: 2rem (32px)
              padding: 6px (0.375rem)
              background: var(--bg-surface) / rgba(255,255,255,0.04)

Inner Core:   border-radius: calc(2rem - 0.375rem) = 1.625rem (26px)
              background: var(--bg-card)
              box-shadow: inset 0 1px 1px 0 rgba(255, 255, 255, 0.12)
```

### 3.2 Floating Island Navigation
- Detached pill with `mt-4`, `mx-auto`, `w-max`, `rounded-full`, and `px-4 py-2`.
- Contains:
  1. Brand Logo + Title (`macOS Icon Studio`)
  2. Live Backend Status Pill (`Server Online (8999)` / `Server Offline`)
  3. Tab Pill Switch (`🎨 Studio Canvas` vs `🌐 macosicons.com Gallery`)
  4. Auto Dark/Light Theme Toggle Pill with Sun/Moon icons
  5. Quick Refresh Action button

### 3.3 Toast Subsystem Geometry
- Positioned `fixed bottom-6 right-6 z-50` with vertical stack gap `gap-2`.
- Cards: `rounded-2xl`, `p-3.5`, `min-w-[280px]`, `backdrop-blur-2xl`, `border border-white/15`.
- Entrance animation: `enter-fade-up` with `cubic-bezier(0.32, 0.72, 0, 1)`.

---

## 4. Responsive Layout Breakpoints

- **Desktop (`>= 1180px`)**: 3-Column Studio Grid
  - Left Panel (`320px`): Applications List with fuzzy search, filters, selection count, and batch bar.
  - Center Panel (`flex-1 min-w-[540px]`): 512x512 Squircle Retina Canvas with gradient/fill tools and vector pickers.
  - Right Panel (`360px`): Live 3D macOS Dock simulator, export buttons, and quick actions.
- **Tablet / Laptop (`768px - 1179px`)**: 2-Column Split (Left: Apps list `300px`, Right: Canvas + Dock stacked).
- **Mobile (`< 768px`)**: Single Column vertical stack (`w-full`, `px-4`, `py-6`).

---

## 5. Motion Easing Tokens
- **Spring Primary**: `cubic-bezier(0.32, 0.72, 0, 1)` (duration: `350ms`)
- **Snappy Micro**: `cubic-bezier(0.16, 1, 0.3, 1)` (duration: `200ms`)
- **GPU Containment**: All list cards apply `contain: paint` and `will-change: transform` only during active animation.
