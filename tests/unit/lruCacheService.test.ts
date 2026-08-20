import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { LruCacheService } from '@/services/lruCacheService';

describe('LruCacheService (CLOD-01, D-02)', () => {
  beforeEach(() => {
    LruCacheService.resetInstance();
    vi.restoreAllMocks();
  });

  afterEach(() => {
    LruCacheService.resetInstance();
  });

  it('should retrieve a singleton instance and report initial stats', () => {
    const service = LruCacheService.getInstance();
    expect(service).toBeInstanceOf(LruCacheService);
    const stats = service.getStats();
    expect(stats.itemCount).toBe(0);
    expect(stats.currentSizeBytes).toBe(0);
    expect(stats.maxItems).toBe(200);
    expect(stats.maxSizeBytes).toBe(50 * 1024 * 1024);
  });

  it('should store and retrieve cached items, updating access recency', () => {
    const service = new LruCacheService(5, 1000);
    service.set('icon1', 'https://example.com/icon1.png', 100);
    service.set('icon2', 'https://example.com/icon2.png', 100);

    expect(service.has('icon1')).toBe(true);
    expect(service.get('icon1')).toBe('https://example.com/icon1.png');
    expect(service.get('non_existent')).toBeNull();

    const stats = service.getStats();
    expect(stats.itemCount).toBe(2);
    expect(stats.currentSizeBytes).toBe(200);
  });

  it('should evict the oldest entry when exceeding maxItems capacity', () => {
    const service = new LruCacheService(3, 10000);
    service.set('a', 'data_a', 10);
    service.set('b', 'data_b', 10);
    service.set('c', 'data_c', 10);

    // Access 'a' to make 'b' the oldest
    service.get('a');

    // Add 'd' -> should evict 'b'
    service.set('d', 'data_d', 10);

    expect(service.has('a')).toBe(true);
    expect(service.has('b')).toBe(false);
    expect(service.has('c')).toBe(true);
    expect(service.has('d')).toBe(true);
    expect(service.getStats().itemCount).toBe(3);
  });

  it('should evict entries when exceeding memory size ceiling', () => {
    // Max size 300 bytes
    const service = new LruCacheService(10, 300);
    service.set('img1', 'url1', 150);
    service.set('img2', 'url2', 100);

    expect(service.getStats().currentSizeBytes).toBe(250);

    // Add img3 requiring 100 bytes -> 250 + 100 > 300, should evict oldest (img1)
    service.set('img3', 'url3', 100);

    expect(service.has('img1')).toBe(false);
    expect(service.has('img2')).toBe(true);
    expect(service.has('img3')).toBe(true);
    expect(service.getStats().currentSizeBytes).toBe(200);
  });

  it('should explicitly revoke Blob URLs on eviction, deletion, and purge', () => {
    const revokeSpy = vi.spyOn(URL, 'revokeObjectURL').mockImplementation(() => {});

    const service = new LruCacheService(2, 10000);
    service.set('blob1', 'blob:http://localhost/uuid-1', 100);
    service.set('blob2', 'blob:http://localhost/uuid-2', 100);

    // Evict oldest by adding third
    service.set('blob3', 'blob:http://localhost/uuid-3', 100);
    expect(revokeSpy).toHaveBeenCalledWith('blob:http://localhost/uuid-1');

    // Delete single item
    service.delete('blob2');
    expect(revokeSpy).toHaveBeenCalledWith('blob:http://localhost/uuid-2');

    // Purge all remaining
    service.purge();
    expect(revokeSpy).toHaveBeenCalledWith('blob:http://localhost/uuid-3');
    expect(service.getStats().itemCount).toBe(0);
    expect(service.getStats().currentSizeBytes).toBe(0);
  });

  it('should trigger purge on window beforeunload event', () => {
    const revokeSpy = vi.spyOn(URL, 'revokeObjectURL').mockImplementation(() => {});
    const service = LruCacheService.getInstance();
    service.set('blob_exit', 'blob:http://localhost/exit-uuid', 500);

    expect(service.has('blob_exit')).toBe(true);

    // Dispatch beforeunload
    window.dispatchEvent(new Event('beforeunload'));

    expect(service.getStats().itemCount).toBe(0);
    expect(revokeSpy).toHaveBeenCalledWith('blob:http://localhost/exit-uuid');
  });

  it('should handle overwrite of existing keys and update size', () => {
    const service = new LruCacheService(5, 1000);
    service.set('k1', 'val1', 50);
    expect(service.getStats().currentSizeBytes).toBe(50);

    service.set('k1', 'val1_updated', 80);
    expect(service.get('k1')).toBe('val1_updated');
    expect(service.getStats().currentSizeBytes).toBe(80);
    expect(service.getStats().itemCount).toBe(1);
  });
});
