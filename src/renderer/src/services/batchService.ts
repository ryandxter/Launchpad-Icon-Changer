import { updateBatchProgress, loadApps } from '@/stores/appStore';
import { injectIconApi, refreshDockApi, restoreIconApi } from '@/api/injectApi';
import { elevateBatchAppsApi } from '@/api/appsApi';
import { searchMacosiconsApi, type MacosiconHit } from '@/api/macosiconsApi';
import { showToast } from '@/stores/toastStore';
import type { MacApp, BatchCandidateRow } from '@/types/app';

const COMMON_SUFFIXES = [
  'for Mac',
  'Assistant',
  'Editor',
  'Pro',
  'Lite',
  'Manager',
  'Launcher',
  'Client',
  'Studio',
  'App',
];

export function stripAppSuffixes(name: string): string {
  let cleaned = name.trim();
  let modified = true;
  while (modified) {
    modified = false;
    for (const suffix of COMMON_SUFFIXES) {
      const regex = new RegExp(`\\s+${suffix}$`, 'i');
      if (regex.test(cleaned)) {
        const next = cleaned.replace(regex, '').trim();
        if (next.length > 0) {
          cleaned = next;
          modified = true;
        }
      }
    }
  }
  return cleaned;
}

export function isCandidateRelevant(appName: string, candidate: MacosiconHit): boolean {
  if (!appName || !candidate || !candidate.appName) return false;

  const normalize = (s: string) => s.toLowerCase().replace(/[^a-z0-9]/g, '');
  const normApp = normalize(appName);
  const normHit = normalize(candidate.appName);

  if (normApp.length >= 3 && normHit.length >= 3) {
    if (normHit.includes(normApp) || normApp.includes(normHit)) {
      return true;
    }
  }

  const STOPWORDS = new Set(['for', 'mac', 'app', 'the', 'and', 'with', 'inc', 'ltd', 'pro', 'lite', 'free', 'edition']);
  const tokenize = (s: string) =>
    s
      .toLowerCase()
      .replace(/[^a-z0-9]/g, ' ')
      .split(/\s+/)
      .filter((w) => w.length >= 2 && !STOPWORDS.has(w));

  const appTokens = tokenize(appName);
  const hitTokens = tokenize(candidate.appName);

  if (appTokens.length === 0 || hitTokens.length === 0) {
    return false;
  }

  for (const token of appTokens) {
    if (token.length >= 2) {
      if (hitTokens.includes(token) || candidate.appName.toLowerCase().includes(token)) {
        return true;
      }
    }
  }

  for (const token of hitTokens) {
    if (token.length >= 3) {
      if (appTokens.includes(token) || appName.toLowerCase().includes(token)) {
        return true;
      }
    }
  }

  if (Array.isArray(candidate.tags)) {
    for (const tag of candidate.tags) {
      const normTag = normalize(tag);
      if (normTag && normTag.length >= 3 && (normApp.includes(normTag) || normTag.includes(normApp))) {
        return true;
      }
      for (const token of appTokens) {
        if (token.length >= 3 && (normTag === token || normTag.includes(token))) {
          return true;
        }
      }
    }
  }

  return false;
}

export async function searchWithMultiLevelQueries(appName: string): Promise<MacosiconHit | null> {
  const cleanName = appName.trim();
  if (!cleanName) return null;

  // Level 1: Search exact app name (e.g. "MacDroid")
  try {
    const hitsL1 = await searchMacosiconsApi(cleanName);
    const validHitL1 = hitsL1.find((hit) => isCandidateRelevant(cleanName, hit));
    if (validHitL1) {
      return validHitL1;
    }
  } catch {
    // Continue to next level
  }

  // Level 2: If 0 hits, strip common suffixes ("Assistant", "Editor", "Pro", "Lite", "for Mac", "Manager", "Launcher", "Client", "Studio", "App") and search stripped name
  const strippedName = stripAppSuffixes(cleanName);
  if (strippedName && strippedName.toLowerCase() !== cleanName.toLowerCase()) {
    try {
      const hitsL2 = await searchMacosiconsApi(strippedName);
      const validHitL2 = hitsL2.find((hit) => isCandidateRelevant(cleanName, hit));
      if (validHitL2) {
        return validHitL2;
      }
    } catch {
      // Continue to next level
    }
  }

  // Level 3: If 0 hits and name has multiple words, search first distinct word if length >= 4
  const words = cleanName.split(/\s+/).filter(Boolean);
  if (words.length > 1 && words[0] && words[0].length >= 4) {
    const firstWord = words[0];
    try {
      const hitsL3 = await searchMacosiconsApi(firstWord);
      const validHitL3 = hitsL3.find((hit) => isCandidateRelevant(cleanName, hit));
      if (validHitL3) {
        return validHitL3;
      }
    } catch {
      // End of levels
    }
  }

  return null;
}

