import { BaseComponent } from '../Common/BaseComponent';
import {
  $apps,
  $selectedAppPaths,
  $batchProgress,
  deselectAll,
  toggleAppSelection,
} from '@/stores/appStore';
import { setActiveView } from '@/stores/uiStore';
import { BatchService } from '@/services/batchService';
import { searchMacosiconsApi, type MacosiconHit } from '@/api/macosiconsApi';
import { getAppIconUrl } from '@/api/appsApi';
import { showToast } from '@/stores/toastStore';
import { DropzoneController } from '@/utils/dragGuard';
import type { MacApp, BatchCandidateRow } from '@/types/app';

/**
 * BatchWorkbenchView Component
 * Liquid Dark Glass multi-app comparison command center with side-by-side Target vs Candidate preview,
 * parallel community auto-matching, per-row candidate swapping, skip toggles, queue telemetry,
 * and universal sandboxed .app drag-and-drop ingestion.
 */
export class BatchWorkbenchView extends BaseComponent {
  private canvasGetter?: () => HTMLCanvasElement | null;
  private candidateRows: Map<string, BatchCandidateRow> = new Map();
  private dropzoneController = new DropzoneController();
  private cleanupDropzone?: () => void;
  private swapModalEl: HTMLElement | null = null;
  private activeSwapAppPath: string | null = null;

  constructor(canvasGetter?: () => HTMLCanvasElement | null) {
    super();
    this.canvasGetter = canvasGetter;
  }

  public setCanvasGetter(getter: () => HTMLCanvasElement | null): void {
    this.canvasGetter = getter;
  }

