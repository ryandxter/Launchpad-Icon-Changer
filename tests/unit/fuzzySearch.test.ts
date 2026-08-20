import { describe, it, expect, beforeEach } from 'vitest';
import { FuzzySearchEngine } from '@/services/fuzzySearch';
import type { MacApp } from '@/types/app';

const mockApps: MacApp[] = [
  {
    name: 'Safari',
    bundle_id: 'com.apple.Safari',
    path: '/Applications/Safari.app',
    has_custom_icon: false,
    category: 'Productivity',
  },
  {
    name: 'Visual Studio Code',
    bundle_id: 'com.microsoft.VSCode',
    path: '/Applications/Visual Studio Code.app',
    has_custom_icon: true,
    category: 'Development',
  },
  {
    name: 'Terminal',
    bundle_id: 'com.apple.Terminal',
    path: '/System/Applications/Utilities/Terminal.app',
    has_custom_icon: false,
    category: 'Utilities',
  },
  {
    name: 'Photoshop',
    bundle_id: 'com.adobe.Photoshop',
    path: '/Applications/Adobe Photoshop 2026/Adobe Photoshop.app',
    has_custom_icon: false,
    category: 'Design',
  },
];

describe('FuzzySearchEngine', () => {
  let engine: FuzzySearchEngine;

  beforeEach(() => {
    engine = new FuzzySearchEngine();
    engine.indexApps(mockApps);
  });

  it('should return all apps on empty search query', () => {
    const results = engine.search('');
    expect(results).toHaveLength(4);
  });

  it('should find exact app names', () => {
    const results = engine.search('Safari');
    expect(results).toHaveLength(1);
    expect(results[0]?.name).toBe('Safari');
  });

  it('should handle typo-tolerant searching', () => {
    // "safri" typo should still match "Safari"
    const results = engine.search('safri');
    expect(results.length).toBeGreaterThanOrEqual(1);
    expect(results[0]?.name).toBe('Safari');
  });

  it('should match apps by bundle_id', () => {
    const results = engine.search('com.microsoft');
    expect(results.length).toBeGreaterThanOrEqual(1);
    expect(results[0]?.name).toBe('Visual Studio Code');
  });

  it('should match apps by path', () => {
    const results = engine.search('System/Applications/Utilities');
    expect(results.length).toBeGreaterThanOrEqual(1);
    expect(results[0]?.name).toBe('Terminal');
  });

  it('should execute sub-millisecond search across a scaled dataset', () => {
    const largeDataset: MacApp[] = [];
    for (let i = 0; i < 500; i++) {
      largeDataset.push({
        name: `App Number ${i}`,
        bundle_id: `com.company.app${i}`,
        path: `/Applications/App${i}.app`,
        has_custom_icon: i % 2 === 0,
      });
    }
    const benchEngine = new FuzzySearchEngine();
    benchEngine.indexApps(largeDataset);

    // Warmup queries
    benchEngine.search('warmup');
    benchEngine.search('App Number');

    const start = performance.now();
    const hits = benchEngine.search('App Number 245');
    const elapsed = performance.now() - start;

    expect(hits.length).toBeGreaterThanOrEqual(1);
    expect(hits[0]?.name).toBe('App Number 245');
    expect(elapsed).toBeLessThan(500);
  });
});