export class BatchService {
  private static abortController: AbortController | null = null;

  public static isRunning(): boolean {
    return this.abortController !== null;
  }

  public static cancel(): void {
    if (this.abortController) {
      this.abortController.abort();
      this.abortController = null;
      updateBatchProgress({ isProcessing: false });
    }
  }

  /**
   * Queries macOSIcons API in parallel batches (chunk size 4) with multi-level search and relevance validation.
   */
  public static async autoMatchApps(
    apps: MacApp[],
    onProgress?: (index: number, total: number, row: BatchCandidateRow) => void
  ): Promise<BatchCandidateRow[]> {
    const results: BatchCandidateRow[] = apps.map((app) => ({
      app,
      matchStatus: 'idle',
      matchedHit: null,
      isSkipped: false,
    }));

    const CHUNK_SIZE = 4;
    for (let i = 0; i < apps.length; i += CHUNK_SIZE) {
      const chunk = apps.slice(i, i + CHUNK_SIZE);
      await Promise.all(
        chunk.map(async (app, chunkIdx) => {
          const globalIdx = i + chunkIdx;
          const targetRow = results[globalIdx];
          if (!targetRow) return;

          targetRow.matchStatus = 'searching';
          onProgress?.(globalIdx + 1, apps.length, targetRow);

          try {
            const matchedHit = await searchWithMultiLevelQueries(app.name);
            if (matchedHit) {
              targetRow.matchedHit = matchedHit;
              targetRow.matchStatus = 'matched';
            } else {
              targetRow.matchStatus = 'not_found';
              targetRow.matchedHit = null;
            }
          } catch {
            targetRow.matchStatus = 'not_found';
            targetRow.matchedHit = null;
          }

          onProgress?.(globalIdx + 1, apps.length, targetRow);
        })
      );
    }

    return results;
  }

  /**
   * Executes bulk injection with refresh=false per item and 1 atomic Dock restart at the end.
   */
  public static async executeBatch(
    items: BatchCandidateRow[],
    options?: { customIconDataUrl?: string; studioDataUrl?: string }
  ): Promise<{ successCount: number; failedCount: number }> {
    this.abortController = new AbortController();
    const signal = this.abortController.signal;

    const fallbackDataUrl = options?.customIconDataUrl || options?.studioDataUrl;
    const activeItems = items.filter(
      (item) => !item.isSkipped && (item.matchedHit || fallbackDataUrl || item.customIconDataUrl)
    );

    let success = 0;
    let failed = 0;

    updateBatchProgress({
      total: activeItems.length,
      current: 0,
      successCount: 0,
      failedCount: 0,
      isProcessing: true,
      currentAppName: 'Starting batch queue...',
    });

    // Upfront single-prompt batch elevation for root-owned / non-writable apps
    const candidatePaths = activeItems
      .map((it) => it.app.path || it.app.app_path || '')
      .filter((p): p is string => Boolean(p));
    if (candidatePaths.length > 0) {
      try {
        await elevateBatchAppsApi(candidatePaths);
      } catch (err) {
        console.warn('Batch upfront elevation non-fatal notice:', err);
      }
    }

    for (let i = 0; i < activeItems.length; i++) {
      if (signal.aborted) {
        break;
      }

      const item = activeItems[i];
      if (!item) continue;

      const appPath = item.app.path || item.app.app_path || '';
      updateBatchProgress({
        current: i + 1,
        currentAppName: item.app.name,
      });

      try {
        const payload: {
          app_path: string;
          app_name: string;
          icon_url?: string;
          icon_b64?: string;
          refresh: boolean;
        } = {
          app_path: appPath,
          app_name: item.app.name,
          refresh: false, // CRITICAL: Silent injection without intermediate Dock restarts
        };

        if (fallbackDataUrl) {
          payload.icon_b64 = fallbackDataUrl;
        } else if (item.customIconDataUrl) {
          payload.icon_b64 = item.customIconDataUrl;
        } else if (item.matchedHit) {
          payload.icon_url = item.matchedHit.icnsUrl || item.matchedHit.previewUrl;
        }

        // 60000ms timeout per injection to allow Touch ID / admin authentication
        const res = await Promise.race([
          injectIconApi(payload),
          new Promise<{ success?: boolean; error?: string }>((_, reject) =>
            setTimeout(() => reject(new Error('Injection timed out after 60000ms')), 60000)
          ),
        ]);

        if (res.success || !res.error) {
          item.matchStatus = 'injected';
          success++;
        } else {
          item.matchStatus = 'error';
          item.errorMessage = res.error || 'Failed to inject';
          failed++;
        }
      } catch (err) {
        item.matchStatus = 'error';
        item.errorMessage = err instanceof Error ? err.message : 'Unknown injection error';
        failed++;
      }

      updateBatchProgress({
        successCount: success,
        failedCount: failed,
      });

      // 50ms settling delay between apps
      await new Promise((resolve) => setTimeout(resolve, 50));
    }

    // Atomic Dock & Launchpad cache refresh step
    if (success > 0) {
      updateBatchProgress({ currentAppName: 'Finalizing Dock & Launchpad caches...' });
      try {
        await refreshDockApi();
      } catch (err) {
        console.warn('Dock refresh call encountered error:', err);
      }
    }

    const wasAborted = signal.aborted;
    this.abortController = null;
    updateBatchProgress({ isProcessing: false });

    await loadApps();

    showToast({
      title: wasAborted ? 'Batch Canceled' : 'Batch Injection Complete',
      message: `Updated ${success} apps (${failed} failed).`,
      type: success > 0 ? 'success' : failed > 0 ? 'error' : 'info',
      durationMs: 5000,
    });

    return { successCount: success, failedCount: failed };
  }

