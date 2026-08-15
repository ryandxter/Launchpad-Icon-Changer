import { $canvasState } from '@/stores/canvasStore';
import { drawSuperellipse } from '@/utils/squircleMath';
import type { CanvasState } from '@/types/canvas';

/**
 * SquircleCanvas Component
 * Manages 1024×1024 high-DPI Retina backing store and renders Apple continuous superellipse icons.
 */
export class SquircleCanvas {
  private canvas: HTMLCanvasElement | null = null;
  private ctx: CanvasRenderingContext2D | null = null;
  private unsub: (() => void) | null = null;
  private cachedPath: Path2D | null = null;
  private cachedPathData: string | null = null;

  public render(): HTMLElement {
    const wrapper = document.createElement('div');
    wrapper.id = 'squircle-canvas-container';
    wrapper.className =
      'w-64 h-64 md:w-80 md:h-80 squircle relative shadow-[0_20px_50px_rgba(0,0,0,0.15)] flex items-center justify-center group overflow-hidden border border-black/5 bg-gradient-to-br from-surface-container-lowest to-surface-container select-none';

    const canvas = document.createElement('canvas');
    canvas.id = 'squircle-canvas';
    canvas.width = 1024;
    canvas.height = 1024;
    canvas.className = 'w-full h-full object-contain';
    canvas.setAttribute('aria-label', '1024x1024 Retina Squircle icon studio preview');

    // Specular shine glass overlay
    const shineOverlay = document.createElement('div');
    shineOverlay.className =
      'absolute top-0 left-0 w-full h-1/2 bg-gradient-to-b from-white/30 to-transparent rounded-t-[25%] pointer-events-none z-10';

    wrapper.appendChild(canvas);
    wrapper.appendChild(shineOverlay);

    // Native Drag and Drop support
    wrapper.addEventListener('dragover', (e) => {
      e.preventDefault();
      e.stopPropagation();
      wrapper.classList.add('ring-2', 'ring-primary', 'scale-[1.02]');
    });

    wrapper.addEventListener('dragleave', (e) => {
      e.preventDefault();
      e.stopPropagation();
      wrapper.classList.remove('ring-2', 'ring-primary', 'scale-[1.02]');
    });

    wrapper.addEventListener('drop', (e) => {
      e.preventDefault();
      e.stopPropagation();
      wrapper.classList.remove('ring-2', 'ring-primary', 'scale-[1.02]');

      const file = e.dataTransfer?.files?.[0];
      if (file) {
        let filePath = '';
        if (typeof window !== 'undefined' && window.electronAPI?.getPathForFile) {
          filePath = window.electronAPI.getPathForFile(file);
        }

        const reader = new FileReader();
        reader.onload = (event) => {
          const result = event.target?.result;
          if (typeof result === 'string') {
            const img = new Image();
            img.onload = () => {
              // Redraw with dropped image
              if (this.ctx && this.canvas) {
                const cx = this.canvas.width / 2;
                const cy = this.canvas.height / 2;
                const r = 460;
                this.ctx.save();
                const clipPath = new Path2D();
                drawSuperellipse(clipPath, cx, cy, r, 4.5);
                this.ctx.clip(clipPath);
                this.ctx.drawImage(img, 0, 0, this.canvas.width, this.canvas.height);
                this.ctx.restore();
              }
            };
            img.src = result;
          }
        };
        reader.readAsDataURL(file);
      }
    });

    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');

    // Subscribe to canvas reactive store
    this.unsub = $canvasState.subscribe((state) => {
      this.draw(state);
    });

    return wrapper;
  }

