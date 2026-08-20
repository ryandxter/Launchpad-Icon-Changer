# Phase 14: Liquid Dark Glass Design System, Micro-Interactions & Doppelrand Geometry — UI Specification & Design Tokens Contract

**Domain:** macOS Sequoia Liquid Dark Glassmorphism / Pure Monochrome Minimal Tokens / Doppelrand Double-Bezel Geometry / GPU-Safe Hybrid Blur  
**Author:** AAS UI-UX Design Lead & Desktop Architecture Specialist  
**Target Codebase:** `/Users/chiio/VSCode/launchpad-ico`  
**Date:** 2026-08-20  
**Status:** Approved & Grounded  

---

## 1. Executive Visual Contract

The **Launchpad Icon Studio** user interface adopts the **Pure Monochrome Minimal (Apple Pro Display XDR / Linear style)** visual aesthetic.

### Core Visual Principles:
- **Obsidian Dark Foundation:** True obsidian black backdrops (`#09090b` / `#000000`) creating infinite contrast ratio against Retina displays.
- **Doppelrand Double-Bezel Architecture:** Layered 1px outer hairline border (`rgba(255, 255, 255, 0.08)`) with 1px inner specular highlight (`inset 0 1px 1px 0 rgba(255, 255, 255, 0.15)`).
- **Pure Monochrome Palette:** Neutral zinc/silver text and accents (`#ffffff`, `#f4f4f5`, `#a1a1aa`, `#71717a`) ensuring user application icons remain the uncompromised heroes of the workspace.
- **GPU-Safe Hybrid Blur:** Top-level chrome (Header, Sidebar, Floating Toast) uses 32px liquid glass blur; repeating cards and viewport items use semi-transparent solid tokens (`rgba(24, 24, 27, 0.75)`) and `contain: paint layout`.
- **Floating Island Feedback:** Top-right glass capsule toast system (`fixed top-5 right-5 z-50`) with auto-dismiss countdown progress bars and contextual rollback actions.

---

## 2. Color Palette & Token Contract

### 2.1 OLED Obsidian Dark Mode (Default)

```css
:root,
html.dark {
  color-scheme: dark;

  /* Pure Monochrome Minimal Surface Hierarchy */
  --bg-app: #09090b;                            /* Deep obsidian pitch canvas */
  --bg-surface: #121215;                        /* HeaderBar & Sidebar glass */
  --bg-surface-elevated: #18181b;               /* Inspector & Modal dialogs */
  --bg-card: rgba(24, 24, 27, 0.75);            /* Semi-transparent solid zinc-900 */
  --bg-card-hover: rgba(39, 39, 42, 0.85);      /* Hovered card fill */
  --bg-card-active: #27272a;                    /* Pressed card fill */
  --bg-glass-overlay: rgba(9, 9, 11, 0.80);     /* Modal backdrop overlay */

  /* Hairlines, Borders & Specular Sheen */
  --border-hairline: rgba(255, 255, 255, 0.08); /* Outer hairline bezel */
  --border-glass: rgba(255, 255, 255, 0.12);    /* Standard card border */
  --border-glass-hover: rgba(255, 255, 255, 0.24); /* Hovered border glow */
  --border-focus: rgba(255, 255, 255, 0.40);    /* Keyboard focus ring */

  /* High-Contrast Typography */
  --text-primary: #f4f4f5;                      /* Zinc-100 primary text */
  --text-secondary: #a1a1aa;                    /* Zinc-400 secondary metadata */
  --text-muted: #71717a;                        /* Zinc-500 placeholder/muted */
  --text-disabled: #3f3f46;                     /* Zinc-700 disabled state */

  /* Monochrome Primary Accents */
  --color-primary: #ffffff;                     /* Pure white primary active */
  --color-on-primary: #09090b;                  /* Deep dark text on active */
  --color-primary-container: #27272a;           /* Zinc-800 active pill background */
  --color-on-primary-container: #f4f4f5;        /* Zinc-100 active pill text */

  /* Functional Status Accents */
  --color-success: #34d399;                     /* Emerald-400 success indicator */
  --color-error: #f87171;                       /* Red-400 error indicator */
  --color-warning: #fbbf24;                     /* Amber-400 warning indicator */
  --color-info: #38bdf8;                        /* Sky-400 info indicator */

  /* Ambient Mesh Lighting Tokens */
  --ambient-orb-primary: rgba(255, 255, 255, 0.05);
  --ambient-orb-secondary: rgba(228, 228, 231, 0.04);
  --ambient-orb-tertiary: rgba(161, 161, 170, 0.03);

  /* Doppelrand Box Shadows */
  --shadow-inset-sheen: inset 0 1px 1px 0 rgba(255, 255, 255, 0.15);
  --shadow-glass: 0 8px 32px rgba(0, 0, 0, 0.50);
  --shadow-dock: 0 20px 50px rgba(0, 0, 0, 0.70);
  --shadow-toast: 0 16px 40px -8px rgba(0, 0, 0, 0.65);
}
```