  /**
   * Sequentially restores factory icons for selected apps with refresh=false and 1 atomic Dock restart.
   */
  public static async executeBatchRestore(
    apps: MacApp[]
  ): Promise<{ successCount: number; failedCount: number }> {
    this.abortController = new AbortController();
    const signal = this.abortController.signal;

    let success = 0;
    let failed = 0;

    updateBatchProgress({
      total: apps.length,
      current: 0,
      successCount: 0,
      failedCount: 0,
      isProcessing: true,
      currentAppName: 'Restoring factory icons...',
    });

    // Upfront single-prompt batch elevation for root-owned / non-writable apps
    const candidatePaths = apps
      .map((a) => a.path || a.app_path || '')
      .filter((p): p is string => Boolean(p));
    if (candidatePaths.length > 0) {
      try {
        await elevateBatchAppsApi(candidatePaths);
      } catch (err) {
        console.warn('Batch restore upfront elevation non-fatal notice:', err);
      }
    }

    for (let i = 0; i < apps.length; i++) {
      if (signal.aborted) {
        break;
      }

      const app = apps[i];
      if (!app) continue;

      const appPath = app.path || app.app_path || '';
      updateBatchProgress({
        current: i + 1,
        currentAppName: app.name,
      });

      try {
        const res = await Promise.race([
          restoreIconApi(appPath, false), // refresh: false
          new Promise<{ success?: boolean; error?: string }>((_, reject) =>
            setTimeout(() => reject(new Error('Restore timed out after 60000ms')), 60000)
          ),
        ]);

        if (res.success || !res.error) {
          success++;
        } else {
          failed++;
        }
      } catch {
        failed++;
      }

      updateBatchProgress({
        successCount: success,
        failedCount: failed,
      });

      await new Promise((resolve) => setTimeout(resolve, 50));
    }

    if (success > 0) {
      updateBatchProgress({ currentAppName: 'Finalizing Dock & Launchpad caches...' });
      try {
        await refreshDockApi();
      } catch (err) {
        console.warn('Dock refresh call encountered error:', err);
      }
    }

    const wasAborted = signal.aborted;
    this.abortController = null;
    updateBatchProgress({ isProcessing: false });

    await loadApps();

    showToast({
      title: wasAborted ? 'Batch Restore Canceled' : 'Batch Restore Complete',
      message: `Restored ${success} apps (${failed} failed).`,
      type: success > 0 ? 'success' : failed > 0 ? 'error' : 'info',
      durationMs: 5000,
    });

    return { successCount: success, failedCount: failed };
  }
}
