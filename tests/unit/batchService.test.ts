import { describe, it, expect, beforeEach, vi, afterEach } from 'vitest';
import { BatchService } from '@/services/batchService';
import { $batchProgress, updateBatchProgress, setApps } from '@/stores/appStore';
import { clearAllToasts, $toasts } from '@/stores/toastStore';
import * as injectApi from '@/api/injectApi';
import * as macosiconsApi from '@/api/macosiconsApi';
import * as appsApi from '@/api/appsApi';
import type { MacApp, BatchCandidateRow } from '@/types/app';

const mockApps: MacApp[] = [
  { name: 'VS Code', bundle_id: 'com.microsoft.VSCode', path: '/Applications/VSCode.app', has_custom_icon: false },
  { name: 'Slack', bundle_id: 'com.tinyspeck.slackmacgap', path: '/Applications/Slack.app', has_custom_icon: false },
  { name: 'Discord', bundle_id: 'com.hnc.Discord', path: '/Applications/Discord.app', has_custom_icon: false },
  { name: 'Spotify', bundle_id: 'com.spotify.client', path: '/Applications/Spotify.app', has_custom_icon: false },
  { name: 'Figma', bundle_id: 'com.figma.Desktop', path: '/Applications/Figma.app', has_custom_icon: false },
];

