import { $canvasState } from '@/stores/canvasStore';
import { drawSuperellipse } from '@/utils/squircleMath';
import { showToast } from '@/stores/toastStore';
import type { CanvasState } from '@/types/canvas';

interface MockDockApp {
  id: string;
  name: string;
  materialIcon?: string;
  iconColorClass?: string;
  isRunning?: boolean;
  isCustomStudioSlot?: boolean;
}

/**
 * DockSimulator Component
 * Live macOS Dock Preview in the Right Column with interactive hover physics,
 * running indicators, and real-time active canvas artwork mirroring.
 */
export class DockSimulator {
  private container: HTMLElement | null = null;
  private mirrorCanvas: HTMLCanvasElement | null = null;
  private mirrorCtx: CanvasRenderingContext2D | null = null;
  private unsub: (() => void) | null = null;

  private apps: MockDockApp[] = [
    { id: 'finder', name: 'Finder', materialIcon: 'folder', iconColorClass: 'text-secondary', isRunning: true },
    { id: 'safari', name: 'Safari', materialIcon: 'explore', iconColorClass: 'text-secondary', isRunning: true },
    { id: 'messages', name: 'Messages', materialIcon: 'chat_bubble', iconColorClass: 'text-liquid-pink', isRunning: false },
    { id: 'studio-mirror', name: 'Active Studio Icon', isCustomStudioSlot: true, isRunning: true },
    { id: 'music', name: 'Music', materialIcon: 'music_note', iconColorClass: 'text-primary', isRunning: true },
    { id: 'terminal', name: 'Terminal', materialIcon: 'terminal', iconColorClass: 'text-tertiary', isRunning: false },
  ];

  public render(): HTMLElement {
    const card = document.createElement('div');
    card.id = 'dock-simulator-panel';
    card.className =
      'bg-glass-bg backdrop-blur-[40px] border border-glass-border rounded-xl shadow-[0_8px_30px_rgba(0,0,0,0.04)] p-5 flex-1 flex flex-col min-h-0 justify-between select-none';

    // Header
    const header = document.createElement('div');
    header.className = 'flex items-center justify-between';
    header.innerHTML = `
      <h3 class="font-body-md font-medium text-on-surface-variant">Live macOS Dock Preview</h3>
      <span class="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-surface-container text-on-surface-variant border border-glass-border">Interactive</span>
    `;

    // Dock Shelf Wrapper
    const dockContainer = document.createElement('div');
    dockContainer.className = 'mt-6 flex justify-center pb-2';

    const shelf = document.createElement('div');
    shelf.id = 'macos-dock-shelf';
    shelf.className =
      'bg-surface-container-lowest/70 backdrop-blur-xl border border-glass-border rounded-2xl p-2 flex gap-2 items-end shadow-lg relative z-10';

    for (const app of this.apps) {
      if (app.isCustomStudioSlot) {
        // Active Generated Icon Preview (Slot mirroring canvas)
        const activeWrapper = document.createElement('div');
        activeWrapper.className =
          'w-12 h-12 rounded-[22%] bg-gradient-to-br from-[#4a7c59] to-[#39656d] border border-black/5 flex items-center justify-center -translate-y-1 shadow-md relative cursor-pointer hover:scale-105 transition-transform group overflow-hidden';
        activeWrapper.title = 'Active Studio Icon';

        const canvas = document.createElement('canvas');
        canvas.width = 96;
        canvas.height = 96;
        canvas.className = 'w-full h-full object-contain';
        activeWrapper.appendChild(canvas);
        this.mirrorCanvas = canvas;
        this.mirrorCtx = canvas.getContext('2d');

        // Running dot
        const dot = document.createElement('div');
        dot.className = 'absolute -bottom-2 left-1/2 -translate-x-1/2 w-1 h-1 bg-on-surface/50 rounded-full';
        activeWrapper.appendChild(dot);

        activeWrapper.addEventListener('click', () => {
          showToast({
            title: 'Active Studio Icon',
            message: 'Mirrored in real-time from Retina Canvas.',
            type: 'info',
          });
        });

        shelf.appendChild(activeWrapper);
      } else {
        // Regular Dock App Item
        const item = document.createElement('div');
        item.className =
          'w-10 h-10 rounded-xl bg-surface-container-lowest border border-glass-border flex items-center justify-center hover:-translate-y-2 hover:scale-110 transition-all duration-300 cursor-pointer group relative shadow-sm';
        item.title = app.name;

        item.innerHTML = `
          <span class="material-symbols-outlined ${app.iconColorClass || 'text-secondary'} text-[22px]">${app.materialIcon || 'folder'}</span>
          <div class="absolute -bottom-2 left-1/2 -translate-x-1/2 w-1 h-1 bg-on-surface/30 rounded-full opacity-0 group-hover:opacity-100 transition-opacity"></div>
        `;

        item.addEventListener('click', () => {
          showToast({
            title: app.name,
            message: 'macOS simulated dock application.',
            type: 'info',
          });
        });

        shelf.appendChild(item);
      }
    }

    dockContainer.appendChild(shelf);

    card.appendChild(header);
    card.appendChild(dockContainer);

    this.container = card;

    // Reactively draw live squircle to mirror canvas
    this.unsub = $canvasState.subscribe((state) => {
      this.drawMirror(state);
    });

    return card;
  }

