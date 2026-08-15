/**
 * Unified type-safe Fetch API client for Launchpad Icon Studio.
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

export async function request<T>(endpoint: string, options: RequestOptions = {}): Promise<T> {
  const { timeoutMs = 15000, headers, ...restOptions } = options;

  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), timeoutMs);

  const mergedHeaders: Record<string, string> = {
    Accept: 'application/json',
    ...(headers as Record<string, string>),
  };

  if (restOptions.body && typeof restOptions.body === 'string') {
    mergedHeaders['Content-Type'] = 'application/json';
  }

  try {
    const response = await fetch(endpoint, {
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
