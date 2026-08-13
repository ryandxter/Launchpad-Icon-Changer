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

  it('should match apps by category', () => {
    const results = engine.search('Development');
    expect(results.length).toBeGreaterThanOrEqual(1);
    expect(results[0]?.name).toBe('Visual Studio Code');
  });
});
