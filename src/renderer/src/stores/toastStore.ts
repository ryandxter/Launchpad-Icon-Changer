import { atom } from 'nanostores';

export type ToastType = 'info' | 'success' | 'warning' | 'error';

export interface ToastItem {
  id: string;
  type: ToastType;
  message: string;
  title?: string;
  durationMs?: number;
  timestamp: number;
  actionLabel?: string;
  onAction?: () => void;
  secondaryActionLabel?: string;
  onSecondaryAction?: () => void;
}

export const $toasts = atom<ToastItem[]>([]);

let toastIdCounter = 0;

/**
 * Dispatches a reactive toast notification to the screen.
 */
export function showToast(
  options:
    | string
    | {
        type?: ToastType;
        message: string;
        title?: string;
        durationMs?: number;
        actionLabel?: string;
        onAction?: () => void;
        secondaryActionLabel?: string;
        onSecondaryAction?: () => void;
      }
): string {
  const id = `toast-${Date.now()}-${++toastIdCounter}`;

  let item: ToastItem;
  if (typeof options === 'string') {
    item = {
      id,
      type: 'info',
      message: options,
      durationMs: 4000,
      timestamp: Date.now(),
    };
  } else {
    item = {
      id,
      type: options.type || 'info',
      message: options.message,
      title: options.title,
      durationMs: options.durationMs !== undefined ? options.durationMs : 4000,
      actionLabel: options.actionLabel,
      onAction: options.onAction,
      secondaryActionLabel: options.secondaryActionLabel,
      onSecondaryAction: options.onSecondaryAction,
      timestamp: Date.now(),
    };
  }

  $toasts.set([...$toasts.get(), item]);

  if (item.durationMs && item.durationMs > 0) {
    setTimeout(() => {
      dismissToast(id);
    }, item.durationMs);
  }

  return id;
}

/**
 * Dismisses a single toast by ID.
 */
export function dismissToast(id: string): void {
  $toasts.set($toasts.get().filter((t) => t.id !== id));
}

/**
 * Clears all active toasts.
 */
export function clearAllToasts(): void {
  $toasts.set([]);
}

