import { request } from './client';

export interface AIGenerateRequest {
  prompt: string;
  style?: string;
  app_name?: string;
  appName?: string;
}

export interface AIGenerateResponse {
  success?: boolean;
  image_url?: string;
  imageUrl?: string;
  image_b64?: string;
  imageB64?: string;
  error?: string;
  message?: string;
}

export interface CleanLaunchpadResponse {
  success?: boolean;
  removed_count?: number;
  removedCount?: number;
  cleaned_tables?: string[];
  cleanedTables?: string[];
  error?: string;
  message?: string;
}

/**
 * Trigger AI Icon generation via Google Antigravity backend engine.
 */
export async function generateAIIconApi(
  payload: AIGenerateRequest
): Promise<AIGenerateResponse> {
  return request<AIGenerateResponse>('/api/generate-ai', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

/**
 * Clean orphaned and ghost icons from macOS Launchpad SQLite database.
 */
export async function cleanLaunchpadApi(
  orphanedOnly = true
): Promise<CleanLaunchpadResponse> {
  return request<CleanLaunchpadResponse>('/api/clean-launchpad', {
    method: 'POST',
    body: JSON.stringify({
      target: orphanedOnly ? 'orphans' : 'all',
      orphaned_only: orphanedOnly,
    }),
  });
}
