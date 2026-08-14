import { $canvasState } from '@/stores/canvasStore';
import { computeDockItemScale, drawSuperellipse } from '@/utils/squircleMath';
import { showToast } from '@/stores/toastStore';
import { lucideSvg, Icons } from '@/utils/icons';
import type { CanvasState } from '@/types/canvas';

interface MockDockApp {
  id: string;
  name: string;
  iconNode?: any;
  gradient?: string;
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
    { id: 'finder', name: 'Finder', iconNode: Icons.Folder, gradient: 'from-blue-500 to-sky-600', isRunning: true },
    { id: 'launchpad', name: 'Launchpad', iconNode: Icons.Rocket, gradient: 'from-slate-600 to-zinc-700' },
    { id: 'safari', name: 'Safari', iconNode: Icons.Compass, gradient: 'from-cyan-500 to-blue-600', isRunning: true },
    { id: 'messages', name: 'Messages', iconNode: Icons.MessageSquare, gradient: 'from-emerald-500 to-green-600' },
    { id: 'mail', name: 'Mail', iconNode: Icons.Mail, gradient: 'from-blue-600 to-indigo-600', isRunning: false },
    { id: 'studio-mirror', name: 'Active Studio Icon', isCustomStudioSlot: true, isRunning: true },
    { id: 'settings', name: 'System Settings', iconNode: Icons.Settings, gradient: 'from-zinc-600 to-neutral-700' },
    { id: 'trash', name: 'Trash', iconNode: Icons.Trash2, gradient: 'from-slate-700 to-slate-800' },
  ];

  public render(): HTMLElement {
    const wrapper = document.createElement('div');
    wrapper.id = 'dock-simulator-wrapper';
    wrapper.className =
      'flex flex-col items-center gap-4 w-full p-6 rounded-3xl bg-[var(--bg-card)] backdrop-blur-2xl border border-[var(--border-glass)] shadow-[var(--shadow-glass)] select-none';

    const header = document.createElement('div');
    header.className = 'flex items-center justify-between w-full px-2 border-b border-[var(--border-hairline)] pb-3';
    header.innerHTML = `
      <div class="flex items-center gap-2.5">
        <span class="w-2.5 h-2.5 rounded-full bg-cyan-400"></span>
        <span class="text-xs font-bold text-[var(--text-primary)]">3D macOS Dock Preview</span>
        <span class="px-2.5 py-0.5 rounded-full text-[10px] font-semibold bg-purple-500/15 text-purple-400 border border-purple-500/20">Sequoia Glass Shelf</span>
      </div>
      <span class="text-[11px] text-[var(--text-muted)]">Hover icon to magnify</span>
    `;

    // 3D Perspective container
    const perspectiveBox = document.createElement('div');
    perspectiveBox.className = 'relative flex items-center justify-center w-full py-4 perspective-[1000px]';

    // Glass Dock Shelf
    const shelf = document.createElement('div');
    shelf.id = 'macos-dock-shelf';
    shelf.className =
      'relative flex items-end gap-3 px-5 py-3 rounded-3xl backdrop-blur-2xl bg-[var(--bg-surface)]/80 border border-[var(--border-glass)] shadow-[var(--shadow-dock)] transition-transform duration-300';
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
      iconBox.className = `w-12 h-12 rounded-2xl flex items-center justify-center shadow-lg overflow-hidden relative border border-white/15 bg-gradient-to-br ${app.gradient || 'from-purple-600 to-indigo-700'}`;

      if (app.isCustomStudioSlot) {
        iconBox.className += ' ring-2 ring-purple-500 ring-offset-2 ring-offset-black';
        const canvas = document.createElement('canvas');
        canvas.width = 128;
        canvas.height = 128;
        canvas.className = 'w-full h-full object-contain';
        iconBox.appendChild(canvas);
        this.mirrorCanvas = canvas;
        this.mirrorCtx = canvas.getContext('2d');
      } else if (app.iconNode) {
        iconBox.innerHTML = `<span class="text-white drop-shadow-sm">${lucideSvg(app.iconNode, { size: 22, strokeWidth: 2 })}</span>`;
      }

      itemWrapper.appendChild(iconBox);

      // Running Dot Indicator
      if (app.isRunning) {
        const dot = document.createElement('span');
        dot.className = 'w-1 h-1 rounded-full bg-white/80 mt-1 shadow-sm';
        itemWrapper.appendChild(dot);
      } else {
        const spacer = document.createElement('span');
        spacer.className = 'w-1 h-1 mt-1 opacity-0';
        itemWrapper.appendChild(spacer);
      }

      itemWrapper.addEventListener('click', () => {
        showToast({
          title: app.name,
          message: app.isCustomStudioSlot ? 'Active studio icon mirrored from canvas' : 'macOS simulated dock application',
          type: 'info',
        });
      });

      this.itemElements.push(itemWrapper);
      shelf.appendChild(itemWrapper);
    }

    // Parabolic Gaussian Magnification Physics
    const maxScale = 1.45;
    const effectRadius = 140; // Pixels

    const onMouseMove = (e: MouseEvent) => {
      const mouseX = e.clientX;

      for (let i = 0; i < this.itemElements.length; i++) {
        const el = this.itemElements[i];
        if (!el) continue;
        const itemRect = el.getBoundingClientRect();
        const itemCenterX = itemRect.left + itemRect.width / 2;
        const dist = Math.abs(mouseX - itemCenterX);

        const scale = computeDockItemScale(dist, effectRadius, maxScale);
        el.style.transform = `scale(${scale})`;
      }
    };

    const onMouseLeave = () => {
      for (const el of this.itemElements) {
        el.style.transform = 'scale(1)';
      }
    };

    shelf.addEventListener('mousemove', onMouseMove);
    shelf.addEventListener('mouseleave', onMouseLeave);

    perspectiveBox.appendChild(shelf);
    wrapper.appendChild(header);
    wrapper.appendChild(perspectiveBox);

    this.container = wrapper;

    // Reactively draw live squircle to mirror canvas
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
    const r = w / 2 - 2;

    ctx.clearRect(0, 0, w, h);

    // Continuous Superellipse Path
    ctx.save();
    drawSuperellipse(ctx, cx, cy, r, 5);
    ctx.clip();

    // Background Fill
    if (state.bgType === 'solid') {
      ctx.fillStyle = state.solidColor;
      ctx.fillRect(0, 0, w, h);
    } else {
      const rad = (state.gradientAngle * Math.PI) / 180;
      const x1 = cx - Math.cos(rad) * r;
      const y1 = cy - Math.sin(rad) * r;
      const x2 = cx + Math.cos(rad) * r;
      const y2 = cy + Math.sin(rad) * r;

      const grad = ctx.createLinearGradient(x1, y1, x2, y2);
      for (const stop of state.gradientStops) {
        grad.addColorStop(stop.offset, stop.color);
      }
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, w, h);
    }

    // Specular Sheen
    if (state.sheenIntensity > 0) {
      const sheenGrad = ctx.createLinearGradient(0, 0, 0, h / 2);
      sheenGrad.addColorStop(0, `rgba(255, 255, 255, ${state.sheenIntensity * 0.4})`);
      sheenGrad.addColorStop(1, 'rgba(255, 255, 255, 0)');
      ctx.fillStyle = sheenGrad;
      ctx.fillRect(0, 0, w, h / 2);
    }

    // Render Vector Icon Glyph if present
    if (state.iconSvgPath) {
      ctx.save();
      const iconSize = w * state.iconSizeRatio;
      const offset = (w - iconSize) / 2;

      ctx.translate(offset, offset);
      ctx.scale(iconSize / 24, iconSize / 24);

      ctx.strokeStyle = state.iconColor;
      ctx.lineWidth = 2;
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';

      try {
        const path = new Path2D(state.iconSvgPath);
        ctx.stroke(path);
      } catch {
        // Fallback simple star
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