  public render(): HTMLElement {
    const viewContainer = document.createElement('div');
    viewContainer.id = 'view-batch-workbench';
    viewContainer.className =
      'w-full h-full flex flex-col min-h-0 min-w-0 p-3 md:p-5 overflow-hidden select-none relative';

    const card = document.createElement('div');
    card.className =
      'bg-glass-bg backdrop-blur-[40px] border border-glass-border rounded-xl shadow-[0_8px_30px_rgba(0,0,0,0.04)] h-full flex flex-col p-4 md:p-6 overflow-hidden';

    // 1. Sticky Header Toolbar
    const header = document.createElement('div');
    header.className =
      'flex flex-wrap items-center justify-between gap-3 border-b border-glass-border pb-4 shrink-0';

    const titleArea = document.createElement('div');
    titleArea.className = 'flex items-center gap-2.5';
    titleArea.innerHTML = `
      <span class="material-symbols-outlined text-primary text-[24px]">layers</span>
      <div>
        <div class="flex items-center gap-2">
          <h2 class="font-display text-lg md:text-xl font-bold text-on-surface">Batch Workbench</h2>
          <span id="batch-selection-pill" class="bg-primary-container text-on-primary-container text-[11px] font-mono px-2.5 py-0.5 rounded-full font-semibold">
            0 Selected
          </span>
        </div>
        <p class="text-xs text-on-surface-variant mt-0.5">
          Review & orchestrate bulk community matching and multi-app icon injection.
        </p>
      </div>
    `;

    const actionsArea = document.createElement('div');
    actionsArea.id = 'batch-actions-strip';
    actionsArea.className = 'flex items-center gap-2 flex-wrap';

    // Deselect All Button
    const clearBtn = document.createElement('button');
    clearBtn.id = 'btn-batch-clear';
    clearBtn.className =
      'px-3 py-1.5 rounded-lg border border-glass-border bg-surface-container-lowest text-xs text-on-surface-variant hover:text-primary transition-colors cursor-pointer';
    clearBtn.textContent = 'Deselect All';
    this.addEventListener(clearBtn, 'click', () => deselectAll());

    // Auto-Match Community Button
    const autoFetchBtn = document.createElement('button');
    autoFetchBtn.id = 'btn-batch-autofetch-view';
    autoFetchBtn.className =
      'px-3.5 py-1.5 rounded-lg bg-primary hover:bg-primary-hover text-on-primary text-xs font-semibold flex items-center gap-1.5 transition-all shadow-xs cursor-pointer';
    autoFetchBtn.innerHTML = `
      <span class="material-symbols-outlined text-[16px]">travel_explore</span>
      <span>Auto-Match Community</span>
    `;
    this.addEventListener(autoFetchBtn, 'click', () => this.handleAutoMatch());

    // Apply Studio Artwork Button
    const applyStudioBtn = document.createElement('button');
    applyStudioBtn.id = 'btn-batch-apply-studio';
    applyStudioBtn.className =
      'px-3.5 py-1.5 rounded-lg bg-surface-container-high hover:bg-surface-container-highest text-on-surface text-xs font-semibold flex items-center gap-1.5 border border-glass-border cursor-pointer transition-colors';
    applyStudioBtn.innerHTML = `
      <span class="material-symbols-outlined text-[16px]">palette</span>
      <span>Apply Studio Artwork</span>
    `;
    this.addEventListener(applyStudioBtn, 'click', () => this.handleApplyStudioArtwork());

    // Inject All Matched Button
    const injectAllBtn = document.createElement('button');
    injectAllBtn.id = 'btn-batch-inject-all';
    injectAllBtn.className =
      'px-4 py-1.5 rounded-lg bg-emerald-500 hover:bg-emerald-400 text-zinc-950 text-xs font-bold flex items-center gap-1.5 shadow-md cursor-pointer transition-colors';
    injectAllBtn.innerHTML = `
      <span class="material-symbols-outlined text-[16px]">bolt</span>
      <span>Inject All Matched</span>
    `;
    this.addEventListener(injectAllBtn, 'click', () => this.handleExecuteBatch());

    actionsArea.appendChild(clearBtn);
    actionsArea.appendChild(autoFetchBtn);
    actionsArea.appendChild(applyStudioBtn);
    actionsArea.appendChild(injectAllBtn);

    header.appendChild(titleArea);
    header.appendChild(actionsArea);
    card.appendChild(header);

    // 2. Real-Time Queue Telemetry Progress Banner
    const progressSection = document.createElement('div');
    progressSection.id = 'batch-view-progress';
    progressSection.className =
      'hidden py-3 px-4 rounded-xl bg-surface-container-lowest/90 border border-primary/20 flex flex-col gap-2 shadow-inner my-3 transition-all duration-300 shrink-0';
    progressSection.innerHTML = `
      <div class="flex items-center justify-between text-xs">
        <div class="flex items-center gap-2">
          <span class="w-2 h-2 rounded-full bg-emerald-400 animate-ping"></span>
          <span class="text-on-surface font-semibold" id="batch-view-progress-label">Processing batch...</span>
        </div>
        <div class="flex items-center gap-3">
          <span class="text-primary font-mono font-bold" id="batch-view-progress-percent">0%</span>
          <button id="btn-batch-cancel" class="px-2 py-0.5 rounded text-[11px] font-semibold bg-red-500/20 text-red-400 border border-red-500/30 hover:bg-red-500/30 transition-colors cursor-pointer">
            Cancel Batch
          </button>
        </div>
      </div>
      <div class="w-full h-2 rounded-full bg-surface-container overflow-hidden">
        <div id="batch-view-progress-bar" class="h-full bg-primary rounded-full transition-all duration-200 shadow-[0_0_12px_rgba(34,197,94,0.5)]" style="width: 0%"></div>
      </div>
    `;
    const cancelBtn = progressSection.querySelector('#btn-batch-cancel');
    if (cancelBtn) {
      this.addEventListener(cancelBtn, 'click', () => {
        BatchService.cancel();
      });
    }
    card.appendChild(progressSection);

    // 3. Main Content: Side-by-Side Comparison Table or Empty State
    const contentArea = document.createElement('div');
    contentArea.id = 'batch-view-content';
    contentArea.className = 'flex-1 overflow-hidden min-h-0 flex flex-col pt-2';
    card.appendChild(contentArea);

    viewContainer.appendChild(card);
    this.container = viewContainer;

    // Attach Dropzone Controller for dropping .app bundles directly on Workbench
    this.cleanupDropzone = this.dropzoneController.attach(
      viewContainer,
      (file, nativePath) => this.handleWorkbenchDrop(file, nativePath)
    );

    // Reactively render table or empty state
    const renderTableOrEmpty = () => {
      this.syncCandidateRows();
      this.renderTableContent(contentArea, actionsArea, titleArea);
    };

    this.subscribe($apps, renderTableOrEmpty);
    this.subscribe($selectedAppPaths, renderTableOrEmpty);

    // Reactively update progress UI
    this.subscribe($batchProgress, (progress) => {
      if (progress.isProcessing) {
        progressSection.classList.remove('hidden');
        progressSection.classList.add('flex');
        const pct = progress.total > 0 ? Math.round((progress.current / progress.total) * 100) : 0;
        const percentEl = progressSection.querySelector('#batch-view-progress-percent');
        const barEl = progressSection.querySelector('#batch-view-progress-bar') as HTMLElement;
        const labelEl = progressSection.querySelector('#batch-view-progress-label');

        if (percentEl) percentEl.textContent = `${pct}%`;
        if (barEl) barEl.style.width = `${pct}%`;
        if (labelEl) {
          labelEl.textContent = progress.currentAppName
            ? `Processing ${progress.current}/${progress.total}: ${progress.currentAppName}`
            : `Processing batch (${progress.current}/${progress.total})...`;
        }
      } else {
        progressSection.classList.add('hidden');
        progressSection.classList.remove('flex');
      }
    });

    return viewContainer;
  }