### 2.2 Clean High-Contrast Light Mode

```css
html.light {
  color-scheme: light;

  /* High-Contrast Silver-Gray Surface Hierarchy */
  --bg-app: #f8f9fa;                            /* Clean silver canvas base */
  --bg-surface: #ffffff;                        /* Pure white header/sidebar */
  --bg-surface-elevated: #f4f4f5;               /* Zinc-100 elevated panels */
  --bg-card: rgba(255, 255, 255, 0.85);         /* Translucent white glass card */
  --bg-card-hover: rgba(255, 255, 255, 0.98);   /* Opaque hover state */
  --bg-card-active: #e4e4e7;                    /* Pressed zinc-200 */
  --bg-glass-overlay: rgba(248, 249, 250, 0.85);/* Modal backdrop overlay */

  /* Hairlines, Borders & Specular Sheen */
  --border-hairline: rgba(0, 0, 0, 0.06);       /* Outer hairline bezel */
  --border-glass: rgba(0, 0, 0, 0.10);          /* Standard card border */
  --border-glass-hover: rgba(0, 0, 0, 0.18);    /* Hovered border glow */
  --border-focus: rgba(0, 0, 0, 0.35);          /* Focus ring */

  /* High-Contrast Typography */
  --text-primary: #09090b;                      /* Zinc-950 deep text */
  --text-secondary: #52525b;                    /* Zinc-600 secondary metadata */
  --text-muted: #71717a;                        /* Zinc-500 placeholder/muted */
  --text-disabled: #a1a1aa;                     /* Zinc-400 disabled */

  /* Monochrome Primary Accents */
  --color-primary: #09090b;                     /* Deep obsidian primary */
  --color-on-primary: #ffffff;                  /* Pure white text on primary */
  --color-primary-container: #e4e4e7;           /* Zinc-200 active pill background */
  --color-on-primary-container: #09090b;        /* Zinc-950 active pill text */

  /* Functional Status Accents */
  --color-success: #059669;                     /* Emerald-600 */
  --color-error: #dc2626;                       /* Red-600 */
  --color-warning: #d97706;                     /* Amber-600 */
  --color-info: #0284c7;                        /* Sky-600 */

  /* Ambient Mesh Lighting Tokens */
  --ambient-orb-primary: rgba(0, 0, 0, 0.03);
  --ambient-orb-secondary: rgba(0, 0, 0, 0.02);
  --ambient-orb-tertiary: rgba(0, 0, 0, 0.015);

  /* Doppelrand Box Shadows */
  --shadow-inset-sheen: inset 0 1px 1px 0 rgba(255, 255, 255, 0.90);
  --shadow-glass: 0 8px 30px rgba(0, 0, 0, 0.05);
  --shadow-dock: 0 20px 50px rgba(0, 0, 0, 0.12);
  --shadow-toast: 0 16px 36px -6px rgba(0, 0, 0, 0.10);
}
```

---

## 3. Doppelrand Geometry & Box-Shadow Specifications

### 3.1 Utility Classes Contract

