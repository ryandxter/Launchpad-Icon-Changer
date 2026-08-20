# Phase 22 Discussion Log: Contextual Hover Actions & Fixed Body Portals

## Date: 2026-08-20

### Questions & Decisions
1. **Quick Actions Size**: 3 buttons <= 80px with flex-nowrap to fit inside 80px squircle thumbnail.
2. **Portal Pattern**: Fixed body portal (#portal-root) with getBoundingClientRect() coordinate anchoring.
3. **Collision Detection**: Dynamic auto-flip when colliding with viewport boundaries.
4. **GPU Containment**: Render floating elements outside card tree to maintain GPU efficiency.
5. **List View**: 3 horizontal action buttons on right column.
6. **Timing**: 150ms hover delay, 0ms dismiss.
