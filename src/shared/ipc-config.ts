export const IPC_CHANNELS = {
  DIALOG_OPEN_FILE: 'dialog:open-file',
  DIALOG_SAVE_FILE: 'dialog:save-file',
  CLIPBOARD_WRITE_IMAGE: 'clipboard:write-image',
  CLIPBOARD_WRITE_FILES: 'clipboard:write-files',
  DOCK_BOUNCE: 'dock:bounce',
  DOCK_SET_PROGRESS: 'dock:set-progress',
  DOCK_SET_BADGE: 'dock:set-badge',
  SIDECAR_GET_INFO: 'sidecar:get-info',
  APP_SHOW_ITEM_IN_FOLDER: 'app:show-item-in-folder',
} as const;

export interface OpenFileDialogOptions {
  title?: string;
  defaultPath?: string;
  buttonLabel?: string;
  filters?: Array<{ name: string; extensions: string[] }>;
  properties?: Array<'openFile' | 'openDirectory' | 'multiSelections' | 'showHiddenFiles'>;
}

export interface SaveFileDialogOptions {
  title?: string;
  defaultPath?: string;
  buttonLabel?: string;
  filters?: Array<{ name: string; extensions: string[] }>;
}

export interface FileDialogResult {
  canceled: boolean;
  filePaths: string[];
}

export interface SaveDialogResult {
  canceled: boolean;
  filePath?: string;
}

export interface SidecarConnectionInfo {
  port: number;
  token: string;
  url: string;
}
