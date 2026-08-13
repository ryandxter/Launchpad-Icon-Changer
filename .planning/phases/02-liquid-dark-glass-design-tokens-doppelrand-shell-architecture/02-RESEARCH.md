# Phase 2 Technical Research: Liquid Dark Glass Design Tokens & Doppelrand Shell Architecture

**Phase:** 02-liquid-dark-glass-design-tokens-doppelrand-shell-architecture  
**Requirements Covered:** `GLAS-01`, `GLAS-02`, `GLAS-03`, `GLAS-04`, `SYST-03`

---

## 1. Component Architecture & DOM Mounting Strategy

To ensure zero virtual DOM overhead while delivering high-performance reactive updates, Phase 2 implements a lightweight **Component Interface Pattern**:

```typescript
export interface BaseComponent {
  mount(container: HTMLElement): void;
  unmount?(): void;
}
```

### Component Hierarchy
```
AppContainer (Root)
 ├── AmbientBackdrop (Fixed multi-layer radial mesh glow + SVG micro-noise)
 ├── IslandNav (Floating detached navigation pill with status & theme toggle)
 ├── WorkspaceLayout (3-Column Liquid Glass Studio Container)
 │    ├── Left Panel: App Grid Container
 │    ├── Center Panel: Squircle Canvas Container
 │    └── Right Panel: Dock Simulator & Export Controls
 └── ToastSystem (Fixed bottom-right reactive feedback portal)
```

---

## 2. Dynamic Theme & Ambient Lighting Physics

- **Ambient Backdrop Layering**:
  - Layer 0: Deepest `#050505` base background (`html.dark`) / `#F8FAFC` (`html.light`).
  - Layer 1: Two floating radial gradient orbs with `filter: blur(80px)` and gentle `pulse-glow` 8s CSS animation.
  - Layer 2: Pre-rendered SVG noise pattern with `opacity: 0.025` (dark) and `0.015` (light).
- **Reactive Glow Color**:
  - `AmbientBackdrop` subscribes to `$canvasState` (or active accent color) to dynamically tint the ambient radial glow when changing canvas themes.

---

## 3. Doppelrand Geometry & CSS Utilities

```css
.doppel-shell {
  border-radius: var(--radius-shell, 2rem);
  padding: 6px;
  border: 1px solid var(--border-glass);
  background: var(--bg-surface);
  box-shadow: var(--shadow-glass);
}

.doppel-core {
  border-radius: var(--radius-core, 1.625rem);
  background: var(--bg-card);
  box-shadow: var(--shadow-inset-sheen);
  backdrop-filter: blur(24px);
  -webkit-backdrop-filter: blur(24px);
}
```

---

## 4. Toast Notification Subsystem

- `toastStore.ts`: Atomic store managing an array of active toast notifications with unique IDs, types (`info`, `success`, `error`, `warning`), duration (default 4000ms), and dismiss actions.
- `ToastSystem.ts`: Reactive DOM portal appending toast cards with spring animation entry and auto-cleanup.

---

## 5. Verification Plan
- Unit tests for `toastStore.test.ts` (adding, auto-dismissing, manually clearing).
- TypeScript strict compilation (`tsc --noEmit`).
- Vite production build verification (`npm run build`).
- Full pytest backend compatibility verification (`pytest`).
