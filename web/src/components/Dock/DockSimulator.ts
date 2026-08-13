import { $canvasState } from '@/stores/canvasStore';
import { computeDockItemScale, drawSuperellipse } from '@/utils/squircleMath';
import { showToast } from '@/stores/toastStore';
import type { CanvasState } from '@/types/canvas';

interface MockDockApp {
  id: string;
  name: string;
  emojiIcon?: string;
  isRunning?: boolean;
  isCustomStudioSlot?: boolean;
}

/**
 * DockSimulator Component
 * 3D macOS Sequoia glass shelf with parabolic Gaussian hover magnification,
 * running app indicator dots, and real-time active canvas artwork mirroring.
 */
export class DockSimulator {
  private container: HTMLElement | null = null;
  private mirrorCanvas: HTMLCanvasElement | null = null;
  private mirrorCtx: CanvasRenderingContext2D | null = null;
  private unsub: (() => void) | null = null;
  private itemElements: HTMLElement[] = [];

  private apps: MockDockApp[] = [
    { id: 'finder', name: 'Finder', emojiIcon: '📁', isRunning: true },
    { id: 'launchpad', name: 'Launchpad', emojiIcon: '🚀' },
    { id: 'safari', name: 'Safari', emojiIcon: '🧭', isRunning: true },
    { id: 'messages', name: 'Messages', emojiIcon: '💬' },
    { id: 'mail', name: 'Mail', emojiIcon: '✉️', isRunning: false },
    { id: 'studio-mirror', name: 'Active Studio Icon', isCustomStudioSlot: true, isRunning: true },
    { id: 'settings', name: 'System Settings', emojiIcon: '⚙️' },
    { id: 'trash', name: 'Trash', emojiIcon: '🗑️' },
  ];

  public render(): HTMLElement {
    const wrapper = document.createElement('div');
    wrapper.id = 'dock-simulator-wrapper';
    wrapper.className = 'flex flex-col items-center gap-3 w-full py-4 select-none';

    const header = document.createElement('div');
    header.className = 'flex items-center justify-between w-full max-w-lg px-2';
    header.innerHTML = `
      <div class="flex items-center gap-2">
        <span class="text-xs font-semibold text-[var(--text-secondary)]">🖥️ Live 3D macOS Dock Preview</span>
        <span class="px-2 py-0.5 rounded-full text-[10px] font-bold bg-purple-500/15 text-purple-400 border border-purple-500/20">Sequoia Glass</span>
      </div>
      <span class="text-[11px] text-[var(--text-muted)]">Hover to magnify</span>
    `;

    // 3D Perspective container
    const perspectiveBox = document.createElement('div');
    perspectiveBox.className = 'relative flex items-center justify-center w-full max-w-lg perspective-[1000px]';

    // Glass Dock Shelf
    const shelf = document.createElement('div');
    shelf.id = 'macos-dock-shelf';
    shelf.className =
      'relative flex items-end gap-2.5 px-4 py-2.5 rounded-3xl backdrop-blur-2xl bg-[var(--bg-card)] border border-[var(--border-glass)] shadow-[var(--shadow-dock)] transition-transform duration-300';
    shelf.style.transform = 'rotateX(8deg)';

    this.itemElements = [];

    for (const app of this.apps) {
      const itemWrapper = document.createElement('div');
      itemWrapper.className =
        'dock-item group relative flex flex-col items-center cursor-pointer transition-transform duration-150 origin-bottom will-change-transform';
      itemWrapper.setAttribute('data-dock-app', app.id);
      itemWrapper.title = app.name;

      // Tooltip pill
      const tooltip = document.createElement('div');
      tooltip.className =
        'absolute -top-9 px-2.5 py-1 rounded-xl text-[11px] font-semibold text-white bg-black/80 backdrop-blur-md shadow-md opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none whitespace-nowrap z-30 border border-white/10';
      tooltip.textContent = app.name;
      itemWrapper.appendChild(tooltip);

      // Icon Box
      const iconBox = document.createElement('div');
      iconBox.className =
        'w-11 h-11 rounded-2xl flex items-center justify-center text-xl shadow-md overflow-hidden relative border border-white/10 bg-gradient-to-b from-white/10 to-transparent';

      if (app.isCustomStudioSlot) {
        iconBox.className += ' ring-2 ring-purple-500 ring-offset-2 ring-offset-black';
        const canvas = document.createElement('canvas');
        canvas.width = 128;
        canvas.height = 128;
        canvas.className = 'w-full h-full object-contain';
        iconBox.appendChild(canvas);
        this.mirrorCanvas = canvas;
        this.mirrorCtx = canvas.getContext('2d');
      } else {
        iconBox.innerHTML = `<span>${app.emojiIcon || '📦'}</span>`;
      }

      itemWrapper.appendChild(iconBox);

      // Running Dot Indicator
      if (app.isRunning) {
        const dot = document.createElement('span');
        dot.className = 'w-1 h-1 rounded-full bg-white/70 mt-1 shadow-sm';
        itemWrapper.appendChild(dot);
      } else {
        const spacer = document.createElement('span');
        spacer.className = 'w-1 h-1 mt-1 opacity-0';
        itemWrapper.appendChild(spacer);
      }

      itemWrapper.addEventListener('click', () => {
        showToast({
          title: 'Dock Preview',
          message: `Clicked "${app.name}" in macOS Dock simulator`,
          type: 'info',
          durationMs: 2000,
        });
      });

      shelf.appendChild(itemWrapper);
      this.itemElements.push(itemWrapper);
    }

    // Parabolic Hover Physics
    shelf.addEventListener('mousemove', (e) => {
      const cursorX = e.clientX;

      this.itemElements.forEach((item) => {
        const itemRect = item.getBoundingClientRect();
        const itemCenterX = itemRect.left + itemRect.width / 2;
        const scale = computeDockItemScale(itemCenterX, cursorX, 0.45, 50);

        item.style.transform = `scale(${scale.toFixed(3)}) translateY(-${((scale - 1) * 20).toFixed(1)}px)`;
      });
    });

    shelf.addEventListener('mouseleave', () => {
      this.itemElements.forEach((item) => {
        item.style.transform = 'scale(1) translateY(0px)';
      });
    });

    perspectiveBox.appendChild(shelf);
    wrapper.appendChild(header);
    wrapper.appendChild(perspectiveBox);

    this.container = wrapper;

    // Reactivity: Mirror canvas state to mirrorCanvas slot in real time
    this.unsub = $canvasState.subscribe((state) => {
      this.drawMirror(state);
    });

    return wrapper;
  }