```css
/* 1. Base Doppelrand Container */
.doppel-card {
  position: relative;
  background-color: var(--bg-card);
  border: 1px solid var(--border-glass);
  box-shadow: var(--shadow-inset-sheen), var(--shadow-glass);
  border-radius: 12px;
  contain: paint layout;
  transition: all 0.2s cubic-bezier(0.16, 1, 0.3, 1);
}

/* 2. Interactive Doppelrand Card (AppCards, Explorer Items) */
.doppel-card-interactive {
  position: relative;
  background-color: var(--bg-card);
  border: 1px solid var(--border-glass);
  box-shadow: var(--shadow-inset-sheen), var(--shadow-glass);
  border-radius: 12px;
  contain: paint layout;
  cursor: pointer;
  user-select: none;
  transition: border-color 0.2s cubic-bezier(0.16, 1, 0.3, 1),
              background-color 0.2s cubic-bezier(0.16, 1, 0.3, 1),
              box-shadow 0.2s cubic-bezier(0.16, 1, 0.3, 1),
              transform 0.15s cubic-bezier(0.16, 1, 0.3, 1);
}

.doppel-card-interactive:hover {
  background-color: var(--bg-card-hover);
  border-color: var(--border-glass-hover);
  box-shadow: inset 0 1px 1px 0 rgba(255, 255, 255, 0.25), 0 12px 36px rgba(0, 0, 0, 0.55);
}

.doppel-card-interactive:active {
  transform: scale(0.985);
  background-color: var(--bg-card-active);
}

/* 3. Doppelrand Pill Button */
.doppel-pill {
  position: relative;
  display: inline-flex;
  align-items: center;
  gap: 6px;
  border-radius: 9999px;
  border: 1px solid var(--border-glass);
  box-shadow: var(--shadow-inset-sheen);
  contain: paint;
  transition: all 0.2s cubic-bezier(0.16, 1, 0.3, 1);
}

.doppel-pill:hover {
  border-color: var(--border-glass-hover);
  box-shadow: inset 0 1px 1px 0 rgba(255, 255, 255, 0.28);
}

/* 4. Doppelrand Form Input */
.doppel-input {
  background-color: var(--bg-card);
  border: 1px solid var(--border-glass);
  box-shadow: inset 0 1px 2px 0 rgba(0, 0, 0, 0.3);
  border-radius: 8px;
  color: var(--text-primary);
  outline: none;
  transition: border-color 0.15s ease, box-shadow 0.15s ease;
}

.doppel-input:focus {
  border-color: var(--border-focus);
  box-shadow: inset 0 1px 2px 0 rgba(0, 0, 0, 0.3), 0 0 0 2px rgba(255, 255, 255, 0.15);
}
```

---

## 4. GPU Containment & Hybrid Blur Hierarchy

```
┌─────────────────────────────────────────────────────────────────────────────┐
│  Tier 1: Fixed Shell Chrome                                                 │
│  - HeaderBar (h-[52px])           ──► backdrop-filter: blur(32px)           │
│  - NavSidebar (w-[240px])         ──► backdrop-filter: blur(32px)           │
│  - ToastSystem (fixed top-5)      ──► backdrop-filter: blur(32px)           │
├─────────────────────────────────────────────────────────────────────────────┤
│  Tier 2: Viewport Items & Grids (Zero Backdrop Blur)                        │
│  - AppExplorerView Grid (100+ cards) ──► Solid translucent + contain: paint │
│  - AppCard (.doppel-card-interactive)──► Solid translucent + contain: paint │
│  - RightInspector Panels             ──► Solid translucent + contain: paint │
└─────────────────────────────────────────────────────────────────────────────┘
```

---

## 5. Ambient Mesh Backdrop & Pulse Keyframes

### 5.1 Ambient Mesh HTML & CSS Layout (`AmbientBackdrop.ts`)

```typescript
// AmbientBackdrop DOM Layout
<div id="ambient-backdrop" class="fixed inset-0 pointer-events-none overflow-hidden z-[-1] select-none">
  <!-- Base Obsidian Canvas Base -->
  <div class="absolute inset-0 bg-[#09090b] dark:bg-[#09090b] light:bg-[#f8f9fa] transition-colors duration-500">
    <!-- Pulsing Radial Orbs Layer -->
    <div class="absolute inset-0 animate-pulse-glow" style="background: 
      radial-gradient(circle at 15% 15%, var(--ambient-orb-primary) 0%, transparent 45%),
      radial-gradient(circle at 85% 45%, var(--ambient-orb-secondary) 0%, transparent 50%),
      radial-gradient(circle at 50% 90%, var(--ambient-orb-tertiary) 0%, transparent 40%);">
    </div>
    <!-- Anti-Posterization Micro-Noise Dither -->
    <div class="absolute inset-0 opacity-[0.018] mix-blend-overlay noise-layer"></div>
  </div>
</div>
```

