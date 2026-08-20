# Phase 21 Discussion Log: Accessibility & Native Momentum Scroll Engine

## Date: 2026-08-20

### Questions & Decisions
1. **Scroll Engine**: 100% native hardware-accelerated CSS momentum scrolling; Lenis completely removed.
2. **Scrollbar Style**: Native macOS-like auto-hiding scrollbar (fades in on scroll, invisible when idle).
3. **Drag Region**: Confined to HeaderBar whitespace with `.app-no-drag` on all interactive and scrollable content.
4. **Overscroll Behavior**: `contain` enforced on all viewports.
5. **Keyboard Accessibility**: `tabindex="0"` with arrow keys, page keys, and home/end navigation.
6. **Scroll-to-Top**: Floating button appears after 400px scroll.
