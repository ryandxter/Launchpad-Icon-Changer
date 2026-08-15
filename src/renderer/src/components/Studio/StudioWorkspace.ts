import { SquircleCanvas } from './SquircleCanvas';
import { CanvasToolbar } from './CanvasToolbar';
import { LucidePickerModal } from './LucidePickerModal';

/**
 * StudioWorkspace Component / Center Column: Retina Studio Canvas
 * Integrates 1024×1024 Retina squircle viewport, interactive controls, and Lucide vector picker modal.
 * Smoothly scrollable with constrained viewport height and custom matcha scrollbars.
 */
export class StudioWorkspace {
  private container: HTMLElement | null = null;
  private canvasInstance: SquircleCanvas | null = null;
  private toolbarInstance: CanvasToolbar | null = null;
  private lucideModal: LucidePickerModal | null = null;

  public render(): HTMLElement {
    const section = document.createElement('section');
    section.id = 'studio-canvas-column';
    section.className = 'flex-1 flex flex-col min-w-0 min-h-0 h-full overflow-hidden select-none';

    const card = document.createElement('div');
    card.className =
      'bg-glass-bg backdrop-blur-[40px] border border-glass-border rounded-xl shadow-[0_8px_30px_rgba(0,0,0,0.04)] h-full flex flex-col p-4 md:p-6 overflow-y-auto overflow-x-hidden';

    // Section Header
    const header = document.createElement('div');
    header.className = 'flex items-center justify-between mb-4 border-b border-glass-border pb-3 shrink-0';
    header.innerHTML = `
      <div class="flex items-center gap-2">
        <h2 class="font-display text-xl md:text-2xl font-bold text-on-surface">Retina Studio</h2>
      </div>
      <div class="flex items-center gap-2">
        <span class="px-2.5 py-0.5 rounded-full text-[10px] font-mono bg-surface-container-lowest border border-glass-border text-on-surface-variant">1024×1024 Retina</span>
        <span class="px-2.5 py-0.5 rounded-full text-[10px] font-semibold bg-primary-container text-on-primary-container">Superellipse n=4.5</span>
      </div>
    `;

    // Center Hero Squircle Preview Canvas
    const previewWrapper = document.createElement('div');
    previewWrapper.className = 'flex flex-col items-center justify-center my-2 py-1 shrink-0';

    this.canvasInstance = new SquircleCanvas();
    const canvasEl = this.canvasInstance.render();
    previewWrapper.appendChild(canvasEl);

    // Controls Panel
    this.toolbarInstance = new CanvasToolbar(() => this.canvasInstance?.getCanvas() || null);
    const toolbarEl = this.toolbarInstance.render();

    card.appendChild(header);
    card.appendChild(previewWrapper);
    card.appendChild(toolbarEl);

    section.appendChild(card);

    // Mount Lucide modal to document body
    this.lucideModal = new LucidePickerModal();
    this.lucideModal.mount(document.body);

    this.container = section;
    return section;
  }

  public getCanvas(): HTMLCanvasElement | null {
    return this.canvasInstance?.getCanvas() || null;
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
    this.lucideModal?.destroy();
    if (this.container && this.container.parentNode) {
      this.container.parentNode.removeChild(this.container);
      this.container = null;
    }
  }
}