### 5.2 Breathing Pulse Keyframe Animation (`animations.css`)

```css
@keyframes pulse-glow {
  0%, 100% {
    opacity: 0.55;
    transform: scale(1) translateZ(0);
  }
  50% {
    opacity: 0.85;
    transform: scale(1.03) translateZ(0);
  }
}

.animate-pulse-glow {
  animation: pulse-glow 10s ease-in-out infinite;
  will-change: opacity, transform;
}
```

---

## 6. Kinetic Motion & Spring Physics Curves

### 6.1 Apple Spring Easing Tokens (`theme.css`)

```css
@theme {
  --ease-spring: cubic-bezier(0.32, 0.72, 0, 1);       /* Smooth kinetic settling */
  --ease-spring-snappy: cubic-bezier(0.16, 1, 0.3, 1); /* Apple HIG snappy trigger */
  --ease-spring-bounce: cubic-bezier(0.34, 1.56, 0.64, 1); /* Subtle button micro-bounce */
}
```

### 6.2 Transition Helper Classes

```css
.transition-spring {
  transition: all 0.35s cubic-bezier(0.32, 0.72, 0, 1);
}

.transition-spring-snappy {
  transition: all 0.2s cubic-bezier(0.16, 1, 0.3, 1);
}

.transition-transform-spring {
  transition: transform 0.2s cubic-bezier(0.16, 1, 0.3, 1);
}
```

---

## 7. Floating Island Toast System UI & Component Layout

### 7.1 Toast Portal Architecture (`ToastSystem.ts`)

```
┌─────────────────────────────────────────────────────────────────────────────┐
│  Top-Right Toast Portal (fixed top-5 right-5 z-50 flex flex-col gap-2.5)    │
│                                                                             │
│  ┌───────────────────────────────────────────────────────────────────────┐  │
│  │ [● Check]  Studio Icon Injected                              [ ✕ ]    │  │
│  │            Retina custom icon applied to Xcode.app                    │  │
│  │                                                                       │  │
│  │            [ ⟲ Rollback ]   [ ↗ Reveal in Finder ]                    │  │
│  │ ────────────────────────────────────────────────────────────────────  │  │
│  │ ▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓░░░░░░░░░░░ (Auto-Dismiss Progress)    │  │
│  └───────────────────────────────────────────────────────────────────────┘  │
└─────────────────────────────────────────────────────────────────────────────┘
```

### 7.2 Toast Structure & CSS Contract

- **Portal Position:** `fixed top-5 right-5 z-50 flex flex-col gap-2.5 max-w-sm w-[calc(100%-2.5rem)] pointer-events-none`
- **Card Container:**
  - Classes: `pointer-events-auto relative overflow-hidden rounded-xl backdrop-blur-2xl bg-zinc-900/90 dark:bg-zinc-900/90 light:bg-white/95 border border-white/10 dark:border-white/10 light:border-black/10 shadow-2xl p-3.5 flex flex-col gap-2 animate-toast-enter transition-all select-none`
  - Doppelrand: `box-shadow: inset 0 1px 1px 0 rgba(255, 255, 255, 0.15), 0 16px 40px -8px rgba(0, 0, 0, 0.65)`
- **Header Row:**
  - Status Icon Badge (`w-7 h-7 rounded-lg flex items-center justify-center text-xs font-bold shrink-0`)
  - Title (`text-xs font-semibold text-zinc-100 dark:text-zinc-100 light:text-zinc-900 truncate`)
  - Message (`text-xs text-zinc-400 dark:text-zinc-400 light:text-zinc-600 break-words leading-relaxed`)
  - Close Button (`text-zinc-500 hover:text-zinc-200 dark:text-zinc-500 dark:hover:text-zinc-200 p-1 text-xs cursor-pointer`)
