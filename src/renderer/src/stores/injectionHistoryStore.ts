import { atom } from 'nanostores';
import { restoreIconApi } from '@/api/injectApi';
import { $apps, setApps } from '@/stores/appStore';
import { showToast } from '@/stores/toastStore';
import type { InjectionHistoryEntry } from '@/types/app';

export const $injectionHistory = atom<InjectionHistoryEntry[]>([]);

export function recordInjection(entry: Omit<InjectionHistoryEntry, 'id' | 'injectedAt'>): void {
  const newEntry: InjectionHistoryEntry = {
    ...entry,
    id: `inj-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    injectedAt: Date.now(),
  };
  const current = $injectionHistory.get();
  $injectionHistory.set([newEntry, ...current.slice(0, 49)]); // Retain last 50 entries
}

export function clearInjectionHistory(): void {
  $injectionHistory.set([]);
}

export async function undoInjection(appPath: string): Promise<boolean> {
  try {
    const res = await restoreIconApi(appPath, true);
    if (res.success || !res.error) {
      const updated = $apps.get().map((a) =>
        (a.path === appPath || a.app_path === appPath) ? { ...a, has_custom_icon: false } : a
      );
      setApps(updated);
      showToast({
        title: 'Undo Successful',
        message: 'Restored original icon.',
        type: 'info',
      });
      return true;
    } else {
      showToast({
        title: 'Undo Failed',
        message: res.error || 'Could not restore original icon.',
        type: 'error',
      });
    }
  } catch (err) {
    showToast({
      title: 'Undo Failed',
      message: err instanceof Error ? err.message : 'Could not restore icon.',
      type: 'error',
    });
  }
  return false;
}
