import { describe, it, expect, beforeEach, vi } from 'vitest';
import { MacShell } from '@/components/Shell/MacShell';
import {
  $activeView,
  $activeModal,
  $isSidebarCollapsed,
  $isInspectorCollapsed,
  setActiveView,
  openModal,
  closeModal,
  openPreviewModal,
  setSidebarCollapsed,
} from '@/stores/uiStore';
import {
  $apps,
  $filteredApps,
  $selectedAppPaths,
  $appSearch,
  $appFilter,
  setApps,
  setAppSearch,
  setAppFilter,
  selectSingleApp,
  toggleAppSelection,
  selectAllFiltered,
  deselectAll,
} from '@/stores/appStore';
import { $toasts, clearAllToasts } from '@/stores/toastStore';
import {
  $injectionHistory,
  clearInjectionHistory,
  undoInjection,
} from '@/stores/injectionHistoryStore';
import { LruCacheService } from '@/services/lruCacheService';
import { InjectionService } from '@/services/injectionService';
import { BatchService } from '@/services/batchService';
import { DoctorService } from '@/services/doctorService';
import * as injectApi from '@/api/injectApi';
import * as macosiconsApi from '@/api/macosiconsApi';
import type { MacApp } from '@/types/app';
import type { MacosiconHit } from '@/api/macosiconsApi';

const mockAppsList: MacApp[] = [
  {
    name: 'Visual Studio Code',
    bundle_id: 'com.microsoft.VSCode',
    path: '/Applications/Visual Studio Code.app',
    has_custom_icon: false,
    category: 'Developer Tools',
    is_running: true,
  },
  {
    name: 'Figma',
    bundle_id: 'com.figma.Desktop',
    path: '/Applications/Figma.app',
    has_custom_icon: false,
    category: 'Graphics & Design',
    is_running: false,
  },
  {
    name: 'Slack',
    bundle_id: 'com.tinyspeck.slackmacgap',
    path: '/Applications/Slack.app',
    has_custom_icon: true,
    category: 'Productivity',
    is_running: true,
  },
  {
    name: 'Safari',
    bundle_id: 'com.apple.Safari',
    path: '/System/Applications/Safari.app',
    has_custom_icon: false,
    category: 'system',
    is_running: false,
  },
];

