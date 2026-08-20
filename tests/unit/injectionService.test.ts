import { describe, it, expect, beforeEach, vi } from 'vitest';
import { InjectionService } from '@/services/injectionService';
import { $apps, setApps } from '@/stores/appStore';
import { $toasts, clearAllToasts } from '@/stores/toastStore';
import {
  $injectionHistory,
  recordInjection,
  clearInjectionHistory,
  undoInjection,
} from '@/stores/injectionHistoryStore';
import * as injectApi from '@/api/injectApi';
import type { MacApp } from '@/types/app';

const mockAppNormal: MacApp = {
  name: 'Figma',
  bundle_id: 'com.figma.Desktop',
  path: '/Applications/Figma.app',
  has_custom_icon: false,
};

const mockAppSystem: MacApp = {
  name: 'Safari',
  bundle_id: 'com.apple.Safari',
  path: '/System/Applications/Safari.app',
  has_custom_icon: false,
  category: 'system',
};

describe('InjectionService & InjectionHistoryStore', () => {
  beforeEach(() => {
    vi.restoreAllMocks();
    clearAllToasts();
    clearInjectionHistory();
    setApps([
      { ...mockAppNormal, has_custom_icon: false },
      { ...mockAppSystem, has_custom_icon: false },
    ]);
  });

  describe('1-Click Injection Pipeline (INJC-01)', () => {
    it('should optimistically update $apps store to has_custom_icon: true and record history on success', async () => {
      const injectSpy = vi.spyOn(injectApi, 'injectIconApi').mockResolvedValue({
        success: true,
      });

      const res = await InjectionService.injectIcon(
        {
          appPath: mockAppNormal.path,
          appName: mockAppNormal.name,
          bundleId: mockAppNormal.bundle_id,
        },
        {
          iconB64: 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAA',
        },
        {
          refresh: true,
          sourceName: 'cloud',
        }
      );

      expect(res.success).toBe(true);
      expect(injectSpy).toHaveBeenCalledTimes(1);
      expect(injectSpy).toHaveBeenCalledWith({
        app_path: mockAppNormal.path,
        app_name: mockAppNormal.name,
        icon_b64: 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAA',
        icon_path: undefined,
        icon_url: undefined,
        refresh: true,
      });

      // Optimistic update retained
      const target = $apps.get().find((a) => a.path === mockAppNormal.path);
      expect(target?.has_custom_icon).toBe(true);

      // Session history recorded
      const history = $injectionHistory.get();
      expect(history.length).toBe(1);
      expect(history[0]?.appPath).toBe(mockAppNormal.path);
      expect(history[0]?.previousHasCustomIcon).toBe(false);
      expect(history[0]?.source).toBe('cloud');

      // Toast with Undo action dispatched (5-second duration)
      const toasts = $toasts.get();
      expect(toasts.length).toBe(1);
      expect(toasts[0]?.durationMs).toBe(5000);
      expect(toasts[0]?.actionLabel).toBe('Undo');
      expect(toasts[0]?.onAction).toBeDefined();
    });

    it('should block SIP protected system applications and return a warning without calling API', async () => {
      const injectSpy = vi.spyOn(injectApi, 'injectIconApi');

      const res = await InjectionService.injectIcon(
        {
          appPath: mockAppSystem.path,
          appName: mockAppSystem.name,
          bundleId: mockAppSystem.bundle_id,
          category: mockAppSystem.category,
        },
        {
          iconB64: 'data:image/png;base64,mock',
        }
      );

      expect(res.success).toBe(false);
      expect(res.error).toContain('System Integrity Protection (SIP)');
      expect(injectSpy).not.toHaveBeenCalled();

      // App state unchanged
      const target = $apps.get().find((a) => a.path === mockAppSystem.path);
      expect(target?.has_custom_icon).toBe(false);

      // Warning toast shown
      const toasts = $toasts.get();
      expect(toasts.some((t) => t.type === 'warning')).toBe(true);
    });

    it('should revert optimistic store update if injectIconApi returns failure', async () => {
      vi.spyOn(injectApi, 'injectIconApi').mockResolvedValue({
        success: false,
        error: 'Permission denied',
      });

      const res = await InjectionService.injectIcon(
        {
          appPath: mockAppNormal.path,
          appName: mockAppNormal.name,
          bundleId: mockAppNormal.bundle_id,
        },
        {
          iconB64: 'data:image/png;base64,mock',
        }
      );

      expect(res.success).toBe(false);
      expect(res.error).toBe('Permission denied');

      // Reverted to false
      const target = $apps.get().find((a) => a.path === mockAppNormal.path);
      expect(target?.has_custom_icon).toBe(false);

      // No history entry
      expect($injectionHistory.get().length).toBe(0);

      // Error toast shown
      expect($toasts.get().some((t) => t.type === 'error')).toBe(true);
    });

    it('should revert optimistic store update if injectIconApi throws an exception', async () => {
      vi.spyOn(injectApi, 'injectIconApi').mockRejectedValue(new Error('Network bridge failure'));

      const res = await InjectionService.injectIcon(
        {
          appPath: mockAppNormal.path,
          appName: mockAppNormal.name,
        },
        {
          iconUrl: 'https://example.com/icon.icns',
        }
      );

      expect(res.success).toBe(false);
      expect(res.error).toBe('Network bridge failure');

      const target = $apps.get().find((a) => a.path === mockAppNormal.path);
      expect(target?.has_custom_icon).toBe(false);
    });
  });

  describe('Session History & Undo Rollback (D-02)', () => {
    it('should cap history entries to 50 items', () => {
      for (let i = 0; i < 60; i++) {
        recordInjection({
          appPath: `/Applications/App${i}.app`,
          appName: `App ${i}`,
          bundleId: `com.example.app${i}`,
          previousHasCustomIcon: false,
          source: 'batch',
        });
      }

      const history = $injectionHistory.get();
      expect(history.length).toBe(50);
      expect(history[0]?.appName).toBe('App 59');
    });

    it('should undo injection, call restoreIconApi, and revert store state', async () => {
      // Set app as custom
      setApps([{ ...mockAppNormal, has_custom_icon: true }]);
      const restoreSpy = vi.spyOn(injectApi, 'restoreIconApi').mockResolvedValue({
        success: true,
      });

      const result = await undoInjection(mockAppNormal.path);
      expect(result).toBe(true);
      expect(restoreSpy).toHaveBeenCalledWith(mockAppNormal.path, true);

      const target = $apps.get().find((a) => a.path === mockAppNormal.path);
      expect(target?.has_custom_icon).toBe(false);

      expect($toasts.get().some((t) => t.title === 'Undo Successful')).toBe(true);
    });
  });

  describe('Restore Factory Icon (D-01)', () => {
    it('should restore factory icon via InjectionService.restoreIcon and update $apps', async () => {
      setApps([{ ...mockAppNormal, has_custom_icon: true }]);
      const restoreSpy = vi.spyOn(injectApi, 'restoreIconApi').mockResolvedValue({
        success: true,
      });

      const res = await InjectionService.restoreIcon(mockAppNormal.path, mockAppNormal.name, true);
      expect(res.success).toBe(true);
      expect(restoreSpy).toHaveBeenCalledWith(mockAppNormal.path, true);

      const target = $apps.get().find((a) => a.path === mockAppNormal.path);
      expect(target?.has_custom_icon).toBe(false);

      expect($toasts.get().some((t) => t.title === 'Icon Restored')).toBe(true);
    });
  });
});
