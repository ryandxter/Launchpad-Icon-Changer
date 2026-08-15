import { contextBridge } from 'electron';

export interface ElectronAPI {
  platform: NodeJS.Platform;
  version: string;
  isElectron: boolean;
}

const electronAPI: ElectronAPI = {
  platform: process.platform,
  version: process.versions.electron || '',
  isElectron: true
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
