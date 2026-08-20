import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { ToastSystem } from '@/components/Feedback/ToastSystem';
import { BaseComponent } from '@/components/Common/BaseComponent';
import { showToast, clearAllToasts, $toasts } from '@/stores/toastStore';

describe('ToastSystem Component', () => {
  let toastSystem: ToastSystem | null = null;
  let root: HTMLElement;

  beforeEach(() => {
    clearAllToasts();
    root = document.createElement('div');
    root.id = 'test-root';
    document.body.appendChild(root);
  });

  afterEach(() => {
    if (toastSystem) {
      toastSystem.destroy();
      toastSystem = null;
    }
    clearAllToasts();
    if (root.parentNode) {
      root.parentNode.removeChild(root);
    }
  });

  it('should extend BaseComponent', () => {
    toastSystem = new ToastSystem();
    expect(toastSystem).toBeInstanceOf(BaseComponent);
  });

  it('should render portal with top-right floating island position', () => {
    toastSystem = new ToastSystem();
    const el = toastSystem.render();

    expect(el.id).toBe('toast-portal');
    expect(el.className).toContain('fixed top-5 right-5');
    expect(el.getAttribute('aria-live')).toBe('polite');
  });

  it('should reactively render glass capsule cards on toast dispatch', () => {
    toastSystem = new ToastSystem();
    toastSystem.mount(root);

    showToast({
      title: 'Icon Applied',
      message: 'Xcode custom icon successfully injected.',
      type: 'success',
      durationMs: 4000,
    });

    const portal = root.querySelector('#toast-portal');
    expect(portal).not.toBeNull();

    const toastCards = portal?.querySelectorAll('.pointer-events-auto');
    expect(toastCards?.length).toBe(1);

    const titleEl = portal?.querySelector('.font-semibold');
    expect(titleEl?.textContent).toBe('Icon Applied');

    const msgEl = portal?.querySelector('.text-zinc-400, .dark\\:text-zinc-400');
    expect(msgEl?.textContent).toBe('Xcode custom icon successfully injected.');

    // Progress bar check
    const progressEl = portal?.querySelector('.h-full');
    expect(progressEl).not.toBeNull();
  });

  it('should trigger primary and secondary action callbacks and dismiss toast', () => {
    toastSystem = new ToastSystem();
    toastSystem.mount(root);

    const onPrimaryAction = vi.fn();
    const onSecondaryAction = vi.fn();

    showToast({
      title: 'Rollback Available',
      message: 'Previous icon state preserved.',
      type: 'warning',
      actionLabel: 'Rollback',
      onAction: onPrimaryAction,
      secondaryActionLabel: 'Dismiss All',
      onSecondaryAction: onSecondaryAction,
    });

    const primaryBtn = root.querySelector('.toast-action-btn') as HTMLButtonElement;
    expect(primaryBtn).not.toBeNull();
    expect(primaryBtn.textContent).toBe('Rollback');

    primaryBtn.click();
    expect(onPrimaryAction).toHaveBeenCalledOnce();
    expect($toasts.get().length).toBe(0);

    // Test secondary action
    showToast({
      message: 'Secondary action test',
      type: 'info',
      secondaryActionLabel: 'Reveal in Finder',
      onSecondaryAction: onSecondaryAction,
    });

    const secondaryBtn = root.querySelector('.toast-secondary-btn') as HTMLButtonElement;
    expect(secondaryBtn).not.toBeNull();
    expect(secondaryBtn.textContent).toBe('Reveal in Finder');

    secondaryBtn.click();
    expect(onSecondaryAction).toHaveBeenCalledOnce();
    expect($toasts.get().length).toBe(0);
  });

  it('should dismiss toast on close button click', () => {
    toastSystem = new ToastSystem();
    toastSystem.mount(root);

    showToast('Dismiss me');
    expect($toasts.get().length).toBe(1);

    const closeBtn = root.querySelector('.toast-close-btn') as HTMLButtonElement;
    expect(closeBtn).not.toBeNull();

    closeBtn.click();
    expect($toasts.get().length).toBe(0);
  });

  it('should clean up subscriptions and portal on destroy()', () => {
    toastSystem = new ToastSystem();
    toastSystem.mount(root);

    expect(root.querySelector('#toast-portal')).not.toBeNull();

    toastSystem.destroy();
    expect(root.querySelector('#toast-portal')).toBeNull();

    // Adding toasts after destroy should not throw
    showToast('After destroy');
    expect($toasts.get().length).toBe(1);
  });
});
