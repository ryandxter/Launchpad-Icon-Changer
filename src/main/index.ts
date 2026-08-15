import { app, BrowserWindow } from 'electron';
import { MainWindow } from './windows/main-window';
import { setupApplicationMenu } from './menu';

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

  app.whenReady().then(() => {
    setupApplicationMenu();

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

  app.on('window-all-closed', () => {
    if (process.platform !== 'darwin') {
      app.quit();
    }
  });
}
