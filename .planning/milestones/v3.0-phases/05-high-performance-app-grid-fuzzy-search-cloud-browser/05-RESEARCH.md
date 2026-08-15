# Phase 5 Technical Research: High-Performance App Grid, Fuzzy Search & Cloud Browser

**Phase:** 05-high-performance-app-grid-fuzzy-search-cloud-browser  
**Requirements Covered:** `EXPL-01`, `EXPL-02`, `EXPL-03`, `EXPL-04`

---

## 1. Fuse.js Sub-5ms Fuzzy Search Architecture

```typescript
import Fuse from 'fuse.js';
import type { MacApp } from '@/types/app';

export class AppSearchEngine {
  private fuse: Fuse<MacApp> | null = null;

  public setApps(apps: MacApp[]): void {
    this.fuse = new Fuse(apps, {
      keys: [
        { name: 'name', weight: 0.7 },
        { name: 'bundle_id', weight: 0.2 },
        { name: 'category', weight: 0.1 },
      ],
      threshold: 0.35,
      ignoreLocation: true,
    });
  }

  public search(query: string): MacApp[] {
    if (!this.fuse || !query.trim()) return [];
    return this.fuse.search(query).map((res) => res.item);
  }
}
```

---

## 2. 1-Click Injection & Rollback Flow

- **Direct Injection:**
  1. Retrieve active canvas PNG via `$canvasState` / canvas buffer (`canvas.toDataURL('image/png')`).
  2. Send payload to `injectIconApi({ app_path: app.path, app_name: app.name, icon_b64: dataUrl, refresh: true })`.
  3. Update app's `has_custom_icon = true` optimistically and notify user via `showToast`.
- **Factory Restore:**
  1. Call `restoreIconApi(app.path, true)`.
  2. Update app's `has_custom_icon = false` optimistically.

---

## 3. macOSIcons Cloud Integration

- Python backend provides `/api/macosicons/search?query=<query>`.
- Frontend calls `request<MacosIconResult[]>(url)` with 300ms debounce.
- Each cloud card displays:
  - App name & Author
  - Download count
  - High-res preview
  - "Inject to App" action modal & "Download ICNS" action.

---

## 4. Verification Plan
- Unit tests in `tests/unit/fuzzySearch.test.ts`.
- Vite production build verification.
- Full pytest backend verification (`pytest`).
