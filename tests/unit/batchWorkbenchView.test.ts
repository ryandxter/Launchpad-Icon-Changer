import { describe, it, expect, beforeEach, vi } from 'vitest';
import { BatchWorkbenchView } from '@/components/Views/BatchWorkbenchView';
import { BaseComponent } from '@/components/Common/BaseComponent';
import { $apps, $selectedAppPaths, $batchProgress, setApps, deselectAll, updateBatchProgress } from '@/stores/appStore';
import { $activeView, setActiveView } from '@/stores/uiStore';
import { BatchService } from '@/services/batchService';
import type { MacApp } from '@/types/app';

const mockApps: MacApp[] = [
  { name: 'Visual Studio Code', bundle_id: 'com.microsoft.VSCode', path: '/Applications/VSCode.app', has_custom_icon: false },
  { name: 'Slack', bundle_id: 'com.tinyspeck.slackmacgap', path: '/Applications/Slack.app', has_custom_icon: true },
];

describe('BatchWorkbenchView Component (INJC-03, D-04)', () => {
  beforeEach(() => {
    document.body.innerHTML = '';
    deselectAll();
    setActiveView('batch');
    setApps(mockApps);
    updateBatchProgress({
      total: 0,
      current: 0,
      successCount: 0,
      failedCount: 0,
      isProcessing: false,
      currentAppName: '',
    });

    window.electronAPI = {
      platform: 'darwin',
      version: '39.0.0',
      isElectron: true,
      openFileDialog: vi.fn(),
      saveFileDialog: vi.fn(),
      writeImageToClipboard: vi.fn(),
      writeFilesToClipboard: vi.fn(),
      bounceDock: vi.fn(),
      setDockProgress: vi.fn(),
      setDockBadge: vi.fn(),
      getSidecarInfo: vi.fn(),
      showItemInFolder: vi.fn(),
      getPathForFile: vi.fn(),
    };
  });

  it('should inherit from BaseComponent', () => {
    const view = new BatchWorkbenchView();
    expect(view).toBeInstanceOf(BaseComponent);
    view.destroy();
  });

  it('should render empty state when no apps are selected', () => {
    const view = new BatchWorkbenchView();
    const el = view.render();
    document.body.appendChild(el);

    expect(el.querySelector('#btn-batch-goto-explorer')).not.toBeNull();
    expect(el.textContent).toContain('No Applications Selected');

    // Clicking Browse App Explorer button switches active view
    const gotoBtn = el.querySelector('#btn-batch-goto-explorer') as HTMLButtonElement;
    gotoBtn.click();
    expect($activeView.get()).toBe('explorer');

    view.destroy();
  });

  it('should render side-by-side comparison table when apps are selected', () => {
    $selectedAppPaths.set(new Set([mockApps[0]!.path, mockApps[1]!.path]));

    const view = new BatchWorkbenchView();
    const el = view.render();
    document.body.appendChild(el);

    const rows = el.querySelectorAll('.batch-row');
    expect(rows.length).toBe(2);

    expect(el.textContent).toContain('Visual Studio Code');
    expect(el.textContent).toContain('Slack');
    expect(el.textContent).toContain('Transfer');
    expect(el.textContent).toContain('Candidate Replacement Match');

    view.destroy();
  });

  it('should toggle row skipped state when clicking skip button', () => {
    $selectedAppPaths.set(new Set([mockApps[0]!.path]));

    const view = new BatchWorkbenchView();
    const el = view.render();
    document.body.appendChild(el);

    const row = el.querySelector('.batch-row');
    expect(row).not.toBeNull();
    expect(row?.classList.contains('opacity-40')).toBe(false);

    const skipBtn = row?.querySelector('button[title="Skip from Batch"]') as HTMLButtonElement;
    expect(skipBtn).not.toBeNull();
    skipBtn.click();

    // Now skipped
    const updatedRow = el.querySelector('.batch-row');
    expect(updatedRow?.classList.contains('opacity-40')).toBe(true);

    view.destroy();
  });

  it('should reactively display progress bar and status when batch is processing', () => {
    $selectedAppPaths.set(new Set([mockApps[0]!.path]));

    const view = new BatchWorkbenchView();
    const el = view.render();
    document.body.appendChild(el);

    const progressBanner = el.querySelector('#batch-view-progress') as HTMLElement;
    expect(progressBanner.classList.contains('hidden')).toBe(true);

    updateBatchProgress({
      total: 4,
      current: 2,
      isProcessing: true,
      currentAppName: 'Slack.app',
    });

    expect(progressBanner.classList.contains('hidden')).toBe(false);
    expect(el.querySelector('#batch-view-progress-percent')?.textContent).toBe('50%');
    expect(el.querySelector('#batch-view-progress-label')?.textContent).toContain('Slack.app');

    view.destroy();
  });

  it('should trigger Auto-Match via Auto-Match Community button', async () => {
    $selectedAppPaths.set(new Set([mockApps[0]!.path]));
    const autoMatchSpy = vi.spyOn(BatchService, 'autoMatchApps').mockResolvedValue([
      {
        app: mockApps[0]!,
        matchStatus: 'matched',
        matchedHit: { id: '1', appName: 'VS Code Neon', author: 'Dev', downloads: 10, previewUrl: 'u', icnsUrl: 'i' },
        isSkipped: false,
      },
    ]);

    const view = new BatchWorkbenchView();
    const el = view.render();
    document.body.appendChild(el);

    const autoMatchBtn = el.querySelector('#btn-batch-autofetch-view') as HTMLButtonElement;
    expect(autoMatchBtn).not.toBeNull();

    autoMatchBtn.click();
    expect(autoMatchSpy).toHaveBeenCalledTimes(1);

    view.destroy();
  });

  it('should clean up DOM on destroy()', () => {
    const view = new BatchWorkbenchView();
    const el = view.render();
    document.body.appendChild(el);

    expect(document.body.contains(el)).toBe(true);
    view.destroy();
    expect(document.body.contains(el)).toBe(false);
  });
});