  private syncCandidateRows(): void {
    const allApps = $apps.get();
    const selectedPaths = $selectedAppPaths.get();
    const selectedApps = allApps.filter((a) => selectedPaths.has(a.path || a.app_path || ''));

    // Remove deleted apps
    for (const key of Array.from(this.candidateRows.keys())) {
      if (!selectedPaths.has(key)) {
        this.candidateRows.delete(key);
      }
    }

    // Add newly selected apps
    for (const app of selectedApps) {
      const path = app.path || app.app_path || '';
      if (!this.candidateRows.has(path)) {
        this.candidateRows.set(path, {
          app,
          matchStatus: 'idle',
          matchedHit: null,
          isSkipped: false,
        });
      } else {
        // Keep updated app reference
        const row = this.candidateRows.get(path)!;
        row.app = app;
      }
    }
  }

  private renderTableContent(
    contentArea: HTMLElement,
    actionsArea: HTMLElement,
    titleArea: HTMLElement
  ): void {
    const selectedCount = this.candidateRows.size;
    const pill = titleArea.querySelector('#batch-selection-pill');
    if (pill) {
      pill.textContent = `${selectedCount} Selected`;
    }

    contentArea.innerHTML = '';

    if (selectedCount === 0) {
      actionsArea.classList.add('opacity-40', 'pointer-events-none');
      const empty = document.createElement('div');
      empty.className =
        'h-full flex flex-col items-center justify-center text-center p-8 gap-4 border-2 border-dashed border-white/10 rounded-2xl bg-surface-container-lowest/40';
      empty.innerHTML = `
        <div class="w-16 h-16 rounded-2xl bg-surface-variant flex items-center justify-center text-primary">
          <span class="material-symbols-outlined text-[36px]">layers_clear</span>
        </div>
        <div>
          <h3 class="text-base font-semibold text-on-surface">No Applications Selected</h3>
          <p class="text-xs text-on-surface-variant max-w-sm mt-1">
            Select one or more applications from App Explorer or drop .app bundles here to orchestrate bulk icon replacements.
          </p>
        </div>
        <button id="btn-batch-goto-explorer" class="px-4 py-2 rounded-lg bg-primary text-on-primary text-xs font-semibold hover:bg-primary-hover transition-colors cursor-pointer flex items-center gap-1.5 shadow-sm">
          <span class="material-symbols-outlined text-[16px]">search</span>
          <span>Browse App Explorer (⌘1)</span>
        </button>
      `;
      const gotoBtn = empty.querySelector('#btn-batch-goto-explorer') as HTMLButtonElement;
      if (gotoBtn) {
        gotoBtn.addEventListener('click', () => setActiveView('explorer'));
      }
      contentArea.appendChild(empty);
      return;
    }

    actionsArea.classList.remove('opacity-40', 'pointer-events-none');

    // Multi-App Comparison Table Shell
    const tableWrapper = document.createElement('div');
    tableWrapper.id = 'batch-table-container';
    tableWrapper.className =
      'w-full flex-1 overflow-y-auto overflow-x-hidden min-h-0 flex flex-col gap-2 no-scrollbar pr-1';

    // Header Row
    const tableHeader = document.createElement('div');
    tableHeader.className =
      'grid grid-cols-12 gap-3 px-4 py-2 text-[11px] font-bold text-outline-variant uppercase tracking-wider border-b border-glass-border shrink-0';
    tableHeader.innerHTML = `
      <div class="col-span-5">Target Application</div>
      <div class="col-span-1 text-center">Transfer</div>
      <div class="col-span-4">Candidate Replacement Match</div>
      <div class="col-span-2 text-right">Actions</div>
    `;
    tableWrapper.appendChild(tableHeader);

    // List of rows
    const rowsList = document.createElement('div');
    rowsList.id = 'batch-table';
    rowsList.className = 'flex flex-col gap-2 pt-1 pb-4';

    for (const [path, row] of this.candidateRows.entries()) {
      const rowEl = this.createComparisonRow(row, path);
      rowsList.appendChild(rowEl);
    }

    tableWrapper.appendChild(rowsList);
    contentArea.appendChild(tableWrapper);
  }

