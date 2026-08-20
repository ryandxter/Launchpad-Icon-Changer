import { BaseComponent } from '../Common/BaseComponent';
import { $canvasState } from '@/stores/canvasStore';
import { drawSuperellipse } from '@/utils/squircleMath';
import type { CanvasState } from '@/types/canvas';

/**
 * IconSizePreview Component
 * Static companion inspection tiles (128×128px Launchpad/Finder scale and 64×64px Dock scale).
 * Renders downsampled static previews without continuous animation overhead.
 */
export class IconSizePreview extends BaseComponent {
  private canvas128: HTMLCanvasElement | null = null;
  private ctx128: CanvasRenderingContext2D | null = null;
  private canvas64: HTMLCanvasElement | null = null;
  private ctx64: CanvasRenderingContext2D | null = null;

  // Offscreen master canvas for high-quality downsampling
  private masterCanvas: HTMLCanvasElement | null = null;
  private masterCtx: CanvasRenderingContext2D | null = null;
  private cachedPath: Path2D | null = null;
  private cachedPathData: string | null = null;

  public render(): HTMLElement {
    const card = document.createElement('div');
    card.id = 'icon-size-preview-card';
    card.className =
      'p-4 rounded-xl bg-surface-container-lowest border border-glass-border shadow-sm flex flex-col gap-3.5 select-none';

    // Header
    const header = document.createElement('div');
    header.className = 'flex items-center justify-between border-b border-glass-border pb-2';
    header.innerHTML = `
      <div class="flex items-center gap-2">
        <span class="material-symbols-outlined text-[16px] text-primary">aspect_ratio</span>
        <span class="text-xs font-bold text-on-surface">Native Size Previews</span>
      </div>
      <span class="text-[10px] font-mono text-on-surface-variant">macOS Scale</span>
    `;

    // Tiles Row
    const tilesRow = document.createElement('div');
    tilesRow.className = 'flex items-center justify-around gap-3 pt-1';

    // 128px Container
    const tile128Wrapper = document.createElement('div');
    tile128Wrapper.className = 'flex flex-col items-center gap-1.5';

    const tile128 = document.createElement('div');
    tile128.className =
      'w-28 h-28 rounded-2xl bg-zinc-900/60 border border-white/10 p-1 flex items-center justify-center shadow-md';

    const canvas128 = document.createElement('canvas');
    canvas128.width = 128;
    canvas128.height = 128;
    canvas128.className = 'w-full h-full object-contain';
    canvas128.setAttribute('aria-label', '128x128 Launchpad preview');

    tile128.appendChild(canvas128);
    tile128Wrapper.appendChild(tile128);

    const lbl128 = document.createElement('span');
    lbl128.className = 'text-[10px] font-mono text-on-surface-variant';
    lbl128.textContent = '128px (Launchpad)';
    tile128Wrapper.appendChild(lbl128);

    // 64px Container
    const tile64Wrapper = document.createElement('div');
    tile64Wrapper.className = 'flex flex-col items-center gap-1.5';

    const tile64 = document.createElement('div');
    tile64.className =
      'w-16 h-16 rounded-xl bg-zinc-900/60 border border-white/10 p-0.5 flex items-center justify-center shadow-sm';

    const canvas64 = document.createElement('canvas');
    canvas64.width = 64;
    canvas64.height = 64;
    canvas64.className = 'w-full h-full object-contain';
    canvas64.setAttribute('aria-label', '64x64 Dock preview');

    tile64.appendChild(canvas64);
    tile64Wrapper.appendChild(tile64);

    const lbl64 = document.createElement('span');
    lbl64.className = 'text-[10px] font-mono text-on-surface-variant';
    lbl64.textContent = '64px (Dock)';
    tile64Wrapper.appendChild(lbl64);

    tilesRow.appendChild(tile128Wrapper);
    tilesRow.appendChild(tile64Wrapper);

    card.appendChild(header);
    card.appendChild(tilesRow);

    this.canvas128 = canvas128;
    this.ctx128 = canvas128.getContext('2d');
    this.canvas64 = canvas64;
    this.ctx64 = canvas64.getContext('2d');

    // Initialize master offscreen canvas for Retina downsampling
    this.masterCanvas = document.createElement('canvas');
    this.masterCanvas.width = 1024;
    this.masterCanvas.height = 1024;
    this.masterCtx = this.masterCanvas.getContext('2d');

    this.container = card;

    // Reactively render preview tiles on state change
    this.subscribe($canvasState, (state) => {
      this.drawPreviews(state);
    });

    this.drawPreviews($canvasState.get());

    return card;
  }

