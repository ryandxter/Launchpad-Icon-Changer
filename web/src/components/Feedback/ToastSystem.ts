import { $toasts, dismissToast, type ToastItem } from '@/stores/toastStore';

/**
 * ToastSystem Component
 * Subscribes to $toasts and renders liquid glass toast notification cards in bottom-right portal.
 */
export class ToastSystem {
  private portal: HTMLElement | null = null;
  private unsub: (() => void) | null = null;

  public render(): HTMLElement {
    const container = document.createElement('div');
    container.id = 'toast-portal';
    container.className = 'fixed bottom-6 right-6 z-50 flex flex-col gap-2.5 max-w-sm w-[calc(100%-3rem)] pointer-events-none select-none';
    container.setAttribute('aria-live', 'polite');
    container.setAttribute('aria-atomic', 'true');

    this.portal = container;

    this.unsub = $toasts.subscribe((toasts) => {
      this.updateToasts(toasts);
    });

    return container;
  }

  private updateToasts(toasts: readonly ToastItem[]): void {
    if (!this.portal) return;
    this.portal.innerHTML = '';

    for (const toast of toasts) {
      const card = document.createElement('div');
      card.className =
        'pointer-events-auto p-3.5 rounded-xl backdrop-blur-2xl bg-surface-container-lowest/95 border border-glass-border shadow-xl flex items-start gap-3 animate-enter-scale transition-all';

      let iconName = 'info';
      let badgeBg = 'bg-primary-container text-on-primary-container';

      switch (toast.type) {
        case 'success':
          badgeBg = 'bg-primary-container text-on-primary-container';
          iconName = 'check_circle';
          break;
        case 'error':
          badgeBg = 'bg-error-container text-on-error-container';
          iconName = 'error';
          break;
        case 'warning':
          badgeBg = 'bg-secondary-container text-on-secondary-container';
          iconName = 'warning';
          break;
        default:
          badgeBg = 'bg-primary-container text-on-primary-container';
          iconName = 'info';
      }

      card.innerHTML = `
        <div class="w-7 h-7 rounded-lg flex items-center justify-center shrink-0 text-xs font-bold ${badgeBg}">
          <span class="material-symbols-outlined text-[16px]">${iconName}</span>
        </div>
        <div class="flex-1 min-w-0">
          ${toast.title ? `<div class="text-xs font-semibold text-on-surface leading-tight mb-0.5">${this.escape(toast.title)}</div>` : ''}
          <div class="text-xs text-on-surface-variant leading-relaxed break-words">${this.escape(toast.message)}</div>
          ${
            toast.actionLabel
              ? `<button class="toast-action-btn mt-2 text-xs font-semibold text-primary hover:underline cursor-pointer">${this.escape(toast.actionLabel)}</button>`
              : ''
          }
        </div>
        <button class="toast-close-btn text-outline hover:text-on-surface p-1 text-xs transition-colors cursor-pointer" aria-label="Dismiss notification">
          ✕
        </button>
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

      this.portal.appendChild(card);
    }
  }

  private escape(str: string): string {
    return str
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  public mount(target: HTMLElement = document.body): void {
    if (!this.portal) {
      this.render();
    }
    if (this.portal && !target.contains(this.portal)) {
      target.appendChild(this.portal);
    }
  }

  public destroy(): void {
    if (this.unsub) {
      this.unsub();
      this.unsub = null;
    }
    if (this.portal && this.portal.parentNode) {
      this.portal.parentNode.removeChild(this.portal);
      this.portal = null;
    }
  }
}