  private createComparisonRow(row: BatchCandidateRow, appPath: string): HTMLElement {
    const rowEl = document.createElement('div');
    rowEl.className = `batch-row grid grid-cols-12 gap-3 items-center p-3 rounded-xl border border-glass-border transition-all duration-150 ${
      row.isSkipped
        ? 'bg-surface-container-lowest/30 opacity-40 grayscale border-dashed border-white/5'
        : 'bg-surface-container-lowest/80 hover:border-primary/40'
    }`;
    rowEl.setAttribute('data-row-path', appPath);

    // 1. Left: Target Application (col-span-5)
    const targetCol = document.createElement('div');
    targetCol.className = 'col-span-5 flex items-center gap-3 min-w-0';

    const targetIconBox = document.createElement('div');
    targetIconBox.className =
      'w-10 h-10 rounded-[22.5%] bg-white/5 border border-white/10 p-1 flex items-center justify-center overflow-hidden shrink-0 shadow-xs';
    const targetImg = document.createElement('img');
    targetImg.className = 'w-full h-full object-contain';
    targetImg.src = getAppIconUrl(appPath);
    targetImg.alt = row.app.name;
    targetImg.onerror = () => {
      targetImg.src = "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='40' height='40' viewBox='0 0 24 24'%3E%3Cpath fill='%23666' d='M4 4h16v16H4z'/%3E%3C/svg%3E";
    };
    targetIconBox.appendChild(targetImg);

    const targetMeta = document.createElement('div');
    targetMeta.className = 'flex-1 min-w-0 flex flex-col';
    targetMeta.innerHTML = `
      <div class="flex items-center gap-1.5">
        <span class="text-xs font-bold text-on-surface truncate">${row.app.name}</span>
        ${
          row.app.has_custom_icon
            ? `<span class="bg-emerald-500/15 text-emerald-400 border border-emerald-500/25 px-1.5 py-0.2 rounded text-[9px] font-semibold">Custom</span>`
            : `<span class="bg-zinc-800 text-zinc-400 border border-white/10 px-1.5 py-0.2 rounded text-[9px] font-semibold">Native</span>`
        }
      </div>
      <span class="text-[10px] font-mono text-outline-variant truncate">${row.app.bundle_id || appPath}</span>
    `;

    targetCol.appendChild(targetIconBox);
    targetCol.appendChild(targetMeta);

    // 2. Center: Transfer indicator (col-span-1)
    const centerCol = document.createElement('div');
    centerCol.className = 'col-span-1 flex items-center justify-center';
    centerCol.innerHTML = `<span class="material-symbols-outlined text-[18px] text-primary/70">arrow_forward</span>`;

    // 3. Right: Candidate Replacement Match (col-span-4)
    const matchCol = document.createElement('div');
    matchCol.className = 'col-span-4 flex items-center gap-3 min-w-0';

    const matchIconBox = document.createElement('div');
    matchIconBox.className =
      'w-10 h-10 rounded-[22.5%] bg-white/5 border border-white/10 p-1 flex items-center justify-center overflow-hidden shrink-0 shadow-xs';

    let matchImgSrc = '';
    let matchTitle = 'No Candidate Match';
    let matchSubtitle = 'Click Auto-Match to search community';

    if (row.customIconDataUrl) {
      matchImgSrc = row.customIconDataUrl;
      matchTitle = 'Studio Custom Canvas';
      matchSubtitle = 'Retina Squircle 1024×1024';
    } else if (row.matchedHit) {
      matchImgSrc = row.matchedHit.previewUrl;
      matchTitle = row.matchedHit.appName;
      matchSubtitle = `by ${row.matchedHit.author} • ${row.matchedHit.downloads} downloads`;
    }

    if (matchImgSrc) {
      const matchImg = document.createElement('img');
      matchImg.className = 'w-full h-full object-contain';
      matchImg.src = matchImgSrc;
      matchImg.alt = matchTitle;
      matchImg.onerror = () => {
        matchImg.src = "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='40' height='40' viewBox='0 0 24 24'%3E%3Cpath fill='%23666' d='M4 4h16v16H4z'/%3E%3C/svg%3E";
      };
      matchIconBox.appendChild(matchImg);
    } else {
      matchIconBox.innerHTML = `<span class="material-symbols-outlined text-[20px] text-zinc-500">image_not_supported</span>`;
    }

    const matchMeta = document.createElement('div');
    matchMeta.className = 'flex-1 min-w-0 flex flex-col';
    matchMeta.innerHTML = `
      <div class="flex items-center gap-1.5 min-w-0">
        <span class="text-xs font-semibold text-on-surface truncate">${matchTitle}</span>
        ${this.createStatusPill(row.matchStatus)}
      </div>
      <span class="text-[10px] text-outline-variant truncate">${matchSubtitle}</span>
    `;

    matchCol.appendChild(matchIconBox);
    matchCol.appendChild(matchMeta);

    // 4. Far Right: Row Actions Strip (col-span-2)
    const actionsCol = document.createElement('div');
    actionsCol.className = 'col-span-2 flex items-center justify-end gap-1.5';

    // Swap Match Button
    const swapBtn = document.createElement('button');
    swapBtn.type = 'button';
    swapBtn.title = 'Swap Candidate Match';
    swapBtn.className =
      'w-7 h-7 rounded-lg bg-surface-container hover:bg-surface-container-high text-on-surface-variant hover:text-primary flex items-center justify-center transition-colors cursor-pointer border border-glass-border';
    swapBtn.innerHTML = `<span class="material-symbols-outlined text-[15px]">swap_horiz</span>`;
    this.addEventListener(swapBtn, 'click', (e) => {
      e.stopPropagation();
      this.openSwapPopover(appPath, row);
    });

    // Skip / Include Toggle Button
    const skipBtn = document.createElement('button');
    skipBtn.type = 'button';
    skipBtn.title = row.isSkipped ? 'Include in Batch' : 'Skip from Batch';
    skipBtn.className = `w-7 h-7 rounded-lg flex items-center justify-center transition-colors cursor-pointer border border-glass-border ${
      row.isSkipped
        ? 'bg-zinc-800 text-zinc-500 hover:text-white'
        : 'bg-surface-container hover:bg-surface-container-high text-on-surface-variant hover:text-white'
    }`;
    skipBtn.innerHTML = `<span class="material-symbols-outlined text-[15px]">${
      row.isSkipped ? 'visibility_off' : 'visibility'
    }</span>`;
    this.addEventListener(skipBtn, 'click', (e) => {
      e.stopPropagation();
      row.isSkipped = !row.isSkipped;
      this.syncCandidateRows();
      const contentArea = this.container?.querySelector('#batch-view-content') as HTMLElement;
      const actionsArea = this.container?.querySelector('#batch-actions-strip') as HTMLElement;
      const titleArea = this.container?.querySelector('#view-batch-workbench .font-display')?.parentElement as HTMLElement;
      if (contentArea && actionsArea && titleArea) {
        this.renderTableContent(contentArea, actionsArea, titleArea);
      }
    });

    // Remove from selection
    const removeBtn = document.createElement('button');
    removeBtn.type = 'button';
    removeBtn.title = 'Remove from Workbench';
    removeBtn.className =
      'w-7 h-7 rounded-lg bg-surface-container hover:bg-red-500/20 text-on-surface-variant hover:text-red-400 flex items-center justify-center transition-colors cursor-pointer border border-glass-border';
    removeBtn.innerHTML = `<span class="material-symbols-outlined text-[15px]">close</span>`;
    this.addEventListener(removeBtn, 'click', (e) => {
      e.stopPropagation();
      toggleAppSelection(appPath);
    });

    actionsCol.appendChild(swapBtn);
    actionsCol.appendChild(skipBtn);
    actionsCol.appendChild(removeBtn);

    rowEl.appendChild(targetCol);
    rowEl.appendChild(centerCol);
    rowEl.appendChild(matchCol);
    rowEl.appendChild(actionsCol);

    return rowEl;
  }

