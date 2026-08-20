import { BaseComponent } from '../Common/BaseComponent';
import { $toasts, dismissToast, type ToastItem } from '@/stores/toastStore';

/**
 * ToastSystem Component
 * Renders dynamic island-inspired top-right floating glass capsule toasts
 * with auto-dismiss countdown progress bars and contextual action triggers.
 */
export class ToastSystem extends BaseComponent {
  public render(): HTMLElement {
    const container = document.createElement('div');
    container.id = 'toast-portal';
    container.className =
      'fixed top-5 right-5 z-50 flex flex-col gap-2.5 max-w-sm w-[calc(100%-2.5rem)] pointer-events-none select-none';
    container.setAttribute('aria-live', 'polite');
    container.setAttribute('aria-atomic', 'true');

    this.container = container;

    this.subscribe($toasts, (toasts) => {
      this.updateToasts(toasts);
    });

    return container;
  }

  private updateToasts(toasts: readonly ToastItem[]): void {
    if (!this.container) return;
    this.container.innerHTML = '';

    for (const toast of toasts) {
      const card = document.createElement('div');
      card.className =
        'pointer-events-auto relative overflow-hidden rounded-xl backdrop-blur-2xl bg-zinc-900/90 dark:bg-zinc-900/90 light:bg-white/95 border border-white/10 dark:border-white/10 light:border-black/10 shadow-2xl p-3.5 flex flex-col gap-2 animate-toast-enter transition-all select-none';
      card.style.boxShadow = 'var(--shadow-inset-sheen), var(--shadow-toast)';

      let iconName = 'info';
      let badgeStyle = 'bg-sky-500/15 text-sky-400 dark:text-sky-400 light:text-sky-600 border border-sky-500/20';

      switch (toast.type) {
        case 'success':
          badgeStyle = 'bg-emerald-500/15 text-emerald-400 dark:text-emerald-400 light:text-emerald-600 border border-emerald-500/20';
          iconName = 'check_circle';
          break;
        case 'error':
          badgeStyle = 'bg-red-500/15 text-red-400 dark:text-red-400 light:text-red-600 border border-red-500/20';
          iconName = 'error';
          break;
        case 'warning':
          badgeStyle = 'bg-amber-500/15 text-amber-400 dark:text-amber-400 light:text-amber-600 border border-amber-500/20';
          iconName = 'warning';
          break;
        default:
          badgeStyle = 'bg-sky-500/15 text-sky-400 dark:text-sky-400 light:text-sky-600 border border-sky-500/20';
          iconName = 'info';
      }

      const hasActions = Boolean(toast.actionLabel || toast.secondaryActionLabel);

      card.innerHTML = `
        <div class="flex items-start gap-3">
          <div class="w-7 h-7 rounded-lg flex items-center justify-center shrink-0 text-xs font-bold ${badgeStyle}">
            <span class="material-symbols-outlined text-[16px]">${iconName}</span>
          </div>
          <div class="flex-1 min-w-0 flex flex-col gap-0.5">
            ${toast.title ? `<div class="text-xs font-semibold text-zinc-100 dark:text-zinc-100 light:text-zinc-900 truncate">${this.escape(toast.title)}</div>` : ''}
            <div class="text-xs text-zinc-400 dark:text-zinc-400 light:text-zinc-600 break-words leading-relaxed">${this.escape(toast.message)}</div>
            ${
              hasActions
                ? `
              <div class="flex items-center gap-2 mt-1">
                ${
                  toast.actionLabel
                    ? `<button class="toast-action-btn px-2.5 py-1 text-xs font-semibold rounded-md bg-zinc-800 hover:bg-zinc-700 dark:bg-zinc-800 dark:hover:bg-zinc-700 light:bg-zinc-200 light:hover:bg-zinc-300 text-zinc-200 dark:text-zinc-200 light:text-zinc-800 border border-white/5 dark:border-white/5 light:border-black/5 transition-colors cursor-pointer">${this.escape(toast.actionLabel)}</button>`
                    : ''
                }
                ${
                  toast.secondaryActionLabel
                    ? `<button class="toast-secondary-btn px-2.5 py-1 text-xs font-medium rounded-md hover:bg-white/5 dark:hover:bg-white/5 light:hover:bg-black/5 text-zinc-400 dark:text-zinc-400 light:text-zinc-600 transition-colors cursor-pointer">${this.escape(toast.secondaryActionLabel)}</button>`
                    : ''
                }
              </div>`
                : ''
            }
          </div>
          <button class="toast-close-btn text-zinc-500 hover:text-zinc-200 dark:text-zinc-500 dark:hover:text-zinc-200 light:text-zinc-400 light:hover:text-zinc-800 p-1 text-xs transition-colors cursor-pointer rounded" aria-label="Dismiss notification">
            ✕
          </button>
        </div>
        ${
          toast.durationMs && toast.durationMs > 0
            ? `<div class="absolute bottom-0 left-0 right-0 h-0.5 bg-white/10 dark:bg-white/10 light:bg-black/10 overflow-hidden">
                <div class="h-full bg-white/30 dark:bg-white/30 light:bg-black/25" style="animation: progress-countdown ${toast.durationMs}ms linear forwards;"></div>
              </div>`
            : ''
        }
      `;

      const closeBtn = card.querySelector('.toast-close-btn');
      if (closeBtn) {
        closeBtn.addEventListener('click', () => dismissToast(toast.id));
      }

      if (toast.actionLabel && toast.onAction) {
        const actionBtn = card.querySelector('.toast-action-btn');
        if (actionBtn) {
          actionBtn.addEventListener('click', () => {
            if (toast.onAction) toast.onAction();
            dismissToast(toast.id);
          });
        }
      }

      if (toast.secondaryActionLabel && toast.onSecondaryAction) {
        const secondaryBtn = card.querySelector('.toast-secondary-btn');
        if (secondaryBtn) {
          secondaryBtn.addEventListener('click', () => {
            if (toast.onSecondaryAction) toast.onSecondaryAction();
            dismissToast(toast.id);
          });
        }
      }

      this.container.appendChild(card);
    }
  }

  private escape(str: string): string {
    return str
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }
}

