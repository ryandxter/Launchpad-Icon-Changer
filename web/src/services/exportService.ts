import { showToast } from '@/stores/toastStore';

/**
 * ExportService
 * Handles high-resolution PNG downloads and multi-resolution icon bundle packaging.
 */
export class ExportService {
  /**
   * Downloads the current 1024×1024 Retina canvas buffer as a lossless PNG.
   */
  public static downloadCanvasPng(canvas: HTMLCanvasElement, filename = 'macos-squircle-1024.png'): void {
    try {
      const dataUrl = canvas.toDataURL('image/png');
      const anchor = document.createElement('a');
      anchor.download = filename;
      anchor.href = dataUrl;
      document.body.appendChild(anchor);
      anchor.click();
      document.body.removeChild(anchor);

      showToast({
        title: 'Export Complete',
        message: `Saved ${filename} (1024×1024)`,
        type: 'success',
      });
    } catch (err) {
      console.error('Download PNG failed:', err);
      showToast({
        title: 'Export Failed',
        message: 'Could not export PNG from canvas buffer',
        type: 'error',
      });
    }
  }

  /**
   * Generates scaled PNG data URLs across Apple icon standard dimensions (16, 32, 64, 128, 256, 512, 1024).
   */
  public static async generateMultiResolutionPngs(
    sourceCanvas: HTMLCanvasElement
  ): Promise<Record<number, string>> {
    const sizes = [16, 32, 64, 128, 256, 512, 1024];
    const results: Record<number, string> = {};

    const tempCanvas = document.createElement('canvas');
    const tempCtx = tempCanvas.getContext('2d');
    if (!tempCtx) return results;

    for (const size of sizes) {
      tempCanvas.width = size;
      tempCanvas.height = size;
      tempCtx.clearRect(0, 0, size, size);
      tempCtx.imageSmoothingEnabled = true;
      tempCtx.imageSmoothingQuality = 'high';
      tempCtx.drawImage(sourceCanvas, 0, 0, size, size);
      results[size] = tempCanvas.toDataURL('image/png');
    }

    return results;
  }
}
