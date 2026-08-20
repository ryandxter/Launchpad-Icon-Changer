import { BaseComponent } from '../Common/BaseComponent';
import { $apps, $selectedAppPaths } from '@/stores/appStore';
import { drawSuperellipse } from '@/utils/squircleMath';

/**
 * IconSizePreview Component
 * Static companion inspection tiles (128×128px Launchpad scale and 64×64px Dock scale).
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
  private activeImg: HTMLImageElement | null = null;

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

    // Reactively render preview tiles when selection or apps change
    this.subscribe($selectedAppPaths, () => {
      this.updateSelectedPreview();
    });

    this.subscribe($apps, () => {
      this.updateSelectedPreview();
    });

    this.updateSelectedPreview();

    return card;
  }

  public updateSelectedPreview(): void {
    const selected = $selectedAppPaths.get();
    const apps = $apps.get();

    if (selected.size === 0) {
      this.drawDefaultPreview();
      return;
    }

    const firstPath = Array.from(selected)[0];
    const app = apps.find((a) => (a.app_path || a.path) === firstPath);
    const iconUrl = app?.icon_url || app?.iconUrl || (firstPath ? `/api/icon?path=${encodeURIComponent(firstPath)}` : null);

    if (iconUrl) {
      this.loadAndDrawImage(iconUrl);
    } else {
      this.drawDefaultPreview(app?.name);
    }
  }

  public loadAndDrawImage(url: string): void {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      this.activeImg = img;
      this.drawMasterAndDownsample(img);
    };
    img.onerror = () => {
      this.drawDefaultPreview();
    };
    img.src = url;
  }

  public drawDefaultPreview(label?: string): void {
    if (!this.masterCtx || !this.masterCanvas || !this.ctx128 || !this.ctx64) return;
    const ctx = this.masterCtx;
    const w = 1024;
    const h = 1024;
    const cx = 512;
    const cy = 512;
    const r = 460;
    const curvature = 4.5;

    ctx.clearRect(0, 0, w, h);
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = 'high';

    // Drop Shadow
    ctx.save();
    ctx.shadowColor = 'rgba(0, 0, 0, 0.45)';
    ctx.shadowBlur = 48;
    ctx.shadowOffsetY = 24;
    ctx.fillStyle = '#000000';
    ctx.beginPath();
    drawSuperellipse(ctx, cx, cy, r, curvature);
    ctx.fill();
    ctx.restore();

    // Clipped Content
    ctx.save();
    const clipPath = new Path2D();
    drawSuperellipse(clipPath, cx, cy, r, curvature);
    ctx.clip(clipPath);

    // Gradient Background
    const grad = ctx.createLinearGradient(0, 0, w, h);
    grad.addColorStop(0, '#1e293b');
    grad.addColorStop(1, '#0f172a');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);

    // Sheen
    const sheenGrad = ctx.createLinearGradient(cx, cy - r, cx, cy + r * 0.3);
    sheenGrad.addColorStop(0, 'rgba(255, 255, 255, 0.2)');
    sheenGrad.addColorStop(1, 'rgba(255, 255, 255, 0)');
    ctx.fillStyle = sheenGrad;
    ctx.fillRect(0, 0, w, cy + r * 0.4);

    // Center Initial or Glyph
    const text = label ? label.charAt(0).toUpperCase() : '';
    ctx.font = 'bold 360px -apple-system, BlinkMacSystemFont, "SF Pro Display", sans-serif';
    ctx.fillStyle = 'rgba(255, 255, 255, 0.85)';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(text, cx, cy);

    ctx.restore();

    // Border
    ctx.save();
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.2)';
    ctx.lineWidth = 4;
    ctx.beginPath();
    drawSuperellipse(ctx, cx, cy, r, curvature);
    ctx.stroke();
    ctx.restore();

    this.downsampleToTiles();
  }

  private drawMasterAndDownsample(img: HTMLImageElement): void {
    if (!this.masterCtx || !this.masterCanvas || !this.ctx128 || !this.ctx64) return;
    const ctx = this.masterCtx;
    const w = 1024;
    const h = 1024;
    const cx = 512;
    const cy = 512;
    const r = 460;
    const curvature = 4.5;

    ctx.clearRect(0, 0, w, h);
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = 'high';

    // Drop Shadow
    ctx.save();
    ctx.shadowColor = 'rgba(0, 0, 0, 0.45)';
    ctx.shadowBlur = 48;
    ctx.shadowOffsetY = 24;
    ctx.fillStyle = '#000000';
    ctx.beginPath();
    drawSuperellipse(ctx, cx, cy, r, curvature);
    ctx.fill();
    ctx.restore();

    // Clipped Content
    ctx.save();
    const clipPath = new Path2D();
    drawSuperellipse(clipPath, cx, cy, r, curvature);
    ctx.clip(clipPath);

    // Draw Image
    const maxDim = r * 2;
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
    ctx.drawImage(img, cx - drawW / 2, cy - drawH / 2, drawW, drawH);

    ctx.restore();

    // Border
    ctx.save();
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.2)';
    ctx.lineWidth = 4;
    ctx.beginPath();
    drawSuperellipse(ctx, cx, cy, r, curvature);
    ctx.stroke();
    ctx.restore();

    this.downsampleToTiles();
  }

  private downsampleToTiles(): void {
    if (!this.masterCanvas || !this.ctx128 || !this.ctx64) return;

    // 128x128 Tile
    this.ctx128.clearRect(0, 0, 128, 128);
    this.ctx128.imageSmoothingEnabled = true;
    this.ctx128.imageSmoothingQuality = 'high';
    this.ctx128.drawImage(this.masterCanvas, 0, 0, 128, 128);

    // 64x64 Tile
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
    this.activeImg = null;
    super.destroy();
  }
}
