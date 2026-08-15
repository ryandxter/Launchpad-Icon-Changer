import { dialog, ipcMain, BrowserWindow } from 'electron';
import {
  IPC_CHANNELS,
  OpenFileDialogOptions,
  SaveFileDialogOptions,
  FileDialogResult,
  SaveDialogResult
} from '../../shared/ipc-config';

export function registerDialogHandlers(): void {
  ipcMain.handle(
    IPC_CHANNELS.DIALOG_OPEN_FILE,
    async (event, options?: OpenFileDialogOptions): Promise<FileDialogResult> => {
      const window = BrowserWindow.fromWebContents(event.sender) || undefined;
      const result = window
        ? await dialog.showOpenDialog(window, {
            title: options?.title || 'Open File',
            defaultPath: options?.defaultPath,
            buttonLabel: options?.buttonLabel || 'Select',
            filters: options?.filters || [
              { name: 'Images & Icons', extensions: ['icns', 'png', 'jpg', 'jpeg', 'svg'] },
              { name: 'macOS Applications', extensions: ['app'] },
              { name: 'All Files', extensions: ['*'] }
            ],
            properties: options?.properties || ['openFile']
          })
        : await dialog.showOpenDialog({
            title: options?.title || 'Open File',
            defaultPath: options?.defaultPath,
            buttonLabel: options?.buttonLabel || 'Select',
            filters: options?.filters || [
              { name: 'Images & Icons', extensions: ['icns', 'png', 'jpg', 'jpeg', 'svg'] },
              { name: 'macOS Applications', extensions: ['app'] },
              { name: 'All Files', extensions: ['*'] }
            ],
            properties: options?.properties || ['openFile']
          });

      return {
        canceled: result.canceled,
        filePaths: result.filePaths
      };
    }
  );

  ipcMain.handle(
    IPC_CHANNELS.DIALOG_SAVE_FILE,
    async (event, options?: SaveFileDialogOptions): Promise<SaveDialogResult> => {
      const window = BrowserWindow.fromWebContents(event.sender) || undefined;
      const result = window
        ? await dialog.showSaveDialog(window, {
            title: options?.title || 'Save File',
            defaultPath: options?.defaultPath,
            buttonLabel: options?.buttonLabel || 'Save',
            filters: options?.filters || [
              { name: 'macOS Icon (.icns)', extensions: ['icns'] },
              { name: 'PNG Image (.png)', extensions: ['png'] },
              { name: 'Windows Icon (.ico)', extensions: ['ico'] },
              { name: 'All Files', extensions: ['*'] }
            ]
          })
        : await dialog.showSaveDialog({
            title: options?.title || 'Save File',
            defaultPath: options?.defaultPath,
            buttonLabel: options?.buttonLabel || 'Save',
            filters: options?.filters || [
              { name: 'macOS Icon (.icns)', extensions: ['icns'] },
              { name: 'PNG Image (.png)', extensions: ['png'] },
              { name: 'Windows Icon (.ico)', extensions: ['ico'] },
              { name: 'All Files', extensions: ['*'] }
            ]
          });

      return {
        canceled: result.canceled,
        filePath: result.filePath || undefined
      };
    }
  );
}
