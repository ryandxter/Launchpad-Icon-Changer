/**
 * Unified type-safe Fetch API client for Launchpad Icon Studio with
 * dynamic Electron sidecar connection and bearer token authentication.
 */

export class ApiError extends Error {
  public status: number;
  public data?: unknown;

  constructor(message: string, status: number, data?: unknown) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.data = data;
  }
}

export interface RequestOptions extends RequestInit {
  timeoutMs?: number;
}

export interface SidecarConnection {
  url: string;
  token: string;
}

let cachedConnection: SidecarConnection | null = null;

/**
 * Resets cached sidecar connection state (used for testing).
 */
export function _resetCachedConnectionForTest(): void {
  cachedConnection = null;
}

/**
 * Resolves active backend connection and bearer token.
 */
export async function getSidecarConnection(): Promise<SidecarConnection> {
  if (cachedConnection && cachedConnection.url) {
    return cachedConnection;
  }

  // Check if running within Electron with Preload bridge
  if (typeof window !== 'undefined' && window.electronAPI?.getSidecarInfo) {
    for (let attempt = 0; attempt < 10; attempt++) {
      try {
        const info = await window.electronAPI.getSidecarInfo();
        if (info && info.url) {
          cachedConnection = {
            url: info.url,
            token: info.token
          };
          return cachedConnection;
        }
      } catch {
        // Retry
      }
      await new Promise((resolve) => setTimeout(resolve, 150));
    }
  }

  // Standalone browser dev mode fallback
  const fallbackUrl = (import.meta as { env?: { VITE_API_BASE_URL?: string } }).env?.VITE_API_BASE_URL || '';
  const isElectron = typeof window !== 'undefined' && Boolean(window.electronAPI?.isElectron);

  if (!isElectron) {
    cachedConnection = {
      url: fallbackUrl,
      token: ''
    };
  }

  return {
    url: fallbackUrl,
    token: ''
  };
}

/**
 * Returns full authenticated URL for static/image assets (e.g. <img src="...">).
 */
export function resolveApiUrl(path: string): string {
  if (path.startsWith('http://') || path.startsWith('https://') || path.startsWith('data:')) {
    return path;
  }

  const base = cachedConnection?.url || '';
  const normalizedPath = path.startsWith('/') ? path : `/${path}`;
  const fullUrl = `${base}${normalizedPath}`;

  if (cachedConnection?.token) {
    const separator = fullUrl.includes('?') ? '&' : '?';
    return `${fullUrl}${separator}token=${encodeURIComponent(cachedConnection.token)}`;
  }

  return fullUrl;
}

export async function request<T>(endpoint: string, options: RequestOptions = {}): Promise<T> {
  const { timeoutMs = 15000, headers, ...restOptions } = options;
  const connection = await getSidecarConnection();

  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), timeoutMs);

  let targetUrl = endpoint;
  if (!targetUrl.startsWith('http://') && !targetUrl.startsWith('https://')) {
    const normalized = targetUrl.startsWith('/') ? targetUrl : `/${targetUrl}`;
    targetUrl = `${connection.url}${normalized}`;
  }

  const mergedHeaders: Record<string, string> = {
    Accept: 'application/json',
    ...(connection.token ? { 'X-Studio-Token': connection.token } : {}),
    ...(headers as Record<string, string>),
  };

  if (restOptions.body && typeof restOptions.body === 'string') {
    mergedHeaders['Content-Type'] = 'application/json';
  }

  try {
    const response = await fetch(targetUrl, {
      ...restOptions,
      headers: mergedHeaders,
      signal: controller.signal,
    });

    clearTimeout(timeoutId);

    const contentType = response.headers.get('Content-Type') || '';
    let parsedData: unknown = null;

    if (contentType.includes('application/json')) {
      parsedData = await response.json();
    } else {
      parsedData = await response.text();
    }

    if (!response.ok) {
      const errMsg =
        typeof parsedData === 'object' && parsedData !== null && 'error' in parsedData
          ? String((parsedData as { error: unknown }).error)
          : `HTTP ${response.status}: ${response.statusText}`;

      throw new ApiError(errMsg, response.status, parsedData);
    }

    return parsedData as T;
  } catch (error: unknown) {
    clearTimeout(timeoutId);
    if (error instanceof ApiError) {
      throw error;
    }
    if (error instanceof Error && error.name === 'AbortError') {
      throw new ApiError(`Request timeout after ${timeoutMs}ms`, 408);
    }
    const message = error instanceof Error ? error.message : 'Network error or backend unreachable';
    throw new ApiError(message, 0);
  }
}
