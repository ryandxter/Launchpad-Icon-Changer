import { $toasts, dismissToast, type ToastItem } from '@/stores/toastStore';
import { lucideSvg, Icons } from '@/utils/icons';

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
    container.className = 'fixed bottom-6 right-6 z-50 flex flex-col gap-2.5 max-w-sm w-[calc(100%-3rem)] pointer-events-none';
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
        'pointer-events-auto p-3.5 rounded-2xl backdrop-blur-2xl bg-[var(--bg-card)] border border-[var(--border-glass)] shadow-[var(--shadow-glass)] flex items-start gap-3 animate-enter-fade-up transition-spring';

      let iconHtml = '';
      let badgeBg = '';

      switch (toast.type) {
        case 'success':
          badgeBg = 'bg-emerald-500/15 text-emerald-400 border border-emerald-500/30';
          iconHtml = lucideSvg(Icons.Check, { size: 14 });
          break;
        case 'error':
          badgeBg = 'bg-rose-500/15 text-rose-400 border border-rose-500/30';
          iconHtml = lucideSvg(Icons.X, { size: 14 });
          break;
        case 'warning':
          badgeBg = 'bg-amber-500/15 text-amber-400 border border-amber-500/30';
          iconHtml = lucideSvg(Icons.AlertTriangle, { size: 14 });
          break;
        default:
          badgeBg = 'bg-purple-500/15 text-purple-400 border border-purple-500/30';
          iconHtml = lucideSvg(Icons.Info, { size: 14 });
      }

      card.innerHTML = `
        <div class="w-7 h-7 rounded-xl flex items-center justify-center shrink-0 text-xs font-bold ${badgeBg}">
          ${iconHtml}
        </div>
        <div class="flex-1 min-w-0">
          ${toast.title ? `<div class="text-xs font-semibold text-[var(--text-primary)] leading-tight mb-0.5">${this.escape(toast.title)}</div>` : ''}
          <div class="text-xs text-[var(--text-secondary)] leading-relaxed break-words">${this.escape(toast.message)}</div>
          ${
            toast.actionLabel
              ? `<button class="toast-action-btn mt-2 text-xs font-semibold text-purple-400 hover:text-purple-300 underline cursor-pointer">${this.escape(toast.actionLabel)}</button>`
              : ''
          }
        </div>
        <button class="toast-close-btn text-[var(--text-muted)] hover:text-[var(--text-primary)] p-1 text-xs transition-colors cursor-pointer" aria-label="Dismiss notification">
          ✕
        </button>
      `;

      // Bind close button
      const closeBtn = card.querySelector('.toast-close-btn');
      if (closeBtn) {
        closeBtn.addEventListener('click', () => dismissToast(toast.id));
      }

      // Bind action button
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