  private createStatusPill(status: BatchCandidateRow['matchStatus']): string {
    switch (status) {
      case 'matched':
        return `<span class="bg-emerald-500/15 text-emerald-400 border border-emerald-500/25 px-1.5 py-0.2 rounded text-[9px] font-medium shrink-0">Matched</span>`;
      case 'searching':
        return `<span class="bg-sky-500/15 text-sky-400 border border-sky-500/25 px-1.5 py-0.2 rounded text-[9px] font-medium animate-pulse shrink-0">Searching...</span>`;
      case 'not_found':
        return `<span class="bg-amber-500/15 text-amber-400 border border-amber-500/25 px-1.5 py-0.2 rounded text-[9px] font-medium shrink-0">Not Found</span>`;
      case 'injected':
        return `<span class="bg-emerald-400/20 text-emerald-300 ring-1 ring-emerald-500/40 px-1.5 py-0.2 rounded text-[9px] font-bold shrink-0">Injected</span>`;
      case 'error':
        return `<span class="bg-red-500/15 text-red-400 border border-red-500/25 px-1.5 py-0.2 rounded text-[9px] font-medium shrink-0">Error</span>`;
      case 'skipped':
        return `<span class="bg-zinc-800 text-zinc-500 border border-white/5 px-1.5 py-0.2 rounded text-[9px] font-medium shrink-0">Skipped</span>`;
      case 'idle':
      default:
        return `<span class="bg-zinc-800/80 text-zinc-400 border border-white/10 px-1.5 py-0.2 rounded text-[9px] font-medium shrink-0">Ready</span>`;
    }
  }

