import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { DoctorModal } from '@/components/Modals/DoctorModal';
import { BaseComponent } from '@/components/Common/BaseComponent';
import { $activeModal, openModal, closeModal } from '@/stores/uiStore';
import { DoctorService } from '@/services/doctorService';
import * as doctorApi from '@/api/doctorApi';
import { setApps } from '@/stores/appStore';

describe('DoctorModal Component (CLOD-03, D-05)', () => {
  let modal: DoctorModal;
  let element: HTMLElement;

  beforeEach(() => {
    document.body.innerHTML = '';
    closeModal();
    setApps([
      {
        name: 'Visual Studio Code',
        path: '/Applications/Visual Studio Code.app',
        bundle_id: 'com.microsoft.VSCode',
        has_custom_icon: false,
        is_running: false,
      },
      {
        name: 'Duplicate Item',
        path: '/Applications/VSCode Dup.app',
        bundle_id: 'com.microsoft.VSCode',
        has_custom_icon: false,
        is_running: false,
      },
    ]);

    modal = new DoctorModal();
    element = modal.render();
    document.body.appendChild(element);
  });

  afterEach(() => {
    modal.destroy();
    document.body.innerHTML = '';
    vi.restoreAllMocks();
  });

  it('should inherit from BaseComponent', () => {
    expect(modal).toBeInstanceOf(BaseComponent);
  });

  it('should open and close reactively when activeModal is system-doctor', () => {
    expect(element.classList.contains('opacity-0')).toBe(true);

    openModal('system-doctor');
    expect(element.classList.contains('opacity-100')).toBe(true);

    closeModal();
    expect(element.classList.contains('opacity-0')).toBe(true);
  });

  it('should execute diagnostic scan and populate health scorecard', async () => {
    const report = await modal.runScan();

    expect(report.totalScanned).toBeGreaterThan(0);
    const scorecard = element.querySelector('#doctor-scorecard-grid');
    expect(scorecard?.textContent).toContain('System Integrity');
    expect(scorecard?.textContent).toContain('Database Size & Rows');
    expect(scorecard?.textContent).toContain('Anomalies');
  });

  it('should render anomaly cards with severity tags when anomalies are detected', async () => {
    vi.spyOn(DoctorService, 'runDiagnosticScan').mockResolvedValue({
      timestamp: Date.now(),
      isHealthy: false,
      dbStatus: 'corrupted',
      totalScanned: 150,
      orphanedCount: 2,
      ghostCount: 1,
      emptyGroupsCount: 0,
      duplicateCount: 1,
      anomalies: [
        {
          id: 'anom_1',
          type: 'orphan',
          severity: 'high',
          title: 'Orphaned App /Applications/OldApp.app',
          details: 'Application path not found on disk',
          suggestedAction: 'Delete orphaned record',
        },
        {
          id: 'anom_2',
          type: 'duplicate',
          severity: 'low',
          title: 'Duplicate Bundle ID com.example.app',
          details: '2 records found with same ID',
          suggestedAction: 'Deduplicate table rows',
        },
      ],
    });

    await modal.runScan();

    const anomalyList = element.querySelector('#doctor-anomaly-list');
    expect(anomalyList?.querySelectorAll('div.rounded-xl').length).toBe(2);
    expect(anomalyList?.textContent).toContain('Orphaned App');
    expect(anomalyList?.textContent).toContain('Critical');
  });

  it('should execute 1-click full repair with clean API and single atomic Dock restart', async () => {
    const cleanSpy = vi.spyOn(doctorApi, 'executeFullDoctorRepairApi').mockResolvedValue({
      success: true,
      removed_count: 3,
    });
    const dockSpy = vi.spyOn(doctorApi, 'purgeIconCacheApi').mockResolvedValue({
      success: true,
    });

    await modal.handleFullRepair();

    expect(cleanSpy).toHaveBeenCalled();
    expect(dockSpy).toHaveBeenCalled();
  });

  it('should execute purge orphans only action', async () => {
    const cleanSpy = vi.spyOn(doctorApi, 'cleanGhostRecordsApi').mockResolvedValue({
      success: true,
      removed_count: 1,
    });
    const dockSpy = vi.spyOn(doctorApi, 'purgeIconCacheApi').mockResolvedValue({
      success: true,
    });

    await modal.handlePurgeOrphans();

    expect(cleanSpy).toHaveBeenCalled();
    expect(dockSpy).toHaveBeenCalled();
  });

  it('should execute reset grid layout action', async () => {
    const resetSpy = vi.spyOn(doctorApi, 'resetLaunchpadLayoutApi').mockResolvedValue({
      success: true,
    });
    const dockSpy = vi.spyOn(doctorApi, 'purgeIconCacheApi').mockResolvedValue({
      success: true,
    });

    await modal.handleResetLayout();

    expect(resetSpy).toHaveBeenCalled();
    expect(dockSpy).toHaveBeenCalled();
  });

  it('should execute purge icon cache and restart Dock action', async () => {
    const dockSpy = vi.spyOn(doctorApi, 'purgeIconCacheApi').mockResolvedValue({
      success: true,
    });

    await modal.handleRestartDock();

    expect(dockSpy).toHaveBeenCalled();
  });

  it('should render the macOS Permissions & Gatekeeper Assistant card', () => {
    const assistant = element.querySelector('#doctor-permissions-assistant');
    expect(assistant).not.toBeNull();
    expect(assistant?.textContent).toContain('macOS Permissions & Gatekeeper Assistant');
    expect(assistant?.textContent).toContain('xattr -cr "/Applications/Launchpad Icon Studio.app"');
    expect(assistant?.textContent).toContain('Full Disk Access');
    expect(assistant?.textContent).toContain('App Management');

    const copyBtn = assistant?.querySelector('#btn-copy-xattr-cmd');
    expect(copyBtn).not.toBeNull();
  });

  it('should copy xattr quarantine removal command to clipboard when clicked', async () => {
    const writeTextMock = vi.fn().mockResolvedValue(undefined);
    Object.defineProperty(navigator, 'clipboard', {
      value: {
        writeText: writeTextMock,
      },
      writable: true,
      configurable: true,
    });

    await modal.handleCopyXattrCommand();
    expect(writeTextMock).toHaveBeenCalledWith('xattr -cr "/Applications/Launchpad Icon Studio.app"');
  });

  it('should render corrupt icon anomalies and trigger 1-click auto-heal', async () => {
    vi.spyOn(DoctorService, 'runDiagnosticScan').mockResolvedValue({
      timestamp: Date.now(),
      isHealthy: false,
      dbStatus: 'corrupted',
      totalScanned: 150,
      orphanedCount: 0,
      ghostCount: 0,
      emptyGroupsCount: 0,
      duplicateCount: 0,
      corruptIconCount: 1,
      anomalies: [
        {
          id: 'anom_corrupt_test',
          type: 'corrupt_icon',
          severity: 'high',
          title: 'Corrupted Custom Icon (TestApp)',
          details: 'Application bundle has a 0-byte or corrupted Icon\\r file causing generic blue folder fallback.',
          path: '/Applications/TestApp.app',
          suggestedAction: 'Auto-heal bundle to restore true application icon.',
        },
      ],
    });

    const healSpy = vi.spyOn(modal, 'handleHealCorruptIcon').mockResolvedValue();

    await modal.runScan();

    const anomalyList = element.querySelector('#doctor-anomaly-list');
    expect(anomalyList?.textContent).toContain('Corrupted Custom Icon');
    expect(anomalyList?.textContent).toContain('Auto-Heal');

    const healBtn = anomalyList?.querySelector('.btn-heal-single-icon') as HTMLButtonElement;
    expect(healBtn).not.toBeNull();
    healBtn.click();

    expect(healSpy).toHaveBeenCalledWith('/Applications/TestApp.app');
  });

  it('should execute auto-heal corrupt icons action via service and API', async () => {
    const healSpy = vi.spyOn(doctorApi, 'healCorruptIconsApi').mockResolvedValue({
      success: true,
      deleted_count: 1,
    });
    const dockSpy = vi.spyOn(doctorApi, 'purgeIconCacheApi').mockResolvedValue({
      success: true,
    });

    await modal.handleHealCorruptIcon('/Applications/TestApp.app');

    expect(healSpy).toHaveBeenCalledWith('/Applications/TestApp.app');
    expect(dockSpy).toHaveBeenCalled();
  });

  it('should clean up on destroy', () => {
    modal.destroy();
    expect(document.body.contains(element)).toBe(false);
  });
});