- **Action Buttons Toolbar:**
  - Secondary Action (`text-xs font-semibold px-2.5 py-1 rounded-md bg-zinc-800 hover:bg-zinc-700 text-zinc-200 border border-white/5 transition-colors cursor-pointer`)
- **Auto-Dismiss Progress Bar:**
  - Hairline bar anchored to the bottom edge (`absolute bottom-0 left-0 right-0 h-0.5 bg-white/20 dark:bg-white/20 light:bg-black/15`)
  - Animated countdown via CSS width keyframe (`animation: progress-bar-countdown linear forwards`).

### 7.3 Toast Keyframe Animations (`animations.css`)

```css
@keyframes toast-slide-in {
  from {
    opacity: 0;
    transform: translate3d(24px, 0, 0) scale(0.96);
  }
  to {
    opacity: 1;
    transform: translate3d(0, 0, 0) scale(1);
  }
}

@keyframes toast-slide-out {
  from {
    opacity: 1;
    transform: translate3d(0, 0, 0) scale(1);
  }
  to {
    opacity: 0;
    transform: translate3d(20px, 0, 0) scale(0.94);
  }
}

@keyframes progress-countdown {
  from {
    width: 100%;
  }
  to {
    width: 0%;
  }
}

.animate-toast-enter {
  animation: toast-slide-in 0.25s cubic-bezier(0.16, 1, 0.3, 1) forwards;
}

.animate-toast-exit {
  animation: toast-slide-out 0.2s cubic-bezier(0.16, 1, 0.3, 1) forwards;
}
```

---

## 8. Typography Hierarchy & Micro-Interactions

| UI Element | Font Family | Size | Weight | Color (Dark / Light) | Line Height | Tracking |
|---|---|---|---|---|---|---|
| **App Brand Title** | Nunito Sans / Plus Jakarta | `15px` | `800` | `#ffffff` / `#09090b` | `20px` | `-0.02em` |
| **Header Breadcrumb** | Geist Sans | `12px` | `600` | `#f4f4f5` / `#09090b` | `16px` | `-0.01em` |
| **Sidebar Section Header** | Geist Sans | `10px` | `700` | `#71717a` / `#71717a` | `14px` | `+0.06em` (Uppercase) |
| **Sidebar Nav Label** | Geist Sans | `13px` | `500` | `#a1a1aa` / `#52525b` | `18px` | `0` |
| **Active Nav Pill Text** | Geist Sans | `13px` | `600` | `#f4f4f5` / `#09090b` | `18px` | `0` |
| **Card App Title** | Geist Sans | `12px` | `600` | `#f4f4f5` / `#09090b` | `16px` | `-0.01em` |
| **Card Metadata Subtitle** | Geist Sans | `10px` | `400` | `#71717a` / `#71717a` | `14px` | `0` |
| **Badge Counter** | Geist Mono | `10px` | `600` | `#a1a1aa` / `#52525b` | `12px` | `0` |
| **Toast Title** | Geist Sans | `12px` | `600` | `#f4f4f5` / `#09090b` | `16px` | `0` |
| **Toast Body** | Geist Sans | `11px` | `400` | `#a1a1aa` / `#52525b` | `15px` | `0` |

---

## 9. Accessibility & Reduced Motion Contract

When the user enables **Reduce Motion** in macOS System Settings:
1. `MotionEngine.isReducedMotion()` returns `true`.
2. `Lenis` smooth inertia scrolling is completely bypassed; standard instant scrolling is restored.
3. CSS `@media (prefers-reduced-motion: reduce)` overrides:
   - Sets animation durations to `0.01ms`.
   - Disables `@keyframes pulse-glow` ambient breathing.
   - Replaces toast slide translations with instant alpha fades.
4. Color contrast compliance:
   - Primary text (`#f4f4f5` on `#09090b`) delivers **18.2:1 contrast ratio**, exceeding WCAG AAA standards.
   - Secondary text (`#a1a1aa` on `#18181b`) delivers **7.4:1 contrast ratio**, exceeding WCAG AA standards.

---

*Phase 14 UI Specification approved & ready for plan generation.*