  private async handleAutoMatch(): Promise<void> {
    if (BatchService.isRunning()) return;

    const activeRows = Array.from(this.candidateRows.values()).filter((r) => !r.isSkipped);
    if (activeRows.length === 0) {
      showToast({ title: 'No Apps to Match', message: 'All selected apps are skipped.', type: 'warning' });
      return;
    }

    const apps = activeRows.map((r) => r.app);
    showToast({
      title: 'Auto-Matching Candidates',
      message: `Fetching community icons from macosicons.com for ${apps.length} apps...`,
      type: 'info',
    });

    const updatedRows = await BatchService.autoMatchApps(apps, (_idx, _total, updatedRow) => {
      const path = updatedRow.app.path || updatedRow.app.app_path || '';
      if (this.candidateRows.has(path)) {
        this.candidateRows.set(path, updatedRow);
        // Refresh specific row DOM if present
        const rowDom = this.container?.querySelector(`[data-row-path="${path}"]`);
        if (rowDom && rowDom.parentElement) {
          const newRowEl = this.createComparisonRow(updatedRow, path);
          rowDom.replaceWith(newRowEl);
        }
      }
    });

    for (const r of updatedRows) {
      const path = r.app.path || r.app.app_path || '';
      this.candidateRows.set(path, r);
    }

    const matchedCount = updatedRows.filter((r) => r.matchStatus === 'matched').length;
    showToast({
      title: 'Auto-Match Finished',
      message: `Successfully matched ${matchedCount} of ${apps.length} apps!`,
      type: matchedCount > 0 ? 'success' : 'warning',
    });
  }