  private drawMirror(state: CanvasState): void {
    if (!this.mirrorCtx || !this.mirrorCanvas) return;
    const ctx = this.mirrorCtx;
    const w = this.mirrorCanvas.width;
    const h = this.mirrorCanvas.height;
    const cx = w / 2;
    const cy = h / 2;
    const r = 58;

    ctx.clearRect(0, 0, w, h);

    // Superellipse Clip
    ctx.save();
    const clipPath = new Path2D();
    drawSuperellipse(clipPath, cx, cy, r, state.squircleCurvature, 64);
    ctx.clip(clipPath);

    // Background
    if (state.bgType === 'solid') {
      ctx.fillStyle = state.solidColor;
      ctx.fillRect(0, 0, w, h);
    } else {
      const grad = ctx.createLinearGradient(0, 0, w, h);
      for (const stop of state.gradientStops) {
        grad.addColorStop(stop.offset, stop.color);
      }
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, w, h);
    }

    // Sheen
    if (state.sheenIntensity > 0) {
      const sheenGrad = ctx.createLinearGradient(cx, 0, cx, cy);
      sheenGrad.addColorStop(0, `rgba(255,255,255,${state.sheenIntensity * 0.4})`);
      sheenGrad.addColorStop(1, 'rgba(255,255,255,0)');
      ctx.fillStyle = sheenGrad;
      ctx.fillRect(0, 0, w, cy);
    }

    // Vector Glyph
    if (state.iconSvgPath) {
      ctx.save();
      ctx.translate(cx, cy);
      const targetDim = (r * 2) * state.iconSizeRatio;
      const scaleFactor = targetDim / 24;
      ctx.scale(scaleFactor, scaleFactor);
      ctx.translate(-12, -12);

      ctx.strokeStyle = state.iconColor;
      ctx.fillStyle = state.iconColor;
      ctx.lineWidth = state.iconStrokeWidth;
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';

      const path = new Path2D(state.iconSvgPath);
      ctx.stroke(path);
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
