/**
 * LRU Cache Service (CLOD-01, D-02)
 * Memory-bounded in-memory/temp-disk image thumbnail caching.
 * Enforces max 200 items and 50MB ceiling with explicit Blob URL revocation on eviction.
 * Automatically purges on beforeunload to eliminate memory leaks and disk clutter.
 */

export interface CacheEntry<T = string> {
  key: string;
  value: T;
  sizeBytes: number;
  lastAccessed: number;
}

export interface LruCacheStats {
  itemCount: number;
  currentSizeBytes: number;
  maxItems: number;
  maxSizeBytes: number;
}

export class LruCacheService {
  private static instance: LruCacheService | null = null;
  private cache = new Map<string, CacheEntry<string>>();
  private maxItems: number;
  private maxSizeBytes: number;
  private currentSizeBytes = 0;
  private exitPurgeListener: (() => void) | null = null;

  public constructor(maxItems = 200, maxSizeBytes = 50 * 1024 * 1024) {
    this.maxItems = maxItems;
    this.maxSizeBytes = maxSizeBytes;
    this.registerExitPurge();
  }

  public static getInstance(): LruCacheService {
    if (!LruCacheService.instance) {
      LruCacheService.instance = new LruCacheService();
    }
    return LruCacheService.instance;
  }

  /**
   * Resets the singleton instance (useful for unit testing).
   */
  public static resetInstance(): void {
    if (LruCacheService.instance) {
      LruCacheService.instance.purge();
      LruCacheService.instance = null;
    }
  }

  /**
   * Retrieves an item from cache, updating access recency.
   */
  public get(key: string): string | null {
    const entry = this.cache.get(key);
    if (!entry) return null;

    entry.lastAccessed = Date.now();
    // Re-insert to refresh Map insertion order (LRU order)
    this.cache.delete(key);
    this.cache.set(key, entry);
    return entry.value;
  }

  /**
   * Stores an item into cache, evicting oldest items if capacity or memory ceiling exceeded.
   */
  public set(key: string, value: string, sizeBytes = 102400): void {
    if (this.cache.has(key)) {
      const existing = this.cache.get(key)!;
      if (existing.value.startsWith('blob:') && existing.value !== value) {
        if (typeof URL !== 'undefined' && typeof URL.revokeObjectURL === 'function') {
          try {
            URL.revokeObjectURL(existing.value);
          } catch {
            // ignore
          }
        }
      }
      this.currentSizeBytes -= existing.sizeBytes;
      this.cache.delete(key);
    }

    // Evict oldest items while over capacity or memory limit
    while (
      this.cache.size >= this.maxItems ||
      (this.currentSizeBytes + sizeBytes > this.maxSizeBytes && this.cache.size > 0)
    ) {
      this.evictOldest();
    }

    this.cache.set(key, {
      key,
      value,
      sizeBytes,
      lastAccessed: Date.now(),
    });
    this.currentSizeBytes += sizeBytes;
  }

  /**
   * Checks if an item exists in the cache.
   */
  public has(key: string): boolean {
    return this.cache.has(key);
  }

  /**
   * Deletes a specific item and revokes its Blob URL if applicable.
   */
  public delete(key: string): boolean {
    const entry = this.cache.get(key);
    if (!entry) return false;

    if (entry.value.startsWith('blob:')) {
      if (typeof URL !== 'undefined' && typeof URL.revokeObjectURL === 'function') {
        try {
          URL.revokeObjectURL(entry.value);
        } catch {
          // ignore
        }
      }
    }

    this.currentSizeBytes -= entry.sizeBytes;
    return this.cache.delete(key);
  }

  /**
   * Evicts the oldest (least-recently-used) entry.
   */
  public evictOldest(): void {
    const oldestKey = this.cache.keys().next().value;
    if (oldestKey !== undefined) {
      this.delete(oldestKey);
    }
  }

  /**
   * Purges all cache entries and revokes all Blob URLs.
   */
  public purge(): void {
    for (const entry of this.cache.values()) {
      if (entry.value.startsWith('blob:')) {
        if (typeof URL !== 'undefined' && typeof URL.revokeObjectURL === 'function') {
          try {
            URL.revokeObjectURL(entry.value);
          } catch {
            // ignore
          }
        }
      }
    }
    this.cache.clear();
    this.currentSizeBytes = 0;
  }

  /**
   * Alias for purge().
   */
  public clear(): void {
    this.purge();
  }

  /**
   * Returns current LRU cache statistics.
   */
  public getStats(): LruCacheStats {
    return {
      itemCount: this.cache.size,
      currentSizeBytes: this.currentSizeBytes,
      maxItems: this.maxItems,
      maxSizeBytes: this.maxSizeBytes,
    };
  }

  /**
   * Registers automated exit purge on window beforeunload.
   */
  private registerExitPurge(): void {
    if (typeof window !== 'undefined') {
      this.exitPurgeListener = () => {
        this.purge();
      };
      window.addEventListener('beforeunload', this.exitPurgeListener);
    }
  }
}
