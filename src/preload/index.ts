import { contextBridge, ipcRenderer, webUtils } from 'electron';
import {
  IPC_CHANNELS,
  OpenFileDialogOptions,
  SaveFileDialogOptions,
  FileDialogResult,
  SaveDialogResult,
  SidecarConnectionInfo
} from '../shared/ipc-config';

export interface ElectronAPI {
  platform: NodeJS.Platform;
  version: string;
  isElectron: boolean;
  openFileDialog: (options?: OpenFileDialogOptions) => Promise<FileDialogResult>;
  saveFileDialog: (options?: SaveFileDialogOptions) => Promise<SaveDialogResult>;
  writeImageToClipboard: (dataUrl: string) => Promise<boolean>;
  writeFilesToClipboard: (filePaths: string[]) => Promise<boolean>;
  bounceDock: (type?: 'critical' | 'informational') => Promise<number | null>;
  setDockProgress: (progress: number) => Promise<boolean>;
  setDockBadge: (text: string) => Promise<boolean>;
  getSidecarInfo: () => Promise<SidecarConnectionInfo | null>;
  showItemInFolder: (path: string) => Promise<boolean>;
  getPathForFile: (file: File) => string;
}

const electronAPI: ElectronAPI = {
  platform: process.platform,
  version: process.versions.electron || '',
  isElectron: true,
  openFileDialog: (options) => ipcRenderer.invoke(IPC_CHANNELS.DIALOG_OPEN_FILE, options),
  saveFileDialog: (options) => ipcRenderer.invoke(IPC_CHANNELS.DIALOG_SAVE_FILE, options),
  writeImageToClipboard: (dataUrl) => ipcRenderer.invoke(IPC_CHANNELS.CLIPBOARD_WRITE_IMAGE, dataUrl),
  writeFilesToClipboard: (filePaths) => ipcRenderer.invoke(IPC_CHANNELS.CLIPBOARD_WRITE_FILES, filePaths),
  bounceDock: (type) => ipcRenderer.invoke(IPC_CHANNELS.DOCK_BOUNCE, type),
  setDockProgress: (progress) => ipcRenderer.invoke(IPC_CHANNELS.DOCK_SET_PROGRESS, progress),
  setDockBadge: (text) => ipcRenderer.invoke(IPC_CHANNELS.DOCK_SET_BADGE, text),
  getSidecarInfo: () => ipcRenderer.invoke(IPC_CHANNELS.SIDECAR_GET_INFO),
  showItemInFolder: (path: string) => ipcRenderer.invoke(IPC_CHANNELS.APP_SHOW_ITEM_IN_FOLDER, path),
  getPathForFile: (file: File) => {
    try {
      return webUtils.getPathForFile(file);
    } catch {
      return (file as unknown as { path?: string }).path || '';
    }
  }
};

try {
  contextBridge.exposeInMainWorld('electronAPI', electronAPI);
} catch (error) {
  console.error('Failed to expose electronAPI context bridge:', error);
}

declare global {
  interface Window {
    electronAPI?: ElectronAPI;
  }
}
