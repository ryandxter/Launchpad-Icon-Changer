import { describe, it, expect, beforeEach, vi } from 'vitest';
import {
  getSidecarConnection,
  resolveApiUrl,
  request,
  ApiError,
  _resetCachedConnectionForTest
} from '../../src/renderer/src/api/client';

describe('Universal API Client Adapter', () => {
  beforeEach(() => {
    vi.restoreAllMocks();
    _resetCachedConnectionForTest();
    delete (window as unknown as { electronAPI?: unknown }).electronAPI;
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

  it('should resolve dynamic sidecar port and token from window.electronAPI', async () => {
    (window as unknown as { electronAPI: unknown }).electronAPI = {
      isElectron: true,
      getSidecarInfo: vi.fn().mockResolvedValue({
        port: 52140,
        token: 'secret-token-abc',
        url: 'http://127.0.0.1:52140'
      })
    };

    const conn = await getSidecarConnection();
    expect(conn.url).toBe('http://127.0.0.1:52140');
    expect(conn.token).toBe('secret-token-abc');

    const iconUrl = resolveApiUrl('/api/icon?path=/Applications/Safari.app');
    expect(iconUrl).toBe('http://127.0.0.1:52140/api/icon?path=/Applications/Safari.app&token=secret-token-abc');

    const fetchSpy = vi.spyOn(globalThis, 'fetch').mockResolvedValueOnce({
      ok: true,
      status: 200,
      headers: new Headers({ 'Content-Type': 'application/json' }),
      json: async () => ({ status: 'ok' })
    } as Response);

    await request('/api/health');
    expect(fetchSpy).toHaveBeenCalledWith(
      'http://127.0.0.1:52140/api/health',
      expect.objectContaining({
        headers: expect.objectContaining({
          'X-Studio-Token': 'secret-token-abc',
          Accept: 'application/json'
        })
      })
    );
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
