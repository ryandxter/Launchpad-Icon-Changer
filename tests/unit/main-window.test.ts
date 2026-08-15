import { describe, it, expect, vi } from 'vitest';

vi.mock('electron', () => ({
  app: {
    isPackaged: false,
    getAppPath: () => process.cwd()
  },
  BrowserWindow: vi.fn(),
  shell: {
    openExternal: vi.fn()
  }
}));

vi.mock('electron-window-state', () => ({
  default: () => ({
    x: 0,
    y: 0,
    width: 1240,
    height: 820,
    manage: vi.fn()
  })
}));

import { resolvePreloadPath } from '../../src/main/windows/main-window';

describe('MainWindow Preload Resolver', () => {
  it('should resolve a valid preload bundle path', () => {
    const preloadPath = resolvePreloadPath();
    expect(preloadPath).toBeDefined();
    expect(typeof preloadPath).toBe('string');
    expect(preloadPath.endsWith('.mjs') || preloadPath.endsWith('.js') || preloadPath.endsWith('.cjs')).toBe(true);
  });
});