  private drawPreviews(state: CanvasState): void {
    if (!this.masterCtx || !this.masterCanvas || !this.ctx128 || !this.ctx64) return;

    // 1. Draw onto Master 1024×1024 Canvas
    const ctx = this.masterCtx;
    const w = 1024;
    const h = 1024;
    const cx = 512;
    const cy = 512;
    const r = 460;
    const curvature = state.squircleCurvature || 4.5;

    ctx.clearRect(0, 0, w, h);
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = 'high';

    // Pass 1: Drop Shadow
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

    // Pass 2: Clipped Content
    ctx.save();
    const clipPath = new Path2D();
    drawSuperellipse(clipPath, cx, cy, r, curvature);
    ctx.clip(clipPath);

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
      const stops = state.gradientStops?.length ? state.gradientStops : [{ offset: 0, color: '#8B5CF6' }, { offset: 1, color: '#06B6D4' }];
      for (const s of stops) {
        grad.addColorStop(Math.max(0, Math.min(1, s.offset)), s.color);
      }
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, w, h);
    } else if (state.bgType === 'gradient-radial') {
      const grad = ctx.createRadialGradient(cx, cy, 0, cx, cy, r);
      const stops = state.gradientStops?.length ? state.gradientStops : [{ offset: 0, color: '#8B5CF6' }, { offset: 1, color: '#06B6D4' }];
      for (const s of stops) {
        grad.addColorStop(Math.max(0, Math.min(1, s.offset)), s.color);
      }
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, w, h);
    } else if (state.bgType === 'glass') {
      ctx.fillStyle = `rgba(24, 24, 27, ${state.glassOpacity ?? 0.85})`;
      ctx.fillRect(0, 0, w, h);
      const glassGrad = ctx.createLinearGradient(0, 0, w, h);
      glassGrad.addColorStop(0, 'rgba(255, 255, 255, 0.35)');
      glassGrad.addColorStop(0.5, 'rgba(255, 255, 255, 0.08)');
      glassGrad.addColorStop(1, 'rgba(0, 0, 0, 0.3)');
      ctx.fillStyle = glassGrad;
      ctx.fillRect(0, 0, w, h);
    } else if (state.bgType === 'image') {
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
        ctx.drawImage(img, cx + offsetX - drawW / 2, cy + offsetY - drawH / 2, drawW, drawH);
      }
    }

    // Top Sheen
    const sheen = state.sheenIntensity ?? 0.4;
    if (sheen > 0) {
      const sheenGrad = ctx.createLinearGradient(cx, cy - r, cx, cy + r * 0.3);
      sheenGrad.addColorStop(0, `rgba(255, 255, 255, ${sheen * 0.5})`);
      sheenGrad.addColorStop(0.6, `rgba(255, 255, 255, ${sheen * 0.12})`);
      sheenGrad.addColorStop(1, 'rgba(255, 255, 255, 0)');
      ctx.fillStyle = sheenGrad;
      ctx.fillRect(0, 0, w, cy + r * 0.4);
    }

    // Vector Glyph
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
        const targetDim = (r * 2) * (state.iconSizeRatio ?? 0.48);
        const scaleFactor = targetDim / 24;
        ctx.scale(scaleFactor, scaleFactor);
        ctx.translate(-12, -12);
        ctx.strokeStyle = state.iconColor || '#FFFFFF';
        ctx.fillStyle = state.iconColor || '#FFFFFF';
        ctx.lineWidth = state.iconStrokeWidth ?? 2;
        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';
        ctx.stroke(this.cachedPath);
        ctx.restore();
      }
    }

    ctx.restore();

    // Pass 3: Specular Border
    if (state.borderWidth && state.borderWidth > 0) {
      ctx.save();
      ctx.strokeStyle = state.borderColor || 'rgba(255, 255, 255, 0.25)';
      ctx.lineWidth = state.borderWidth * 2;
      ctx.beginPath();
      drawSuperellipse(ctx, cx, cy, r, curvature);
      ctx.stroke();
      ctx.restore();
    }

    // 2. Downsample onto 128×128 Tile
    this.ctx128.clearRect(0, 0, 128, 128);
    this.ctx128.imageSmoothingEnabled = true;
    this.ctx128.imageSmoothingQuality = 'high';
    this.ctx128.drawImage(this.masterCanvas, 0, 0, 128, 128);

    // 3. Downsample onto 64×64 Tile
    this.ctx64.clearRect(0, 0, 64, 64);
    this.ctx64.imageSmoothingEnabled = true;
    this.ctx64.imageSmoothingQuality = 'high';
    this.ctx64.drawImage(this.masterCanvas, 0, 0, 64, 64);
  }

  public override destroy(): void {
    this.canvas128 = null;
    this.ctx128 = null;
    this.canvas64 = null;
    this.ctx64 = null;
    this.masterCanvas = null;
    this.masterCtx = null;
    this.cachedPath = null;
    this.cachedPathData = null;
    super.destroy();
  }
}
