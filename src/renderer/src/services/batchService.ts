import { updateBatchProgress, loadApps } from '@/stores/appStore';
import { injectIconApi, refreshDockApi, restoreIconApi } from '@/api/injectApi';
import { searchMacosiconsApi } from '@/api/macosiconsApi';
import { showToast } from '@/stores/toastStore';
import type { MacApp, BatchCandidateRow } from '@/types/app';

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
   * Queries macOSIcons API in parallel batches (chunk size 4) for selected applications.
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
            const hits = await searchMacosiconsApi(app.name);
            if (hits.length > 0 && hits[0]) {
              targetRow.matchedHit = hits[0];
              targetRow.matchStatus = 'matched';
            } else {
              targetRow.matchStatus = 'not_found';
            }
          } catch {
            targetRow.matchStatus = 'not_found';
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

        // 5000ms timeout per injection
        const res = await Promise.race([
          injectIconApi(payload),
          new Promise<{ success?: boolean; error?: string }>((_, reject) =>
            setTimeout(() => reject(new Error('Injection timed out after 5000ms')), 5000)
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
            setTimeout(() => reject(new Error('Restore timed out after 5000ms')), 5000)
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
