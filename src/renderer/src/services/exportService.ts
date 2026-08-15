import { showToast } from '@/stores/toastStore';

/**
 * ExportService
 * Handles high-resolution PNG downloads, native clipboard synchronization,
 * and multi-resolution icon bundle packaging.
 */
export class ExportService {
  /**
   * Copies the current canvas image to the system clipboard (PNG).
   */
  public static async copyCanvasImageToClipboard(canvas: HTMLCanvasElement): Promise<boolean> {
    try {
      const dataUrl = canvas.toDataURL('image/png');

      // Try native Electron bridge first
      if (typeof window !== 'undefined' && window.electronAPI?.writeImageToClipboard) {
        const ok = await window.electronAPI.writeImageToClipboard(dataUrl);
        if (ok) {
          showToast({
            title: 'Copied to Clipboard',
            message: 'Icon image copied (ready to paste in Figma, Keynote, or Notes)',
            type: 'success',
          });
          return true;
        }
      }

      // Browser Clipboard API fallback
      const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, 'image/png'));
      if (blob && navigator.clipboard?.write) {
        await navigator.clipboard.write([
          new ClipboardItem({ 'image/png': blob })
        ]);
        showToast({
          title: 'Copied to Clipboard',
          message: 'Icon image copied to clipboard',
          type: 'success',
        });
        return true;
      }

      throw new Error('Clipboard API unavailable');
    } catch (err) {
      console.error('Copy to clipboard failed:', err);
      showToast({
        title: 'Clipboard Error',
        message: 'Could not copy image to clipboard',
        type: 'error',
      });
      return false;
    }
  }

  /**
   * Copies local file paths to the macOS clipboard for direct Finder / Xcode paste.
   */
  public static async copyFilesToClipboard(filePaths: string[]): Promise<boolean> {
    if (!filePaths || filePaths.length === 0) return false;

    if (typeof window !== 'undefined' && window.electronAPI?.writeFilesToClipboard) {
      const ok = await window.electronAPI.writeFilesToClipboard(filePaths);
      if (ok) {
        showToast({
          title: 'File Copied',
          message: `Copied ${filePaths.length} file(s) to clipboard (Cmd+V in Finder)`,
          type: 'success',
        });
        return true;
      }
    }
    return false;
  }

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
        message: `Saved ${filename} (${canvas.width}×${canvas.height})`,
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
   * Generates and downloads a scaled PNG from the canvas buffer.
   */
  public static downloadScaledCanvasPng(
    canvas: HTMLCanvasElement,
    size = 512,
    filename = 'macos-squircle-512.png'
  ): void {
    try {
      const tempCanvas = document.createElement('canvas');
      tempCanvas.width = size;
      tempCanvas.height = size;
      const ctx = tempCanvas.getContext('2d');
      if (!ctx) return;

      ctx.imageSmoothingEnabled = true;
      ctx.imageSmoothingQuality = 'high';
      ctx.drawImage(canvas, 0, 0, size, size);

      const dataUrl = tempCanvas.toDataURL('image/png');
      const anchor = document.createElement('a');
      anchor.download = filename;
      anchor.href = dataUrl;
      document.body.appendChild(anchor);
      anchor.click();
      document.body.removeChild(anchor);

      showToast({
        title: 'Export Complete',
        message: `Saved ${filename} (${size}×${size})`,
        type: 'success',
      });
    } catch (err) {
      console.error('Scaled PNG download failed:', err);
      showToast({
        title: 'Export Failed',
        message: `Could not export ${size}px PNG`,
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
