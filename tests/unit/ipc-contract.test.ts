import { describe, it, expect } from 'vitest';
import { IPC_CHANNELS } from '../../src/shared/ipc-config';

describe('IPC Channels and Shared Contracts', () => {
  it('should define stable IPC channel names', () => {
    expect(IPC_CHANNELS.DIALOG_OPEN_FILE).toBe('dialog:open-file');
    expect(IPC_CHANNELS.DIALOG_SAVE_FILE).toBe('dialog:save-file');
    expect(IPC_CHANNELS.CLIPBOARD_WRITE_IMAGE).toBe('clipboard:write-image');
    expect(IPC_CHANNELS.CLIPBOARD_WRITE_FILES).toBe('clipboard:write-files');
    expect(IPC_CHANNELS.DOCK_BOUNCE).toBe('dock:bounce');
    expect(IPC_CHANNELS.DOCK_SET_PROGRESS).toBe('dock:set-progress');
    expect(IPC_CHANNELS.DOCK_SET_BADGE).toBe('dock:set-badge');
    expect(IPC_CHANNELS.SIDECAR_GET_INFO).toBe('sidecar:get-info');
    expect(IPC_CHANNELS.APP_SHOW_ITEM_IN_FOLDER).toBe('app:show-item-in-folder');
  });
});