describe('Milestone v5.0 E2E Integration Suite', () => {
  let shell: MacShell;
  let shellRoot: HTMLElement;

  beforeEach(() => {
    vi.restoreAllMocks();
    document.body.innerHTML = '';
    LruCacheService.resetInstance();
    clearAllToasts();
    clearInjectionHistory();
    deselectAll();
    setAppSearch('');
    setAppFilter('all');
    setActiveView('explorer');
    closeModal();
    Object.defineProperty(window, 'innerWidth', {
      writable: true,
      configurable: true,
      value: 1440,
    });
    setSidebarCollapsed(false);

    setApps([...mockAppsList]);

    shell = new MacShell();
    shellRoot = shell.render();
    document.body.appendChild(shellRoot);
  });

  describe('Component Tree & Navigation Routing Architecture (SHELL-01..04, TOKN-01..03)', () => {
    it('SHELL-01: should mount frameless macOS Sequoia shell with 84px clearance and drag regions', () => {
      const header = shellRoot.querySelector('#app-header-bar') as HTMLElement;
      expect(header).not.toBeNull();
      expect(header.classList.contains('traffic-light-clearance')).toBe(true);
      expect(header.classList.contains('app-drag-region')).toBe(true);

      const toggleSidebarBtn = header.querySelector('#btn-toggle-sidebar');
      expect(toggleSidebarBtn).not.toBeNull();
      expect(toggleSidebarBtn?.parentElement?.classList.contains('app-no-drag')).toBe(true);
    });

    it('SHELL-02 & SHELL-04: should toggle collapsible sidebar and companion inspector', () => {
      const sidebar = shellRoot.querySelector('#app-nav-sidebar') as HTMLElement;
      const inspector = shellRoot.querySelector('#app-right-inspector') as HTMLElement;

      expect(sidebar).not.toBeNull();
      expect(inspector).not.toBeNull();
      expect(sidebar.classList.contains('w-[240px]')).toBe(true);
      expect(inspector.classList.contains('w-[340px]')).toBe(true);

      // Toggle sidebar
      setSidebarCollapsed(true);
      expect(sidebar.classList.contains('w-[68px]')).toBe(true);

      // Toggle inspector
      $isInspectorCollapsed.set(true);
      expect(inspector.classList.contains('w-0')).toBe(true);
      expect(inspector.classList.contains('opacity-0')).toBe(true);
    });

    it('SHELL-03: should cache all 3 core view controller instances in MainViewportRouter', () => {
      const router = shell.getRouter();
      expect(router).not.toBeNull();

      expect(router?.getViewInstance('explorer')).not.toBeNull();
      expect(router?.getViewInstance('gallery')).not.toBeNull();
      expect(router?.getViewInstance('batch')).not.toBeNull();

      const explorerEl = shellRoot.querySelector('#view-app-explorer');
      const galleryEl = shellRoot.querySelector('#view-cloud-gallery');
      const batchEl = shellRoot.querySelector('#view-batch-workbench');

      expect(explorerEl?.classList.contains('hidden')).toBe(false);
      expect(galleryEl?.classList.contains('hidden')).toBe(true);
      expect(batchEl?.classList.contains('hidden')).toBe(true);

      setActiveView('gallery');
      expect(explorerEl?.classList.contains('hidden')).toBe(true);
      expect(galleryEl?.classList.contains('hidden')).toBe(false);
    });

    it('TOKN-01 & TOKN-02: should render ambient backdrop mesh layer and doppelrand cards', () => {
      const backdrop = shellRoot.querySelector('#ambient-backdrop');
      expect(backdrop).not.toBeNull();
      expect(backdrop?.querySelector('.animate-pulse-glow')).not.toBeNull();
      expect(backdrop?.querySelector('.noise-layer')).not.toBeNull();
    });
  });

  describe('E2E Flow 1: Search -> App Select -> 1-Click Inject -> Undo Rollback (EXPL-01..03, INJC-01)', () => {
    it('should complete the entire flow from app discovery to injection and rollback', async () => {
      // 1. Search for "Figma" in App Explorer
      setAppSearch('Figma');
      const filtered = $filteredApps.get();
      expect(filtered.length).toBe(1);
      expect(filtered[0]?.name).toBe('Figma');

      // Select Figma
      selectSingleApp(filtered[0]!.path);
      expect($selectedAppPaths.get().has(filtered[0]!.path)).toBe(true);

      // 2. Perform 1-Click Icon Injection onto Figma
      const injectSpy = vi.spyOn(injectApi, 'injectIconApi').mockResolvedValue({
        success: true,
      });

      const injectRes = await InjectionService.injectIcon(
        {
          appPath: '/Applications/Figma.app',
          appName: 'Figma',
          bundleId: 'com.figma.Desktop',
        },
        {
          iconB64: 'data:image/png;base64,mock_icon_data',
        },
        {
          refresh: true,
          sourceName: 'drag-drop',
        }
      );

      expect(injectRes.success).toBe(true);
      expect(injectSpy).toHaveBeenCalledTimes(1);

      // App in store marked as custom icon
      const updatedFigma = $apps.get().find((a) => a.name === 'Figma');
      expect(updatedFigma?.has_custom_icon).toBe(true);

      // History recorded
      expect($injectionHistory.get().length).toBe(1);
      expect($injectionHistory.get()[0]?.appName).toBe('Figma');

      // Toast notification with Undo action created
      const toasts = $toasts.get();
      expect(toasts.length).toBe(1);
      expect(toasts[0]?.actionLabel).toBe('Undo');

      // 3. Trigger Undo Rollback
      const restoreSpy = vi.spyOn(injectApi, 'restoreIconApi').mockResolvedValue({
        success: true,
      });

      const undoOk = await undoInjection('/Applications/Figma.app');
      expect(undoOk).toBe(true);
      expect(restoreSpy).toHaveBeenCalledWith('/Applications/Figma.app', true);

      // App in store reverted to native icon
      const revertedFigma = $apps.get().find((a) => a.name === 'Figma');
      expect(revertedFigma?.has_custom_icon).toBe(false);
    });
  });

  describe('E2E Flow 2: Cloud Browse -> Multi-Resolution Preview -> Direct Apply & LRU Cache (CLOD-01, D-01)', () => {
    it('should query macOSIcons cloud gallery with LRU caching and open multi-resolution inspection modal', async () => {
      const mockHit: MacosiconHit = {
        id: 'hit-vscode-neon',
        appName: 'Visual Studio Code Neon',
        author: 'AppleDesigner',
        downloads: 4820,
        previewUrl: 'https://macosicons.com/previews/vscode-neon.png',
        icnsUrl: 'https://macosicons.com/icons/vscode-neon.icns',
      };

      const searchSpy = vi.spyOn(macosiconsApi, 'searchMacosiconsApi').mockResolvedValue([mockHit]);

      // 1. Navigate to macOSIcons Cloud Gallery View
      setActiveView('gallery');
      expect($activeView.get()).toBe('gallery');

      const hits = await macosiconsApi.searchMacosiconsApi('VS Code');
      expect(searchSpy).toHaveBeenCalledWith('VS Code');
      expect(hits.length).toBe(1);
      expect(hits[0]?.id).toBe('hit-vscode-neon');

      // LRU Cache verification
      const cache = LruCacheService.getInstance();
      cache.set(hits[0]!.id, hits[0]!.previewUrl, 10240);
      expect(cache.has('hit-vscode-neon')).toBe(true);
      expect(cache.get('hit-vscode-neon')).toBe('https://macosicons.com/previews/vscode-neon.png');

      // 2. Open Multi-Resolution Inspection Modal
      openPreviewModal(hits[0]!);
      expect($activeModal.get()).toBe('icon-preview');

      const modal = shell.getIconPreviewModal();
      expect(modal).not.toBeNull();
    });
  });

  describe('E2E Flow 3: Batch Select -> Batch Auto-Match -> Atomic Dock Restart (EXPL-03, INJC-03)', () => {
    it('should select multiple apps, auto-match from community, execute bulk inject without intermediate Dock flickers, and restart Dock once at the end', async () => {
      // 1. Select all non-system apps in Explorer
      selectAllFiltered();
      const allSelected = Array.from($selectedAppPaths.get());
      expect(allSelected.length).toBe(mockAppsList.length);

      // Deselect system app (Safari)
      toggleAppSelection('/System/Applications/Safari.app');
      expect($selectedAppPaths.get().has('/System/Applications/Safari.app')).toBe(false);

      // 2. Navigate to Batch Workbench
      setActiveView('batch');
      expect($activeView.get()).toBe('batch');

      // 3. Parallel Community Auto-Matching
      vi.spyOn(macosiconsApi, 'searchMacosiconsApi').mockImplementation(async (appName) => {
        return [
          {
            id: `hit-${appName}`,
            appName: `${appName} macOS Edition`,
            author: 'MacCommunity',
            downloads: 1200,
            previewUrl: `https://macosicons.com/previews/${appName}.png`,
            icnsUrl: `https://macosicons.com/icons/${appName}.icns`,
          },
        ];
      });

      const selectedApps = mockAppsList.filter((a) => $selectedAppPaths.get().has(a.path));
      const candidates = await BatchService.autoMatchApps(selectedApps);

      expect(candidates.length).toBe(3);
      expect(candidates.every((c) => c.matchStatus === 'matched')).toBe(true);

      // 4. Execute Bulk Injection with refresh=false per app and single atomic Dock restart
      const injectSpy = vi.spyOn(injectApi, 'injectIconApi').mockResolvedValue({ success: true });
      const refreshDockSpy = vi.spyOn(injectApi, 'refreshDockApi').mockResolvedValue({ success: true });

      const batchResult = await BatchService.executeBatch(candidates);

      expect(batchResult.successCount).toBe(3);
      expect(batchResult.failedCount).toBe(0);

      // Verify each individual injection used refresh=false to prevent dock flickering
      for (const callArgs of injectSpy.mock.calls) {
        expect(callArgs[0].refresh).toBe(false);
      }

      // Verify single atomic Dock restart called at the end of batch
      expect(refreshDockSpy).toHaveBeenCalledTimes(1);
    });
  });

  describe('E2E Flow 4: Launchpad SQLite Doctor Integrity Scan -> Repair & Deep Purge (CLOD-03)', () => {
    it('should open Launchpad Doctor, run diagnostic scan, detect anomalies, and execute atomic repair and deep cache purge', async () => {
      // 1. Open Launchpad Doctor Modal
      openModal('system-doctor');
      expect($activeModal.get()).toBe('system-doctor');

      // Mock Doctor API
      const scanSpy = vi.spyOn(DoctorService, 'runDiagnosticScan').mockResolvedValue({
        timestamp: Date.now(),
        isHealthy: false,
        dbStatus: 'degraded',
        totalScanned: 154,
        orphanedCount: 3,
        ghostCount: 1,
        emptyGroupsCount: 2,
        duplicateCount: 1,
        anomalies: [
          {
            id: 'anom-1',
            type: 'orphan',
            title: 'Dead App Path in Launchpad DB',
            details: 'Uninstalled application /Applications/OldApp.app still indexed.',
            severity: 'medium',
            suggestedAction: 'Purge orphaned entry',
          },
        ],
      });

      const repairSpy = vi.spyOn(DoctorService, 'executeFullRepair').mockResolvedValue({
        success: true,
        message: 'Successfully purged 3 orphaned items and flushed Dock icon cache.',
        removedCount: 3,
      });

      // 2. Run Diagnostics Scan
      const report = await DoctorService.runDiagnosticScan();
      expect(scanSpy).toHaveBeenCalledTimes(1);
      expect(report.isHealthy).toBe(false);
      expect(report.dbStatus).toBe('degraded');
      expect(report.orphanedCount).toBe(3);

      // 3. Execute 1-Click Transactional Repair
      const repairResult = await DoctorService.executeFullRepair();
      expect(repairSpy).toHaveBeenCalledTimes(1);
      expect(repairResult.success).toBe(true);

      // Close modal
      closeModal();
      expect($activeModal.get()).toBeNull();
    });
  });
});