describe('BatchService Engine (INJC-03, D-04, D-05, D-06)', () => {
  beforeEach(() => {
    vi.restoreAllMocks();
    clearAllToasts();
    setApps(mockApps);
    vi.spyOn(appsApi, 'fetchAppsApi').mockResolvedValue(mockApps);
    updateBatchProgress({
      total: 0,
      current: 0,
      successCount: 0,
      failedCount: 0,
      isProcessing: false,
      currentAppName: '',
    });
  });

  afterEach(() => {
    BatchService.cancel();
  });

  describe('Parallel Auto-Matching (D-04)', () => {
    it('should chunk apps in groups of 4 and populate matchedHit and status', async () => {
      const searchSpy = vi.spyOn(macosiconsApi, 'searchMacosiconsApi').mockImplementation(async (query) => {
        return [
          {
            id: `icon-${query}`,
            appName: `${query} Custom`,
            author: 'Designer',
            downloads: 100,
            previewUrl: 'https://example.com/prev.png',
            icnsUrl: 'https://example.com/icon.icns',
          },
        ];
      });

      const progressUpdates: Array<{ current: number; total: number }> = [];
      const rows = await BatchService.autoMatchApps(mockApps, (curr, tot) => {
        progressUpdates.push({ current: curr, total: tot });
      });

      expect(rows.length).toBe(5);
      expect(searchSpy).toHaveBeenCalledTimes(5);
      expect(rows.every((r) => r.matchStatus === 'matched')).toBe(true);
      expect(rows[0]?.matchedHit?.appName).toBe('VS Code Custom');
      expect(progressUpdates.length).toBeGreaterThan(0);
    });

    it('should set not_found status when macosiconsApi returns empty hits or errors', async () => {
      vi.spyOn(macosiconsApi, 'searchMacosiconsApi').mockResolvedValue([]);

      const rows = await BatchService.autoMatchApps([mockApps[0]!]);
      expect(rows.length).toBe(1);
      expect(rows[0]?.matchStatus).toBe('not_found');
      expect(rows[0]?.matchedHit).toBeNull();
    });

    it('should strip common suffixes in Level 2 if Level 1 yields 0 hits', async () => {
      const searchSpy = vi.spyOn(macosiconsApi, 'searchMacosiconsApi').mockImplementation(async (query) => {
        if (query === 'MacDroid Pro') return [];
        if (query === 'MacDroid') {
          return [
            {
              id: 'icon-macdroid',
              appName: 'MacDroid Dark',
              author: 'Designer',
              downloads: 50,
              previewUrl: 'https://example.com/p.png',
              icnsUrl: 'https://example.com/i.icns',
            },
          ];
        }
        return [];
      });

      const app: MacApp = { name: 'MacDroid Pro', bundle_id: 'com.eltima.macdroid', path: '/Applications/MacDroid Pro.app', has_custom_icon: false };
      const rows = await BatchService.autoMatchApps([app]);

      expect(rows[0]?.matchStatus).toBe('matched');
      expect(rows[0]?.matchedHit?.appName).toBe('MacDroid Dark');
      expect(searchSpy).toHaveBeenCalledWith('MacDroid Pro');
      expect(searchSpy).toHaveBeenCalledWith('MacDroid');
    });

    it('should fallback to first distinct word in Level 3 if Level 1 and 2 yield 0 hits', async () => {
      const searchSpy = vi.spyOn(macosiconsApi, 'searchMacosiconsApi').mockImplementation(async (query) => {
        if (query === 'Affinity Publisher 2') return [];
        if (query === 'Affinity') {
          return [
            {
              id: 'icon-affinity',
              appName: 'Affinity Suite',
              author: 'Designer',
              downloads: 150,
              previewUrl: 'https://example.com/p.png',
              icnsUrl: 'https://example.com/i.icns',
            },
          ];
        }
        return [];
      });

      const app: MacApp = { name: 'Affinity Publisher 2', bundle_id: 'com.seriflabs.affinitypublisher2', path: '/Applications/Affinity Publisher 2.app', has_custom_icon: false };
      const rows = await BatchService.autoMatchApps([app]);

      expect(rows[0]?.matchStatus).toBe('matched');
      expect(rows[0]?.matchedHit?.appName).toBe('Affinity Suite');
      expect(searchSpy).toHaveBeenCalledWith('Affinity');
    });

    it('should reject irrelevant candidate hits and set matchStatus to not_found', async () => {
      vi.spyOn(macosiconsApi, 'searchMacosiconsApi').mockResolvedValue([
        {
          id: 'icon-xcode',
          appName: 'Xcode Pro Dark',
          author: 'ryandxter',
          downloads: 3000,
          previewUrl: 'https://example.com/xcode.png',
          icnsUrl: 'https://example.com/xcode.icns',
        },
      ]);

      const app: MacApp = { name: 'LumaBooth', bundle_id: 'com.lumasoftware.lumabooth', path: '/Applications/LumaBooth.app', has_custom_icon: false };
      const rows = await BatchService.autoMatchApps([app]);

      expect(rows[0]?.matchStatus).toBe('not_found');
      expect(rows[0]?.matchedHit).toBeNull();
    });
  });

  describe('Sequential Batch Injection & Atomic Dock Restart (D-05, D-06)', () => {
    it('should inject each app with refresh: false and invoke refreshDockApi exactly ONCE upon completion', async () => {
      const injectSpy = vi.spyOn(injectApi, 'injectIconApi').mockResolvedValue({ success: true });
      const refreshDockSpy = vi.spyOn(injectApi, 'refreshDockApi').mockResolvedValue({ success: true });

      const candidateRows: BatchCandidateRow[] = mockApps.slice(0, 3).map((app) => ({
        app,
        matchStatus: 'matched',
        matchedHit: {
          id: `icon-${app.name}`,
          appName: app.name,
          author: 'Author',
          downloads: 50,
          previewUrl: 'https://example.com/p.png',
          icnsUrl: 'https://example.com/i.icns',
        },
        isSkipped: false,
      }));

      const res = await BatchService.executeBatch(candidateRows);

      expect(res.successCount).toBe(3);
      expect(res.failedCount).toBe(0);

      // Verify all intermediate injections called with refresh: false (Pitfall 6 prevention)
      expect(injectSpy).toHaveBeenCalledTimes(3);
      injectSpy.mock.calls.forEach((call) => {
        expect(call[0].refresh).toBe(false);
      });

      // Verify atomic Dock restart called exactly once
      expect(refreshDockSpy).toHaveBeenCalledTimes(1);

      // Verify completion toast
      const toasts = $toasts.get();
      expect(toasts.some((t) => t.title === 'Batch Injection Complete')).toBe(true);
    });

    it('should ignore skipped candidate rows during batch execution', async () => {
      const injectSpy = vi.spyOn(injectApi, 'injectIconApi').mockResolvedValue({ success: true });
      vi.spyOn(injectApi, 'refreshDockApi').mockResolvedValue({ success: true });

      const candidateRows: BatchCandidateRow[] = [
        {
          app: mockApps[0]!,
          matchStatus: 'matched',
          matchedHit: { id: '1', appName: 'VS Code', author: 'A', downloads: 1, previewUrl: 'p', icnsUrl: 'i' },
          isSkipped: false,
        },
        {
          app: mockApps[1]!,
          matchStatus: 'matched',
          matchedHit: { id: '2', appName: 'Slack', author: 'A', downloads: 1, previewUrl: 'p', icnsUrl: 'i' },
          isSkipped: true, // Skipped
        },
      ];

      const res = await BatchService.executeBatch(candidateRows);
      expect(res.successCount).toBe(1);
      expect(injectSpy).toHaveBeenCalledTimes(1);
      expect(injectSpy).toHaveBeenCalledWith(expect.objectContaining({ app_name: 'VS Code' }));
    });

    it('should remain resilient and continue queue execution if an individual item errors', async () => {
      const injectSpy = vi.spyOn(injectApi, 'injectIconApi')
        .mockResolvedValueOnce({ success: true })
        .mockResolvedValueOnce({ success: false, error: 'File locked' })
        .mockResolvedValueOnce({ success: true });
      const refreshDockSpy = vi.spyOn(injectApi, 'refreshDockApi').mockResolvedValue({ success: true });

      const candidateRows: BatchCandidateRow[] = mockApps.slice(0, 3).map((app) => ({
        app,
        matchStatus: 'matched',
        matchedHit: { id: '1', appName: app.name, author: 'A', downloads: 1, previewUrl: 'p', icnsUrl: 'i' },
        isSkipped: false,
      }));

      const res = await BatchService.executeBatch(candidateRows);
      expect(res.successCount).toBe(2);
      expect(res.failedCount).toBe(1);
      expect(candidateRows[1]?.matchStatus).toBe('error');
      expect(candidateRows[1]?.errorMessage).toBe('File locked');
      expect(refreshDockSpy).toHaveBeenCalledTimes(1);
    });

    it('should support AbortController cancellation via BatchService.cancel()', async () => {
      let callCount = 0;
      vi.spyOn(injectApi, 'injectIconApi').mockImplementation(async () => {
        callCount++;
        if (callCount === 1) {
          BatchService.cancel();
        }
        return { success: true };
      });
      vi.spyOn(injectApi, 'refreshDockApi').mockResolvedValue({ success: true });

      const candidateRows: BatchCandidateRow[] = mockApps.map((app) => ({
        app,
        matchStatus: 'matched',
        matchedHit: { id: '1', appName: app.name, author: 'A', downloads: 1, previewUrl: 'p', icnsUrl: 'i' },
        isSkipped: false,
      }));

      const res = await BatchService.executeBatch(candidateRows);
      expect(res.successCount).toBe(1);
      expect(callCount).toBe(1);
      expect($batchProgress.get().isProcessing).toBe(false);
      expect($toasts.get().some((t) => t.title === 'Batch Canceled')).toBe(true);
    });
  });

  describe('Batch Restore (INJC-03, D-05)', () => {
    it('should restore apps with refresh: false and trigger 1 atomic Dock restart', async () => {
      const restoreSpy = vi.spyOn(injectApi, 'restoreIconApi').mockResolvedValue({ success: true });
      const refreshDockSpy = vi.spyOn(injectApi, 'refreshDockApi').mockResolvedValue({ success: true });

      const res = await BatchService.executeBatchRestore(mockApps.slice(0, 3));
      expect(res.successCount).toBe(3);
      expect(restoreSpy).toHaveBeenCalledTimes(3);
      restoreSpy.mock.calls.forEach((call) => {
        expect(call[1]).toBe(false); // refresh: false
      });
      expect(refreshDockSpy).toHaveBeenCalledTimes(1);
      expect($toasts.get().some((t) => t.title === 'Batch Restore Complete')).toBe(true);
    });
  });
});
