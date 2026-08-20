import { BaseComponent } from '../Common/BaseComponent';
import { $canvasState, setCustomImage } from '@/stores/canvasStore';
import { drawSuperellipse } from '@/utils/squircleMath';
import type { CanvasState } from '@/types/canvas';

/**
 * SquircleCanvas Component
 * Manages 1024×1024 high-DPI Retina backing store and renders Apple continuous superellipse icons
 * using 3-Pass Compositing (Pass 1 unclipped shadow -> Pass 2 clipped content -> Pass 3 specular border).
 */
export class SquircleCanvas extends BaseComponent {
  private canvas: HTMLCanvasElement | null = null;
  private ctx: CanvasRenderingContext2D | null = null;
  private cachedPath: Path2D | null = null;
  private cachedPathData: string | null = null;
  private rafId: number | null = null;
  private isDragHovered = false;

  public render(): HTMLElement {
    const wrapper = document.createElement('div');
    wrapper.id = 'squircle-canvas-container';
    wrapper.className =
      'w-64 h-64 md:w-80 md:h-80 relative flex items-center justify-center group overflow-visible select-none transition-transform duration-200';

    const canvas = document.createElement('canvas');
    canvas.id = 'squircle-canvas';
    canvas.width = 1024;
    canvas.height = 1024;
    canvas.className = 'w-full h-full object-contain';
    canvas.setAttribute('aria-label', '1024x1024 Retina Squircle icon studio preview');

    // Drag overlay badge indicator
    const dragBadge = document.createElement('div');
    dragBadge.className =
      'absolute inset-4 rounded-3xl bg-black/75 backdrop-blur-md border-2 border-dashed border-white/60 flex flex-col items-center justify-center gap-2 p-4 text-center z-20 opacity-0 pointer-events-none transition-opacity duration-200 drag-overlay';
    dragBadge.innerHTML = `
      <span class="material-symbols-outlined text-3xl text-white">image</span>
      <span class="text-xs font-semibold text-white">Drop PNG, JPG, SVG or ICNS</span>
      <span class="text-[10px] text-zinc-400">Applies Apple Squircle Mask</span>
    `;

    wrapper.appendChild(canvas);
    wrapper.appendChild(dragBadge);

    // Native Drag and Drop events
    this.addEventListener(wrapper, 'dragover', (e: Event) => {
      const dragEvent = e as DragEvent;
      dragEvent.preventDefault();
      dragEvent.stopPropagation();
      if (!this.isDragHovered) {
        this.isDragHovered = true;
        wrapper.classList.add('ring-2', 'ring-white/60', 'scale-[1.02]');
        dragBadge.classList.remove('opacity-0', 'pointer-events-none');
        dragBadge.classList.add('opacity-100', 'pointer-events-auto');
      }
    });

    this.addEventListener(wrapper, 'dragleave', (e: Event) => {
      const dragEvent = e as DragEvent;
      dragEvent.preventDefault();
      dragEvent.stopPropagation();
      this.isDragHovered = false;
      wrapper.classList.remove('ring-2', 'ring-white/60', 'scale-[1.02]');
      dragBadge.classList.remove('opacity-100', 'pointer-events-auto');
      dragBadge.classList.add('opacity-0', 'pointer-events-none');
    });

    this.addEventListener(wrapper, 'drop', (e: Event) => {
      const dragEvent = e as DragEvent;
      dragEvent.preventDefault();
      dragEvent.stopPropagation();
      this.isDragHovered = false;
      wrapper.classList.remove('ring-2', 'ring-white/60', 'scale-[1.02]');
      dragBadge.classList.remove('opacity-100', 'pointer-events-auto');
      dragBadge.classList.add('opacity-0', 'pointer-events-none');

      const file = dragEvent.dataTransfer?.files?.[0];
      if (file) {
        const reader = new FileReader();
        reader.onload = (event) => {
          const result = event.target?.result;
          if (typeof result === 'string') {
            const img = new Image();
            img.onload = () => {
              setCustomImage(result, img);
            };
            img.src = result;
          }
        };
        reader.readAsDataURL(file);
      }
    });

    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.container = wrapper;

    // Reactively draw canvas on state update with RAF coalescing
    this.subscribe($canvasState, (state) => {
      if (this.rafId !== null) {
        cancelAnimationFrame(this.rafId);
      }
      this.rafId = requestAnimationFrame(() => {
        this.rafId = null;
        this.draw(state);
      });
    });

    // Initial draw
    this.draw($canvasState.get());

    return wrapper;
  }

