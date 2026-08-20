# Phase 15: App Explorer Grid, Instant Fuzzy Filtering & Card Quick-Actions - Context

**Gathered:** 2026-08-20
**Status:** Ready for planning

<domain>
## Phase Boundary

Deliver an ultra-fast, responsive application browser capable of searching and categorizing 500+ installed macOS applications with compact visual cards, status indicators, quick-actions, and multi-selection state.

</domain>

<decisions>
## Implementation Decisions

### Card Layout & Visual Density
- **D-01:** Compact Clean Cards: 80px high-DPI squircle icon preview, bold typography for App Name, status indicator pills (`Custom`, `Native`, `Running`), and subtle secondary bundle path subtitle. — **Reversibility:** reversible
- **D-02:** Comprehensive Filter Chips: Horizontal pill bar at the top with `All`, `Custom Icons` (customized), `Default Icons` (stock), `Running` (active in macOS process table), and `System Apps` filters. — **Reversibility:** reversible

### Card Hover & Quick Actions
- **D-03:** Complete Quick-Actions Hover Overlay: Reveal action buttons on card hover: "Edit in Studio" (opens Squircle Canvas), "Cloud Search" (queries macOSIcons.com), "Restore Factory" (1-click native icon revert), and "Reveal in Finder" (`window.electronAPI.showItemInFolder`). — **Reversibility:** reversible

### Multi-Selection & Batch Integration
- **D-04:** Floating Glass Batch Action Bar: Selecting 1+ applications (via Shift+Click range or ⌘+Click toggle) triggers a floating glass bar at the bottom with selection count ("N Apps Selected"), "Select All / Deselect", "Batch Auto-Match", and "Batch Restore Factory" actions. — **Reversibility:** costly — Couples App Explorer selection with Batch Workbench store.

### Search & Empty States
- **D-05:** Sub-5ms Fuse.js Fuzzy Search: 150ms debounced fuzzy search indexing App Name, Bundle Identifier, and File Path with instant rendering across 500+ items. — **Reversibility:** reversible
- **D-06:** Sleek Glass Empty State: Clean monochrome graphic with explanatory text and 1-click action buttons ("Clear Filters", "Scan Custom Directory"). — **Reversibility:** reversible

### Claude's Discretion
- Virtualized scroll rendering threshold if installed applications exceed 1,000 items.
- Specific animation parameters for hover quick-action button fade-ins.

</decisions>

<canonical_refs>
## Canonical References

**Downstream agents MUST read these before planning or implementing.**

### Specifications & Features
- `.planning/research/FEATURES.md` §Table Stakes (App Discovery & Search)
- `.planning/research/ARCHITECTURE.md` §3 — State Management & `appStore.ts` Reactive Mesh
- `.planning/research/PITFALLS.md` §1 — CSS `contain: content` on Grid Cards
- `.planning/REQUIREMENTS.md` §App Explorer & Search — Requirements `EXPL-01`, `EXPL-02`, `EXPL-03`

</canonical_refs>

<code_context>
## Existing Code Insights

### Reusable Assets
- `src/renderer/src/components/Explorer/AppGrid.ts`: Grid container to refactor into full `AppExplorerView`.
- `src/renderer/src/components/Explorer/AppCard.ts`: Card component to update with 80px squircle preview and hover action buttons.
- `src/renderer/src/services/fuzzySearch.ts`: Fuse.js integration to configure with multi-field search.
- `src/renderer/src/stores/appStore.ts`: Nanostores holding `$apps`, `$selectedAppPaths`, `$appFilter`, `$appSearch`.

### Integration Points
- `src/renderer/src/api/appsApi.ts`: Native app discovery and scan endpoints.
- `src/preload/index.ts`: Native Finder reveal integration (`showItemInFolder`).

</code_context>

<specifics>
## Specific Ideas

- Follow Figma reference card layout: clean squircle presentation, status badges, tactile hover feedback, and floating bottom selection bar.

</specifics>

<deferred>
## Deferred Ideas

- None — discussion stayed within phase scope.

</deferred>

---

*Phase: 15-App Explorer Grid, Instant Fuzzy Filtering & Card Quick-Actions*
*Context gathered: 2026-08-20*
