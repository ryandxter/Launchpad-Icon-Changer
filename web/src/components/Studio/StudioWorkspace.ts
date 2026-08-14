import { SquircleCanvas } from './SquircleCanvas';
import { CanvasToolbar } from './CanvasToolbar';
import { LucidePickerModal } from './LucidePickerModal';
import { DockSimulator } from '../Dock/DockSimulator';
import { ExportService } from '@/services/exportService';
import { lucideSvg, Icons } from '@/utils/icons';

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
    section.className = 'w-full max-w-5xl mx-auto px-4 py-4 flex flex-col gap-6 animate-enter-fade-up';

    // Canvas + Toolbar Row (Balanced 2-Column Studio)
    const topGrid = document.createElement('div');
    topGrid.className = 'grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch';

    // Left Col: Canvas Card + Export button (5 cols)
    const canvasCol = document.createElement('div');
    canvasCol.className =
      'lg:col-span-5 p-6 rounded-3xl bg-[var(--bg-card)] backdrop-blur-2xl border border-[var(--border-glass)] shadow-[var(--shadow-glass)] flex flex-col items-center justify-between gap-5';

    const canvasHeader = document.createElement('div');
    canvasHeader.className = 'w-full flex items-center justify-between border-b border-[var(--border-hairline)] pb-3';
    canvasHeader.innerHTML = `
      <div class="flex items-center gap-2">
        <span class="w-2.5 h-2.5 rounded-full bg-purple-500"></span>
        <span class="text-xs font-bold text-[var(--text-primary)]">Retina Canvas Viewport</span>
      </div>
      <span class="text-[10px] font-mono text-[var(--text-muted)] bg-[var(--bg-surface)] px-2.5 py-0.5 rounded-full border border-[var(--border-hairline)]">1024×1024</span>
    `;
    canvasCol.appendChild(canvasHeader);

    this.canvasInstance = new SquircleCanvas();
    const canvasEl = this.canvasInstance.render();
    canvasCol.appendChild(canvasEl);

    // Export Controls
    const downloadPngBtn = document.createElement('button');
    downloadPngBtn.className =
      'btn-primary w-full flex items-center justify-center gap-2 py-3 px-5 rounded-2xl text-xs font-bold text-white bg-gradient-to-r from-purple-600 to-cyan-600 hover:from-purple-500 hover:to-cyan-500 shadow-md transition-spring cursor-pointer';
    downloadPngBtn.innerHTML = `
      ${lucideSvg(Icons.Download, { size: 15 })}
      <span>Export 1024×1024 Master PNG</span>
    `;
    downloadPngBtn.addEventListener('click', () => {
      const canvas = this.canvasInstance?.getCanvas();
      if (canvas) {
        ExportService.downloadCanvasPng(canvas);
      }
    });

    canvasCol.appendChild(downloadPngBtn);

    // Right Col: Toolbar Controls (7 cols)
    const toolbarCol = document.createElement('div');
    toolbarCol.className = 'lg:col-span-7 flex flex-col w-full';

    this.toolbarInstance = new CanvasToolbar();
    const toolbarEl = this.toolbarInstance.render();
    toolbarCol.appendChild(toolbarEl);

    topGrid.appendChild(canvasCol);
    topGrid.appendChild(toolbarCol);

    // Bottom Row: Live 3D Dock Simulator
    const dockRow = document.createElement('div');
    dockRow.className = 'w-full pt-2';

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