  /**
   * 3-Pass Compositing Draw Pipeline
   * Pass 1: Unclipped Outer Drop Shadow
   * Pass 2: Clipped Superellipse Content (Background + Sheen + Vector / Image)
   * Pass 3: Specular Inset Border Stroke
   */
  public draw(state: CanvasState): void {
    if (!this.ctx || !this.canvas) return;
    const ctx = this.ctx;
    const w = this.canvas.width;
    const h = this.canvas.height;
    const cx = w / 2; // 512
    const cy = h / 2; // 512
    const r = 460; // 460px radius leaves 52px outer gutter for unclipped drop shadows
    const curvature = state.squircleCurvature || 4.5;

    ctx.clearRect(0, 0, w, h);
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = 'high';

    // ─────────────────────────────────────────────────────────────
    // PASS 1: Unclipped Outer Drop Shadow
    // ─────────────────────────────────────────────────────────────
    ctx.save();
    ctx.shadowColor = state.shadowColor || 'rgba(0, 0, 0, 0.45)';
    ctx.shadowBlur = (state.shadowBlur ?? 24) * 2;
    ctx.shadowOffsetX = 0;
    ctx.shadowOffsetY = (state.shadowOffsetY ?? 12) * 2;
    ctx.fillStyle = '#000000';
    ctx.beginPath();
    drawSuperellipse(ctx, cx, cy, r, curvature);
    ctx.fill();
    ctx.restore();

    // ─────────────────────────────────────────────────────────────
    // PASS 2: Clipped Squircle Content
    // ─────────────────────────────────────────────────────────────
    ctx.save();
    const clipPath = new Path2D();
    drawSuperellipse(clipPath, cx, cy, r, curvature);
    ctx.clip(clipPath);

    // Pass 2a: Background Fill
    if (state.bgType === 'solid') {
      ctx.fillStyle = state.solidColor || '#1E293B';
      ctx.fillRect(0, 0, w, h);
    } else if (state.bgType === 'gradient-linear') {
      const angleRad = (((state.gradientAngle ?? 135) - 90) * Math.PI) / 180;
      const x0 = cx - Math.cos(angleRad) * r;
      const y0 = cy - Math.sin(angleRad) * r;
      const x1 = cx + Math.cos(angleRad) * r;
      const y1 = cy + Math.sin(angleRad) * r;

      const grad = ctx.createLinearGradient(x0, y0, x1, y1);
      const stops =
        state.gradientStops && state.gradientStops.length > 0
          ? state.gradientStops
          : [
              { offset: 0, color: '#8B5CF6' },
              { offset: 1, color: '#06B6D4' },
            ];
      for (const stop of stops) {
        grad.addColorStop(Math.max(0, Math.min(1, stop.offset)), stop.color);
      }
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, w, h);
    } else if (state.bgType === 'gradient-radial') {
      const grad = ctx.createRadialGradient(cx, cy, 0, cx, cy, r);
      const stops =
        state.gradientStops && state.gradientStops.length > 0
          ? state.gradientStops
          : [
              { offset: 0, color: '#8B5CF6' },
              { offset: 1, color: '#06B6D4' },
            ];
      for (const stop of stops) {
        grad.addColorStop(Math.max(0, Math.min(1, stop.offset)), stop.color);
      }
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, w, h);
    } else if (state.bgType === 'glass') {
      // Obsidian glass base
      ctx.fillStyle = `rgba(24, 24, 27, ${state.glassOpacity ?? 0.85})`;
      ctx.fillRect(0, 0, w, h);

      // Specular linear refraction highlight
      const glassGrad = ctx.createLinearGradient(0, 0, w, h);
      glassGrad.addColorStop(0, 'rgba(255, 255, 255, 0.35)');
      glassGrad.addColorStop(0.5, 'rgba(255, 255, 255, 0.08)');
      glassGrad.addColorStop(1, 'rgba(0, 0, 0, 0.3)');
      ctx.fillStyle = glassGrad;
      ctx.fillRect(0, 0, w, h);
    } else if (state.bgType === 'image') {
      // Background underlay
      if (state.imageBgFill && state.imageBgFill !== 'transparent') {
        ctx.fillStyle = state.imageBgFill;
        ctx.fillRect(0, 0, w, h);
      }

      if (state.customImageElement && state.customImageElement.complete) {
        const img = state.customImageElement;
        const imgScale = state.imageScale ?? 1.0;
        const offsetX = (state.imageOffsetX ?? 0) * 2;
        const offsetY = (state.imageOffsetY ?? 0) * 2;

        const maxDim = r * 2 * imgScale;
        const natW = img.naturalWidth || img.width || 1;
        const natH = img.naturalHeight || img.height || 1;
        const aspect = natW / natH;
        let drawW = maxDim;
        let drawH = maxDim;

        if (aspect > 1) {
          drawH = maxDim / aspect;
        } else {
          drawW = maxDim * aspect;
        }

        const drawX = cx + offsetX - drawW / 2;
        const drawY = cy + offsetY - drawH / 2;

        ctx.drawImage(img, drawX, drawY, drawW, drawH);
      }
    }

    // Pass 2b: Specular Top Sheen Highlight
    const sheen = state.sheenIntensity ?? 0.4;
    if (sheen > 0) {
      const sheenGrad = ctx.createLinearGradient(cx, cy - r, cx, cy + r * 0.3);
      sheenGrad.addColorStop(0, `rgba(255, 255, 255, ${sheen * 0.5})`);
      sheenGrad.addColorStop(0.6, `rgba(255, 255, 255, ${sheen * 0.12})`);
      sheenGrad.addColorStop(1, 'rgba(255, 255, 255, 0)');
      ctx.fillStyle = sheenGrad;
      ctx.fillRect(0, 0, w, cy + r * 0.4);
    }

    // Pass 2c: Vector Glyph Layer
    if (state.iconSvgPath) {
      if (this.cachedPathData !== state.iconSvgPath) {
        this.cachedPath = new Path2D(state.iconSvgPath);
        this.cachedPathData = state.iconSvgPath;
      }

      if (this.cachedPath) {
        ctx.save();
        const glyphOffsetX = (state.iconOffsetX ?? 0) * 2;
        const glyphOffsetY = (state.iconOffsetY ?? 0) * 2;
        ctx.translate(cx + glyphOffsetX, cy + glyphOffsetY);

        // Standard Lucide icons authored in 24x24 viewBox
        const targetDim = (r * 2) * (state.iconSizeRatio ?? 0.48);
        const scaleFactor = targetDim / 24;
        ctx.scale(scaleFactor, scaleFactor);
        ctx.translate(-12, -12); // Center 24x24 origin

        ctx.strokeStyle = state.iconColor || '#FFFFFF';
        ctx.fillStyle = state.iconColor || '#FFFFFF';
        ctx.lineWidth = state.iconStrokeWidth ?? 2;
        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';

        ctx.stroke(this.cachedPath);
        ctx.restore();
      }
    }

    ctx.restore(); // Exit clipped region

    // ─────────────────────────────────────────────────────────────
    // PASS 3: Specular Inset Border Stroke
    // ─────────────────────────────────────────────────────────────
    if (state.borderWidth && state.borderWidth > 0) {
      ctx.save();
      ctx.strokeStyle = state.borderColor || 'rgba(255, 255, 255, 0.25)';
      ctx.lineWidth = state.borderWidth * 2;
      ctx.beginPath();
      drawSuperellipse(ctx, cx, cy, r, curvature);
      ctx.stroke();
      ctx.restore();
    }
  }

  public getCanvas(): HTMLCanvasElement | null {
    return this.canvas;
  }

  public toDataURL(type: string = 'image/png'): string {
    return this.canvas ? this.canvas.toDataURL(type) : '';
  }

  public override destroy(): void {
    if (this.rafId !== null) {
      cancelAnimationFrame(this.rafId);
      this.rafId = null;
    }
    this.canvas = null;
    this.ctx = null;
    this.cachedPath = null;
    this.cachedPathData = null;
    super.destroy();
  }
}

