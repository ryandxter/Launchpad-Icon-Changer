import { app, clipboard, ipcMain, nativeImage, BrowserWindow, shell } from 'electron';
import { IPC_CHANNELS, SidecarConnectionInfo } from '../../shared/ipc-config';
import { SidecarService } from '../services/sidecar-service';

export function registerSystemHandlers(): void {
  // Clipboard writing for PNG images (base64 data URI)
  ipcMain.handle(
    IPC_CHANNELS.CLIPBOARD_WRITE_IMAGE,
    async (_event, dataUrl: string): Promise<boolean> => {
      try {
        const image = nativeImage.createFromDataURL(dataUrl);
        clipboard.writeImage(image);
        return true;
      } catch (err) {
        console.error('[IPC] Failed to write image to clipboard:', err);
        return false;
      }
    }
  );

  // Clipboard writing for files (NSFilenamesPboardType on macOS)
  ipcMain.handle(
    IPC_CHANNELS.CLIPBOARD_WRITE_FILES,
    async (_event, filePaths: string[]): Promise<boolean> => {
      try {
        if (process.platform === 'darwin') {
          // Format as Apple property list for NSFilenamesPboardType
          const escapedPaths = filePaths
            .map((p) => `\t\t<string>${p.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')}</string>`)
            .join('\n');
          const plist = `<?xml version="1.0" encoding="UTF-8"?>\n<!DOCTYPE plist PUBLIC "-//Apple//DTD PLIST 1.0//EN" "http://www.apple.com/DTDs/PropertyList-1.0.dtd">\n<plist version="1.0">\n\t<array>\n${escapedPaths}\n\t</array>\n</plist>`;
          clipboard.writeBuffer('NSFilenamesPboardType', Buffer.from(plist, 'utf-8'));
          return true;
        }
        return false;
      } catch (err) {
        console.error('[IPC] Failed to write file buffer to clipboard:', err);
        return false;
      }
    }
  );

  // macOS Dock bounce notification
  ipcMain.handle(
    IPC_CHANNELS.DOCK_BOUNCE,
    async (_event, type: 'critical' | 'informational' = 'informational'): Promise<number | null> => {
      if (process.platform === 'darwin' && app.dock) {
        return app.dock.bounce(type);
      }
      return null;
    }
  );

  // macOS Dock & window progress bar (progress 0..1, or -1 to clear)
  ipcMain.handle(
    IPC_CHANNELS.DOCK_SET_PROGRESS,
    async (event, progress: number): Promise<boolean> => {
      const window = BrowserWindow.fromWebContents(event.sender);
      if (window) {
        window.setProgressBar(progress);
        return true;
      }
      return false;
    }
  );

  // macOS Dock badge
  ipcMain.handle(
    IPC_CHANNELS.DOCK_SET_BADGE,
    async (_event, text: string): Promise<boolean> => {
      if (process.platform === 'darwin' && app.dock) {
        app.dock.setBadge(text);
        return true;
      }
      return false;
    }
  );

  // Sidecar port and token resolution
  ipcMain.handle(
    IPC_CHANNELS.SIDECAR_GET_INFO,
    async (): Promise<SidecarConnectionInfo | null> => {
      const sidecar = SidecarService.getInstance();
      const info = sidecar.getSidecarInfo();
      if (!info) return null;
      return {
        port: info.port,
        token: info.token,
        url: info.url
      };
    }
  );

  // Reveal item in macOS Finder
  ipcMain.handle(
    IPC_CHANNELS.APP_SHOW_ITEM_IN_FOLDER,
    async (_event, itemPath: string): Promise<boolean> => {
      try {
        if (itemPath && typeof itemPath === 'string') {
          shell.showItemInFolder(itemPath);
          return true;
        }
        return false;
      } catch (err) {
        console.error('[IPC] Failed to show item in folder:', err);
        return false;
      }
    }
  );
}
