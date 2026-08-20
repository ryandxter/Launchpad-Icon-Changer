# Phase 13: macOS Sequoia Window Shell, Base Component Lifecycle & Multi-View Navigation - Context

**Gathered:** 2026-08-20
**Status:** Ready for planning

<domain>
## Phase Boundary

Establish the foundational 3-pane macOS desktop shell layout, component lifecycle framework (`BaseComponent`), traffic-light safe regions, collapsible sidebar, virtual view router, and companion right inspector panel.

</domain>

<decisions>
## Implementation Decisions

### Layout & Window Shell
- **D-01:** Implement 3-Pane Adaptive Desktop Shell adhering strictly to the Figma reference (`Launchpad-Icon-Customizer`): Collapsible Sidebar Navigation on the left, Main Viewport in the center, and Collapsible Companion Inspector on the right. Must be ultra-practical, intuitive, and responsive. — **Reversibility:** costly — Root layout container for entire renderer.
- **D-02:** Modern Sequoia Titlebar: Maintain strict 84px traffic-light clearance (`.traffic-light-clearance`), dynamic view breadcrumb in center, and quick search pill (`⌘K`) + appearance theme toggle in right header strip. Isolate `-webkit-app-region: drag` and add `.app-no-drag` to all interactive controls. — **Reversibility:** reversible

### Router & View Navigation
- **D-03:** Multi-View Router Caching: `MainViewportRouter` instantiates and caches persistent view controllers (`AppExplorerView`, `CanvasStudioView`, `CloudGalleryView`, `BatchWorkbenchView`) in memory/DOM using CSS visibility/hidden toggles. Guarantees 0ms instant view switching without destroying active input, scroll position, or canvas state. — **Reversibility:** costly — Influences view controller architecture.
- **D-04:** Docked Right Companion Inspector: Collapsible third column on the right toggled via `⌘I` and header button, housing active application metadata inspection and live Dock preview slots. — **Reversibility:** reversible

### Keyboard Navigation & Hotkeys
- **D-05:** macOS Standard Native Hotkeys: Support `⌘1`..`⌘4` (View switching), `⌘K` (Global Search Focus), `⌘S` (Toggle Sidebar collapse), `⌘I` (Toggle Inspector collapse), `⌘R` (Refresh Apps list), and `Escape` (Dismiss active modal/drawer). — **Reversibility:** reversible

### Component Lifecycle Architecture
- **D-06:** Strict `BaseComponent` OOP Base Class: Abstract lifecycle contract enforcing `render(): HTMLElement`, `mount(parent: HTMLElement)`, `destroy(): void`, and automatic unsubscription array (`unsubs: Array<() => void>`) to eliminate Nanostores memory leaks and zombie event listeners. — **Reversibility:** costly — Base class for all UI components.

### Claude's Discretion
- Responsive breakpoint threshold for auto-collapsing sidebar under 1100px window width.
- Specific transition durations and bezier timing functions for smooth sidebar/inspector slide animation (`cubic-bezier(0.16, 1, 0.3, 1)`).

</decisions>

<canonical_refs>
## Canonical References

**Downstream agents MUST read these before planning or implementing.**

### Design & Architecture Specifications
- `.planning/research/ARCHITECTURE.md` §1 — macOS Sequoia 3-Pane Adaptive Shell & Viewport Router Topology
- `.planning/research/STACK.md` §1 — Zero-Framework Vanilla TS & Nanostores Component Architecture
- `.planning/research/PITFALLS.md` §1-2 — Drag Region Click Hijacking & Event Listener Leak Mitigations
- `.planning/REQUIREMENTS.md` §Shell & Navigation — Requirements `SHELL-01`, `SHELL-02`, `SHELL-03`, `SHELL-04`

</canonical_refs>

<code_context>
## Existing Code Insights

### Reusable Assets
- `src/renderer/src/components/Shell/AppContainer.ts`: Keyboard event dispatcher & window shortcut framework.
- `src/renderer/src/components/Navigation/IslandNav.ts`: Legacy top navigation to be refactored into modern HeaderBar + NavSidebar.
- `src/renderer/src/stores/uiStore.ts`: Nanostores holding `$activeTab`, `$activeModal`, to be expanded with `$activeView`, `$isSidebarCollapsed`, `$isInspectorCollapsed`.

### Established Patterns
- `electron.vite.config.ts`: Multi-target build configuration.
- `src/preload/index.ts`: Preload context bridge exposing `window.electronAPI`.

### Integration Points
- `src/renderer/src/main.ts`: Entry point mounting `MacShell` root component.

</code_context>

<specifics>
## Specific Ideas

- Follow Figma reference `https://www.figma.com/make/cRQUeKPztt37UmzwL5hBxI/Launchpad-Icon-Customizer?t=6Ouz6eqRvwOJ7zSh-1` for clean, modern, ultra-practical macOS Sequoia ergonomics.

</specifics>

<deferred>
## Deferred Ideas

- None — discussion stayed within phase scope.

</deferred>

---

*Phase: 13-macOS Sequoia Window Shell, Base Component Lifecycle & Multi-View Navigation*
*Context gathered: 2026-08-20*
