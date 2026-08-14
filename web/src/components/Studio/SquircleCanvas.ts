import { $canvasState } from '@/stores/canvasStore';
import { drawSuperellipse } from '@/utils/squircleMath';
import type { CanvasState } from '@/types/canvas';

/**
 * SquircleCanvas Component
 * Manages 1024×1024 high-DPI Retina backing store and renders Apple HIG continuous superellipse icons.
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
      'relative flex items-center justify-center w-full aspect-square p-4 rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-hairline)] shadow-inner select-none overflow-hidden';

    const canvas = document.createElement('canvas');
    canvas.id = 'squircle-canvas';
    canvas.width = 1024;
    canvas.height = 1024;
    canvas.className = 'w-full h-full max-w-[280px] max-h-[280px] object-contain transition-transform duration-300 drop-shadow-2xl';
    canvas.setAttribute('aria-label', '1024x1024 Retina Squircle icon studio preview');

    wrapper.appendChild(canvas);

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
    const r = 450; // Radius leaving margin for drop shadow and borders

    ctx.clearRect(0, 0, w, h);

    // 1. Draw Drop Shadow
    ctx.save();
    ctx.shadowColor = state.shadowColor;
    ctx.shadowBlur = state.shadowBlur * 2;
    ctx.shadowOffsetX = 0;
    ctx.shadowOffsetY = state.shadowOffsetY * 2;
    ctx.fillStyle = '#000000';
    ctx.beginPath();
    drawSuperellipse(ctx, cx, cy, r, state.squircleCurvature);
    ctx.fill();
    ctx.restore();

    // 2. Draw Clipped Content (Background + Sheen + Glyph)
    ctx.save();
    const clipPath = new Path2D();
    drawSuperellipse(clipPath, cx, cy, r, state.squircleCurvature);
    ctx.clip(clipPath);

    // 2a. Background Fill
    if (state.bgType === 'solid') {
      ctx.fillStyle = state.solidColor;
      ctx.fillRect(0, 0, w, h);
    } else if (state.bgType === 'gradient-linear') {
      const angleRad = ((state.gradientAngle - 90) * Math.PI) / 180;
      const x0 = cx - Math.cos(angleRad) * r;
      const y0 = cy - Math.sin(angleRad) * r;
      const x1 = cx + Math.cos(angleRad) * r;
      const y1 = cy + Math.sin(angleRad) * r;

      const grad = ctx.createLinearGradient(x0, y0, x1, y1);
      for (const stop of state.gradientStops) {
        grad.addColorStop(stop.offset, stop.color);
      }
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, w, h);
    } else if (state.bgType === 'gradient-radial') {
      const grad = ctx.createRadialGradient(cx, cy, 0, cx, cy, r);
      for (const stop of state.gradientStops) {
        grad.addColorStop(stop.offset, stop.color);
      }
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, w, h);
    } else if (state.bgType === 'glass') {
      // Glass Base Tint
      ctx.fillStyle = `rgba(20, 25, 38, ${state.glassOpacity})`;
      ctx.fillRect(0, 0, w, h);

      // Subtle diagonal refraction shine
      const glassGrad = ctx.createLinearGradient(0, 0, w, h);
      glassGrad.addColorStop(0, 'rgba(255, 255, 255, 0.25)');
      glassGrad.addColorStop(0.5, 'rgba(255, 255, 255, 0.05)');
      glassGrad.addColorStop(1, 'rgba(0, 0, 0, 0.35)');
      ctx.fillStyle = glassGrad;
      ctx.fillRect(0, 0, w, h);
    }

    // 2b. Specular Top Sheen Highlight
    if (state.sheenIntensity > 0) {
      const sheenGrad = ctx.createLinearGradient(cx, cy - r, cx, cy + r * 0.3);
      sheenGrad.addColorStop(0, `rgba(255, 255, 255, ${state.sheenIntensity * 0.45})`);
      sheenGrad.addColorStop(0.6, `rgba(255, 255, 255, ${state.sheenIntensity * 0.1})`);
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
        const targetDim = (r * 2) * state.iconSizeRatio;
        const scaleFactor = targetDim / 24;
        ctx.scale(scaleFactor, scaleFactor);
        ctx.translate(-12, -12); // Center 24x24 origin

        ctx.strokeStyle = state.iconColor;
        ctx.fillStyle = state.iconColor;
        ctx.lineWidth = state.iconStrokeWidth;
        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';

        ctx.stroke(this.cachedPath);
        ctx.restore();
      }
    }

    ctx.restore(); // End clipped region

    // 3. Draw Outer/Inner Specular Border
    if (state.borderWidth > 0) {
      ctx.save();
      ctx.strokeStyle = state.borderColor;
      ctx.lineWidth = state.borderWidth * 2;
      ctx.beginPath();
      drawSuperellipse(ctx, cx, cy, r, state.squircleCurvature);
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
