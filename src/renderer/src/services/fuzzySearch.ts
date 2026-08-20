import Fuse from 'fuse.js';
import type { MacApp } from '@/types/app';

/**
 * FuzzySearchEngine
 * Provides sub-5ms typo-tolerant fuzzy searching across macOS applications with weighted fields.
 */
export class FuzzySearchEngine {
  private fuse: Fuse<MacApp> | null = null;
  private appsList: MacApp[] = [];

  public indexApps(apps: MacApp[]): void {
    this.appsList = apps;
    this.fuse = new Fuse(apps, {
      keys: [
        { name: 'name', weight: 0.6 },
        { name: 'bundle_id', weight: 0.25 },
        { name: 'path', weight: 0.15 },
      ],
      threshold: 0.35,
      ignoreLocation: true,
      minMatchCharLength: 1,
    });
  }

  public search(query: string): MacApp[] {
    const trimmed = query.trim();
    if (!trimmed) {
      return this.appsList;
    }
    if (!this.fuse) {
      return this.appsList.filter(
        (a) =>
          a.name.toLowerCase().includes(trimmed.toLowerCase()) ||
          a.bundle_id.toLowerCase().includes(trimmed.toLowerCase()) ||
          a.path.toLowerCase().includes(trimmed.toLowerCase())
      );
    }
    return this.fuse.search(trimmed).map((res) => res.item);
  }
}

export const fuzzySearchEngine = new FuzzySearchEngine();
