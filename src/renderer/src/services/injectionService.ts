import { injectIconApi, restoreIconApi } from '@/api/injectApi';
import { $apps, setApps } from '@/stores/appStore';
import { showToast } from '@/stores/toastStore';
import { recordInjection, undoInjection } from '@/stores/injectionHistoryStore';
import type { InjectTargetOptions, InjectSourceOptions } from '@/types/app';

export class InjectionService {
  /**
   * Injects an icon into target macOS application with optimistic store update,
   * session history tracking, and 1-click Undo toast rollback.
   */
  public static async injectIcon(
    target: InjectTargetOptions,
    source: InjectSourceOptions,
    options?: {
      refresh?: boolean;
      sourceName?: 'manual' | 'drag-drop' | 'cloud' | 'batch';
    }
  ): Promise<{ success: boolean; error?: string }> {
    const isSystemProtected =
      target.appPath.startsWith('/System/') ||
      target.category?.toLowerCase() === 'system' ||
      $apps.get().find((a) => (a.path === target.appPath || a.app_path === target.appPath))?.category?.toLowerCase() === 'system';

    if (isSystemProtected) {
      const errorMsg =
        'System Protected Application: macOS System Integrity Protection (SIP) prevents modifying system app icons.';
      showToast({
        title: 'System Protected App',
        message: errorMsg,
        type: 'warning',
        durationMs: 5000,
      });
      return { success: false, error: errorMsg };
    }

    const currentApps = $apps.get();
    const targetApp = currentApps.find(
      (a) => a.path === target.appPath || a.app_path === target.appPath
    );
    const previousHasCustomIcon = targetApp ? targetApp.has_custom_icon : false;

    // Optimistic Store Mutation
    const optimisticApps = currentApps.map((a) =>
      a.path === target.appPath || a.app_path === target.appPath
        ? { ...a, has_custom_icon: true, updatedAt: Date.now() }
        : a
    );
    setApps(optimisticApps);

    try {
      const res = await injectIconApi({
        app_path: target.appPath,
        app_name: target.appName,
        icon_b64: source.iconB64,
        icon_path: source.iconPath,
        icon_url: source.iconUrl,
        refresh: options?.refresh ?? true,
      });

      if (res.success || !res.error) {
        // Confirm store state with fresh timestamp
        const confirmedApps = $apps.get().map((a) =>
          a.path === target.appPath || a.app_path === target.appPath
            ? { ...a, has_custom_icon: true, updatedAt: Date.now() }
            : a
        );
        setApps(confirmedApps);

        recordInjection({
          appPath: target.appPath,
          appName: target.appName,
          bundleId: target.bundleId || targetApp?.bundle_id || '',
          previousHasCustomIcon,
          source: options?.sourceName || 'manual',
        });

        showToast({
          title: 'Icon Injected',
          message: `Icon successfully updated for ${target.appName}!`,
          type: 'success',
          durationMs: 5000,
          actionLabel: 'Undo',
          onAction: () => {
            undoInjection(target.appPath);
          },
        });

        return { success: true };
      } else {
        // Revert optimistic update
        const revertedApps = $apps.get().map((a) =>
          a.path === target.appPath || a.app_path === target.appPath
            ? { ...a, has_custom_icon: previousHasCustomIcon, updatedAt: Date.now() }
            : a
        );
        setApps(revertedApps);

        const errorMsg = res.error || 'Failed to inject custom icon.';
        showToast({
          title: 'Injection Failed',
          message: errorMsg,
          type: 'error',
        });
        return { success: false, error: errorMsg };
      }
    } catch (err) {
      // Revert optimistic update on exception
      const revertedApps = $apps.get().map((a) =>
        a.path === target.appPath || a.app_path === target.appPath
          ? { ...a, has_custom_icon: previousHasCustomIcon, updatedAt: Date.now() }
          : a
      );
      setApps(revertedApps);

      const errorMsg = err instanceof Error ? err.message : 'Unknown error during icon injection.';
      showToast({
        title: 'Injection Error',
        message: errorMsg,
        type: 'error',
      });
      return { success: false, error: errorMsg };
    }
  }

  /**
   * Restores an application to its factory default icon.
   */
  public static async restoreIcon(
    appPath: string,
    appName?: string,
    refresh: boolean = true
  ): Promise<{ success: boolean; error?: string }> {
    try {
      const res = await restoreIconApi(appPath, refresh);
      if (res.success || !res.error) {
        const updated = $apps.get().map((a) =>
          (a.path === appPath || a.app_path === appPath) ? { ...a, has_custom_icon: false, updatedAt: Date.now() } : a
        );
        setApps(updated);

        showToast({
          title: 'Icon Restored',
          message: `Restored ${appName || 'application'} to factory default icon.`,
          type: 'info',
        });
        return { success: true };
      } else {
        const errorMsg = res.error || 'Could not restore icon.';
        showToast({
          title: 'Restore Failed',
          message: errorMsg,
          type: 'error',
        });
        return { success: false, error: errorMsg };
      }
    } catch (err) {
      const errorMsg = err instanceof Error ? err.message : 'Unknown restore error.';
      showToast({
        title: 'Restore Error',
        message: errorMsg,
        type: 'error',
      });
      return { success: false, error: errorMsg };
    }
  }
}
