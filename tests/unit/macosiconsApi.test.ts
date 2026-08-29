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

  it('should sort hits descending by downloads when tab is popular', async () => {
    const hits = await searchMacosiconsApi('', { tab: 'popular' });
    expect(hits.length).toBeGreaterThan(1);
    for (let i = 0; i < hits.length - 1; i++) {
      expect(hits[i]!.downloads).toBeGreaterThanOrEqual(hits[i + 1]!.downloads);
    }
  });

  it('should sort hits by recent numeric id when tab is recent', async () => {
    const hits = await searchMacosiconsApi('', { tab: 'recent' });
    expect(hits.length).toBeGreaterThan(1);
    const num0 = parseInt(hits[0]!.id.replace(/\D/g, ''), 10);
    const num1 = parseInt(hits[1]!.id.replace(/\D/g, ''), 10);
    expect(num0).toBeGreaterThanOrEqual(num1);
  });

  it('should filter hits by category option', async () => {
    const hits = await searchMacosiconsApi('', { category: 'Developer' });
    expect(hits.length).toBeGreaterThan(0);
    expect(hits.every((h) => h.category === 'Developer' || h.tags?.includes('Developer'))).toBe(true);
  });

  it('should return empty list and NEVER return FALLBACK_CATALOG when searching specific app with 0 hits', async () => {
    const hits = await searchMacosiconsApi('LumaBooth');
    expect(hits).toEqual([]);
  });
});