  private handleApplyStudioArtwork(): void {
    const canvas = this.canvasGetter ? this.canvasGetter() : null;
    if (!canvas) {
      showToast({
        title: 'Studio Canvas Missing',
        message: 'Open Squircle Canvas Studio to generate artwork first.',
        type: 'warning',
      });
      return;
    }

    const dataUrl = canvas.toDataURL('image/png');
    let count = 0;
    for (const [, row] of this.candidateRows) {
      if (!row.isSkipped) {
        row.customIconDataUrl = dataUrl;
        row.matchStatus = 'matched';
        count++;
      }
    }

    const contentArea = this.container?.querySelector('#batch-view-content') as HTMLElement;
    const actionsArea = this.container?.querySelector('#batch-actions-strip') as HTMLElement;
    const titleArea = this.container?.querySelector('#view-batch-workbench .font-display')?.parentElement as HTMLElement;
    if (contentArea && actionsArea && titleArea) {
      this.renderTableContent(contentArea, actionsArea, titleArea);
    }

    showToast({
      title: 'Studio Artwork Applied',
      message: `Assigned current 1024×1024 canvas artwork to ${count} candidate rows.`,
      type: 'success',
    });
  }

  private async handleExecuteBatch(): Promise<void> {
    if (BatchService.isRunning()) return;

    const rows = Array.from(this.candidateRows.values());
    const eligible = rows.filter((r) => !r.isSkipped && (r.matchedHit || r.customIconDataUrl));

    if (eligible.length === 0) {
      showToast({
        title: 'No Candidate Matches',
        message: 'Please run Auto-Match or Apply Studio Artwork before injecting.',
        type: 'warning',
      });
      return;
    }

    await BatchService.executeBatch(rows);

    // Refresh rows state after batch run
    this.syncCandidateRows();
    const contentArea = this.container?.querySelector('#batch-view-content') as HTMLElement;
    const actionsArea = this.container?.querySelector('#batch-actions-strip') as HTMLElement;
    const titleArea = this.container?.querySelector('#view-batch-workbench .font-display')?.parentElement as HTMLElement;
    if (contentArea && actionsArea && titleArea) {
      this.renderTableContent(contentArea, actionsArea, titleArea);
    }
  }

  private handleWorkbenchDrop(file: File, nativePath: string): void {
    if (file.name.endsWith('.app') || nativePath.endsWith('.app')) {
      const appPath = nativePath || file.name;
      const allApps = $apps.get();
      const matched = allApps.find((a) => a.path === appPath || a.app_path === appPath);
      if (matched) {
        const currentSelected = new Set($selectedAppPaths.get());
        currentSelected.add(matched.path || matched.app_path || '');
        $selectedAppPaths.set(currentSelected);
      }
    }
  }

