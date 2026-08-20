# Phase 20: Streamlined 2-Tab Navigation & Shell Routing — Context & Implementation Decisions

## Domain Boundary
Refactor the desktop navigation structure, sidebar layout, and shell router into a clean 2-Tab primary sidebar navigation (`App Explorer` ⌘1, `macOSIcons Cloud Gallery` ⌘3), with `Batch Workbench` seamlessly accessible as an active sub-mode / drawer / workbench from within App Explorer (and via ⌘2 shortcut), plus Launchpad Doctor in the footer. Clean up all lingering Studio/AI references from `MainViewportRouter`, `RightInspector`, `AppMetaInspector`, `HeaderBar`, and the keyboard shortcuts guide.

---

## Locked Implementation Decisions

### 1. Sidebar Navigation Structure
- **Decision:** 2 primary vertical sidebar tabs:
  1. **App Explorer** (`⌘1`) — Main catalog of installed applications with filter chips and search.
  2. **Cloud Gallery** (`⌘3`) — macOSIcons community icon search and 1-click apply.
  - **Batch Workbench** (`⌘2`) is accessible as an interactive sub-mode/sliding bar within App Explorer when multiple apps are selected or invoked via `⌘2`.
  - **Launchpad Doctor** (`⌘D`) is accessible via sidebar footer action button and modal.

### 2. View Router Lifecycle & DOM Caching
- **Decision:** Maintain in-DOM caching for the primary view instances (`AppExplorerView`, `BatchWorkbenchView`, `CloudGalleryView`) using CSS display toggles (`hidden` vs `flex`/`block`).
- **Rationale:** Delivers instant 0ms tab switching without re-rendering or losing scroll positions and app selection states.

### 3. Inspector Panel Actions (`AppMetaInspector.ts`)
- **Decision:** Replace the old "Customize in Studio" button with 3 dedicated action buttons:
  1. **Search macOSIcons** — Opens Cloud Gallery pre-filtered by app name.
  2. **Reveal in Finder** — Native IPC call to highlight app bundle in macOS Finder.
  3. **Restore Factory Icon** — 1-click restore to original system icon (active when custom icon is detected).
- **Inspector Empty State:** Clean, animated glass card guiding the user to select an app.

### 4. HeaderBar Clean-up
- **Decision:** Purge AI Drawer and Studio buttons. Header bar includes:
  - Drag region spacing with traffic light clearance.
  - Search focus input (`⌘F`).
  - Category / status filter chips.
  - Quick action to open Launchpad Doctor.
  - Sidecar health indicator pill.

### 5. Global Keyboard Shortcuts Keymap
- **Decision:**
  - `⌘1`: Switch to App Explorer
  - `⌘2`: Open Batch Workbench Mode
  - `⌘3`: Switch to Cloud Gallery
  - `⌘D`: Open Launchpad Doctor
  - `⌘F`: Focus App Search
  - `⌘R`: Refresh Installed Apps
  - `⌘Z`: Undo Last Icon Injection
  - `⌘/`: Open Keyboard Shortcuts Help

---

## Canonical References
- `src/renderer/src/components/Shell/NavSidebar.ts` — Navigation sidebar
- `src/renderer/src/components/Shell/MainViewportRouter.ts` — View router
- `src/renderer/src/components/Shell/HeaderBar.ts` — Top bar
- `src/renderer/src/components/Inspector/AppMetaInspector.ts` — Meta inspector
- `src/renderer/src/stores/uiStore.ts` — Navigation state