  private drawMirror(state: CanvasState): void {
    if (!this.mirrorCtx || !this.mirrorCanvas) return;
    const ctx = this.mirrorCtx;
    const w = this.mirrorCanvas.width;
    const h = this.mirrorCanvas.height;
    const cx = w / 2;
    const cy = h / 2;
    const r = w / 2 - 2;

    ctx.clearRect(0, 0, w, h);

    // Continuous Superellipse Path
    ctx.save();
    drawSuperellipse(ctx, cx, cy, r, state.squircleCurvature || 4.5);
    ctx.clip();

    // Background Fill
    if (state.bgType === 'solid') {
      ctx.fillStyle = state.solidColor;
      ctx.fillRect(0, 0, w, h);
    } else {
      const rad = (((state.gradientAngle ?? 135) - 90) * Math.PI) / 180;
      const x1 = cx - Math.cos(rad) * r;
      const y1 = cy - Math.sin(rad) * r;
      const x2 = cx + Math.cos(rad) * r;
      const y2 = cy + Math.sin(rad) * r;

      const grad = ctx.createLinearGradient(x1, y1, x2, y2);
      const stops = state.gradientStops && state.gradientStops.length > 0
        ? state.gradientStops
        : [
            { offset: 0, color: '#4a7c59' },
            { offset: 1, color: '#39656d' },
          ];
      for (const stop of stops) {
        grad.addColorStop(stop.offset, stop.color);
      }
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, w, h);
    }

    // Specular Sheen
    const sheen = state.sheenIntensity ?? 0.3;
    if (sheen > 0) {
      const sheenGrad = ctx.createLinearGradient(0, 0, 0, h / 2);
      sheenGrad.addColorStop(0, `rgba(255, 255, 255, ${sheen * 0.45})`);
      sheenGrad.addColorStop(1, 'rgba(255, 255, 255, 0)');
      ctx.fillStyle = sheenGrad;
      ctx.fillRect(0, 0, w, h / 2);
    }

    // Render Vector Icon Glyph if present
    if (state.iconSvgPath) {
      ctx.save();
      const iconSize = w * (state.iconSizeRatio || 0.48);
      const offset = (w - iconSize) / 2;

      ctx.translate(offset, offset);
      ctx.scale(iconSize / 24, iconSize / 24);

      ctx.strokeStyle = state.iconColor || '#FFFFFF';
      ctx.lineWidth = 2;
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';

      try {
        const path = new Path2D(state.iconSvgPath);
        ctx.stroke(path);
      } catch {
        // Fallback
      }
      ctx.restore();
    }

    ctx.restore();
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
    if (this.unsub) {
      this.unsub();
      this.unsub = null;
    }
    if (this.container && this.container.parentNode) {
      this.container.parentNode.removeChild(this.container);
      this.container = null;
    }
  }
}
