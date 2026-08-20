/// <reference types="vite/client" />

export interface ElectronAPI {
  platform: NodeJS.Platform;
  version: string;
  isElectron: boolean;
  openFileDialog: (options?: any) => Promise<any>;
  saveFileDialog: (options?: any) => Promise<any>;
  writeImageToClipboard: (dataUrl: string) => Promise<boolean>;
  writeFilesToClipboard: (filePaths: string[]) => Promise<boolean>;
  bounceDock: (type?: 'critical' | 'informational') => Promise<number | null>;
  setDockProgress: (progress: number) => Promise<boolean>;
  setDockBadge: (text: string) => Promise<boolean>;
  getSidecarInfo: () => Promise<any>;
  showItemInFolder: (path: string) => Promise<boolean>;
  getPathForFile: (file: File) => string;
}

declare global {
  interface Window {
    electronAPI?: ElectronAPI;
    __STUDIO_INITIALIZED__?: boolean;
    __STUDIO_CLEANUP_FN__?: () => void;
  }
}
