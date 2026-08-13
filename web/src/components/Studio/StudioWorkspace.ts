import { SquircleCanvas } from './SquircleCanvas';
import { CanvasToolbar } from './CanvasToolbar';
import { LucidePickerModal } from './LucidePickerModal';
import { DockSimulator } from '../Dock/DockSimulator';
import { ExportService } from '@/services/exportService';

/**
 * StudioWorkspace Component
 * Integrates Squircle Canvas, Styling Toolbar, Export Controls, and 3D Live Dock Simulator.
 */
export class StudioWorkspace {
  private container: HTMLElement | null = null;
  private canvasInstance: SquircleCanvas | null = null;
  private toolbarInstance: CanvasToolbar | null = null;
  private dockInstance: DockSimulator | null = null;
  private lucideModal: LucidePickerModal | null = null;

  public render(): HTMLElement {
    const section = document.createElement('section');
    section.id = 'studio-workspace-panel';
    section.className = 'w-full max-w-5xl mx-auto px-4 py-6 flex flex-col gap-6 animate-enter-fade-up';

    // Canvas + Toolbar Row
    const topGrid = document.createElement('div');
    topGrid.className = 'grid grid-cols-1 md:grid-cols-2 gap-6 items-start';

    // Left Col: Canvas + Action buttons
    const canvasCol = document.createElement('div');
    canvasCol.className = 'flex flex-col gap-4 items-center';

    this.canvasInstance = new SquircleCanvas();
    const canvasEl = this.canvasInstance.render();
    canvasCol.appendChild(canvasEl);

    // Export Controls
    const exportBar = document.createElement('div');
    exportBar.className = 'flex items-center gap-3 w-full max-w-[460px] justify-center';

    const downloadPngBtn = document.createElement('button');
    downloadPngBtn.className =
      'btn-primary flex items-center gap-2 px-5 py-2.5 rounded-2xl text-xs font-bold text-white bg-gradient-to-r from-purple-600 to-cyan-600 hover:from-purple-500 hover:to-cyan-500 shadow-md transition-spring cursor-pointer';
    downloadPngBtn.innerHTML = `<span>💾</span><span>Export 1024×1024 PNG</span>`;
    downloadPngBtn.addEventListener('click', () => {
      const canvas = this.canvasInstance?.getCanvas();
      if (canvas) {
        ExportService.downloadCanvasPng(canvas);
      }
    });

    exportBar.appendChild(downloadPngBtn);
    canvasCol.appendChild(exportBar);

    // Right Col: Toolbar
    const toolbarCol = document.createElement('div');
    toolbarCol.className = 'flex flex-col gap-4 w-full';

    this.toolbarInstance = new CanvasToolbar();
    const toolbarEl = this.toolbarInstance.render();
    toolbarCol.appendChild(toolbarEl);

    topGrid.appendChild(canvasCol);
    topGrid.appendChild(toolbarCol);

    // Bottom Row: Live 3D Dock Simulator
    const dockRow = document.createElement('div');
    dockRow.className = 'w-full pt-4 border-t border-[var(--border-hairline)]';

    this.dockInstance = new DockSimulator();
    const dockEl = this.dockInstance.render();
    dockRow.appendChild(dockEl);

    section.appendChild(topGrid);
    section.appendChild(dockRow);

    // Modal Portal
    this.lucideModal = new LucidePickerModal();
    this.lucideModal.mount(document.body);

    this.container = section;
    return section;
  }

  public mount(target: HTMLElement): void {
    if (!this.container) {
      this.render();
    }
    if (this.container && !target.contains(this.container)) {
      target.appendChild(this.container);
    }
  }

  public destroy(): void {
    this.canvasInstance?.destroy();
    this.toolbarInstance?.destroy();
    this.dockInstance?.destroy();
    this.lucideModal?.destroy();
    if (this.container && this.container.parentNode) {
      this.container.parentNode.removeChild(this.container);
      this.container = null;
    }
  }
}