  public draw(state: CanvasState): void {
    if (!this.ctx || !this.canvas) return;
    const ctx = this.ctx;
    const w = this.canvas.width;
    const h = this.canvas.height;
    const cx = w / 2;
    const cy = h / 2;
    const r = 460; // Radius leaving margin for drop shadow and borders

    ctx.clearRect(0, 0, w, h);

    // 1. Draw Drop Shadow
    ctx.save();
    ctx.shadowColor = state.shadowColor || 'rgba(0, 0, 0, 0.35)';
    ctx.shadowBlur = (state.shadowBlur || 20) * 2;
    ctx.shadowOffsetX = 0;
    ctx.shadowOffsetY = (state.shadowOffsetY || 10) * 2;
    ctx.fillStyle = '#000000';
    ctx.beginPath();
    drawSuperellipse(ctx, cx, cy, r, state.squircleCurvature || 4.5);
    ctx.fill();
    ctx.restore();

    // 2. Draw Clipped Content (Background + Sheen + Glyph)
    ctx.save();
    const clipPath = new Path2D();
    drawSuperellipse(clipPath, cx, cy, r, state.squircleCurvature || 4.5);
    ctx.clip(clipPath);

    // 2a. Background Fill
    if (state.bgType === 'solid') {
      ctx.fillStyle = state.solidColor;
      ctx.fillRect(0, 0, w, h);
    } else if (state.bgType === 'gradient-linear') {
      const angleRad = (((state.gradientAngle ?? 135) - 90) * Math.PI) / 180;
      const x0 = cx - Math.cos(angleRad) * r;
      const y0 = cy - Math.sin(angleRad) * r;
      const x1 = cx + Math.cos(angleRad) * r;
      const y1 = cy + Math.sin(angleRad) * r;

      const grad = ctx.createLinearGradient(x0, y0, x1, y1);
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
    } else if (state.bgType === 'gradient-radial') {
      const grad = ctx.createRadialGradient(cx, cy, 0, cx, cy, r);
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
    } else if (state.bgType === 'glass') {
      // Base Tint
      ctx.fillStyle = `rgba(30, 45, 36, ${state.glassOpacity || 0.85})`;
      ctx.fillRect(0, 0, w, h);

      // Subtle diagonal refraction shine
      const glassGrad = ctx.createLinearGradient(0, 0, w, h);
      glassGrad.addColorStop(0, 'rgba(255, 255, 255, 0.35)');
      glassGrad.addColorStop(0.5, 'rgba(255, 255, 255, 0.08)');
      glassGrad.addColorStop(1, 'rgba(0, 0, 0, 0.3)');
      ctx.fillStyle = glassGrad;
      ctx.fillRect(0, 0, w, h);
    }

    // 2b. Specular Top Sheen Highlight
    const sheen = state.sheenIntensity ?? 0.3;
    if (sheen > 0) {
      const sheenGrad = ctx.createLinearGradient(cx, cy - r, cx, cy + r * 0.3);
      sheenGrad.addColorStop(0, `rgba(255, 255, 255, ${sheen * 0.5})`);
      sheenGrad.addColorStop(0.6, `rgba(255, 255, 255, ${sheen * 0.12})`);
      sheenGrad.addColorStop(1, 'rgba(255, 255, 255, 0)');
      ctx.fillStyle = sheenGrad;
      ctx.fillRect(0, 0, w, cy + r * 0.4);
    }

    // 2c. Render Vector Glyph
    if (state.iconSvgPath) {
      if (this.cachedPathData !== state.iconSvgPath) {
        this.cachedPath = new Path2D(state.iconSvgPath);
        this.cachedPathData = state.iconSvgPath;
      }

      if (this.cachedPath) {
        ctx.save();
        ctx.translate(cx, cy);

        // Standard Lucide icons are authored in 24x24 viewBox
        const targetDim = (r * 2) * (state.iconSizeRatio || 0.48);
        const scaleFactor = targetDim / 24;
        ctx.scale(scaleFactor, scaleFactor);
        ctx.translate(-12, -12); // Center 24x24 origin

        ctx.strokeStyle = state.iconColor || '#FFFFFF';
        ctx.fillStyle = state.iconColor || '#FFFFFF';
        ctx.lineWidth = state.iconStrokeWidth || 2;
        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';

        ctx.stroke(this.cachedPath);
        ctx.restore();
      }
    }

    ctx.restore(); // End clipped region

    // 3. Draw Specular Border
    if (state.borderWidth && state.borderWidth > 0) {
      ctx.save();
      ctx.strokeStyle = state.borderColor || 'rgba(255, 255, 255, 0.2)';
      ctx.lineWidth = state.borderWidth * 2;
      ctx.beginPath();
      drawSuperellipse(ctx, cx, cy, r, state.squircleCurvature || 4.5);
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

  public mount(target: HTMLElement): void {
    const el = this.render();
    target.appendChild(el);
  }

  public destroy(): void {
    if (this.unsub) {
      this.unsub();
      this.unsub = null;
    }
    this.canvas = null;
    this.ctx = null;
  }
}
