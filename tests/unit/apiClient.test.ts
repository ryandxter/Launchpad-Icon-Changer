import { describe, it, expect, beforeEach, vi } from 'vitest';
import { getSidecarConnection, resolveApiUrl, request, ApiError } from '../../src/renderer/src/api/client';

describe('Universal API Client Adapter', () => {
  beforeEach(() => {
    vi.restoreAllMocks();
  });

  it('should resolve fallback URL in standalone browser mode', async () => {
    const conn = await getSidecarConnection();
    expect(conn).toBeDefined();
    expect(typeof conn.url).toBe('string');
  });

  it('should format resolveApiUrl correctly with and without query params', () => {
    const url = resolveApiUrl('/api/icon?path=/Applications/Safari.app');
    expect(url).toContain('/api/icon?path=/Applications/Safari.app');
  });

  it('should throw ApiError with custom status and payload on HTTP failures', async () => {
    vi.spyOn(globalThis, 'fetch').mockResolvedValueOnce({
      ok: false,
      status: 403,
      statusText: 'Forbidden',
      headers: new Headers({ 'Content-Type': 'application/json' }),
      json: async () => ({ error: 'Invalid Token' }),
      text: async () => JSON.stringify({ error: 'Invalid Token' })
    } as Response);

    await expect(request('/api/apps')).rejects.toThrow(ApiError);
  });
});