  private async openSwapPopover(appPath: string, row: BatchCandidateRow): Promise<void> {
    this.activeSwapAppPath = appPath;
    if (this.swapModalEl) {
      this.swapModalEl.remove();
    }

    const modal = document.createElement('div');
    this.swapModalEl = modal;
    modal.className =
      'fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-fade-in';
    modal.innerHTML = `
      <div class="bg-surface-container-lowest border border-glass-border rounded-2xl max-w-lg w-full p-5 shadow-2xl flex flex-col gap-4">
        <div class="flex items-center justify-between border-b border-glass-border pb-3">
          <div class="flex items-center gap-2">
            <span class="material-symbols-outlined text-primary text-[20px]">swap_horiz</span>
            <h3 class="text-sm font-bold text-on-surface">Choose Replacement for ${this.escape(row.app.name)}</h3>
          </div>
          <button class="close-swap-modal text-on-surface-variant hover:text-on-surface p-1 cursor-pointer">
            <span class="material-symbols-outlined text-[18px]">close</span>
          </button>
        </div>
        <div class="swap-hits-list flex flex-col gap-2 max-h-72 overflow-y-auto pr-1 no-scrollbar">
          <div class="text-center py-6 text-xs text-on-surface-variant animate-pulse">Loading alternative community icons...</div>
        </div>
      </div>
    `;

    modal.querySelector('.close-swap-modal')?.addEventListener('click', () => modal.remove());
    modal.addEventListener('click', (e) => {
      if (e.target === modal) modal.remove();
    });

    document.body.appendChild(modal);

    try {
      const hits = await searchMacosiconsApi(row.app.name);
      const hitsContainer = modal.querySelector('.swap-hits-list');
      if (!hitsContainer) return;

      hitsContainer.innerHTML = '';
      if (hits.length === 0) {
        hitsContainer.innerHTML = `<div class="text-center py-6 text-xs text-on-surface-variant">No alternative icons found.</div>`;
        return;
      }

      for (const hit of hits) {
        const item = document.createElement('div');
        item.className =
          'flex items-center justify-between p-2.5 rounded-xl border border-glass-border bg-surface-container/50 hover:bg-surface-container hover:border-primary/50 transition-colors cursor-pointer';
        item.innerHTML = `
          <div class="flex items-center gap-3 min-w-0">
            <img class="w-10 h-10 rounded-lg object-contain bg-white/5 shrink-0" src="${hit.previewUrl}" alt="${this.escape(hit.appName)}" />
            <div class="flex flex-col min-w-0">
              <span class="text-xs font-semibold text-on-surface truncate">${this.escape(hit.appName)}</span>
              <span class="text-[10px] text-on-surface-variant">by ${this.escape(hit.author)} • ${hit.downloads} downloads</span>
            </div>
          </div>
          <button class="px-2.5 py-1 rounded-lg bg-primary hover:bg-primary-hover text-on-primary text-xs font-semibold shrink-0 cursor-pointer">
            Select
          </button>
        `;

        item.addEventListener('click', () => {
          row.matchedHit = hit;
          row.customIconDataUrl = undefined;
          row.matchStatus = 'matched';
          modal.remove();

          const contentArea = this.container?.querySelector('#batch-view-content') as HTMLElement;
          const actionsArea = this.container?.querySelector('#batch-actions-strip') as HTMLElement;
          const titleArea = this.container?.querySelector('#view-batch-workbench .font-display')?.parentElement as HTMLElement;
          if (contentArea && actionsArea && titleArea) {
            this.renderTableContent(contentArea, actionsArea, titleArea);
          }
        });

        hitsContainer.appendChild(item);
      }
    } catch {
      const hitsContainer = modal.querySelector('.swap-hits-list');
      if (hitsContainer) {
        hitsContainer.innerHTML = `<div class="text-center py-6 text-xs text-red-400">Failed to load icons.</div>`;
      }
    }
  }

  private escape(str: string): string {
    return str
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  public override destroy(): void {
    if (this.cleanupDropzone) {
      this.cleanupDropzone();
      this.cleanupDropzone = undefined;
    }
    if (this.swapModalEl) {
      this.swapModalEl.remove();
      this.swapModalEl = null;
    }
    this.candidateRows.clear();
    super.destroy();
  }
}
