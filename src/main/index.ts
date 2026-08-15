import { app, BrowserWindow } from 'electron';
import { MainWindow } from './windows/main-window';
import { setupApplicationMenu } from './menu';
import { SidecarService } from './services/sidecar-service';
import { registerDialogHandlers } from './ipc/dialog-handlers';
import { registerSystemHandlers } from './ipc/system-handlers';

let mainWindowInstance: MainWindow | null = null;

const gotTheLock = app.requestSingleInstanceLock();

if (!gotTheLock) {
  app.quit();
} else {
  app.on('second-instance', () => {
    if (mainWindowInstance) {
      mainWindowInstance.focus();
    }
  });

  app.whenReady().then(async () => {
    setupApplicationMenu();
    registerDialogHandlers();
    registerSystemHandlers();

    // Start Python sidecar daemon supervisor
    const sidecar = SidecarService.getInstance();
    try {
      await sidecar.start();
    } catch (err) {
      console.error('[Main] Failed to start Python sidecar daemon:', err);
    }

    mainWindowInstance = new MainWindow();
    mainWindowInstance.create();

    app.on('activate', () => {
      if (BrowserWindow.getAllWindows().length === 0) {
        mainWindowInstance = new MainWindow();
        mainWindowInstance.create();
      } else if (mainWindowInstance) {
        mainWindowInstance.focus();
      }
    });
  });

  // Graceful shutdown hooks
  app.on('before-quit', async (e) => {
    const sidecar = SidecarService.getInstance();
    if (sidecar.getSidecarInfo()) {
      e.preventDefault();
      await sidecar.shutdown();
      app.exit(0);
    }
  });

  process.on('SIGINT', async () => {
    await SidecarService.getInstance().shutdown();
    process.exit(0);
  });

  process.on('SIGTERM', async () => {
    await SidecarService.getInstance().shutdown();
    process.exit(0);
  });

  app.on('window-all-closed', () => {
    if (process.platform !== 'darwin') {
      app.quit();
    }
  });
}
