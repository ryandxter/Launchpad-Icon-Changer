import { describe, it, expect, beforeEach, vi } from 'vitest';
import { searchMacosiconsApi } from '@/api/macosiconsApi';

describe('macOSIcons API & Fallback Catalog', () => {
  beforeEach(() => {
    vi.restoreAllMocks();
    vi.spyOn(globalThis, 'fetch').mockRejectedValue(new Error('Offline mode'));
  });

  it('should return catalog hits when searching with empty query or fallback', async () => {
    const hits = await searchMacosiconsApi('');
    expect(hits.length).toBeGreaterThan(0);
    expect(hits[0]).toHaveProperty('appName');
    expect(hits[0]).toHaveProperty('previewUrl');
    expect(hits[0]).toHaveProperty('icnsUrl');
  });

  it('should filter fallback catalog by app name matching keyword', async () => {
    const hits = await searchMacosiconsApi('vscode');
    expect(hits.length).toBeGreaterThan(0);
    expect(hits.some((h) => h.appName.toLowerCase().includes('vs code') || h.appName.toLowerCase().includes('code'))).toBe(true);
  });

  it('should provide valid data URIs or https URLs for previewUrl', async () => {
    const hits = await searchMacosiconsApi('xcode');
    expect(hits.length).toBeGreaterThan(0);
    for (const hit of hits) {
      expect(hit.previewUrl.startsWith('data:') || hit.previewUrl.startsWith('http')).toBe(true);
    }
  });
});
