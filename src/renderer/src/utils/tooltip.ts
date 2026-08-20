import { mountToPortal, calculatePortalPosition } from './portal';

export interface TooltipOptions {
  placement?: 'top' | 'bottom' | 'left' | 'right';
  align?: 'start' | 'center' | 'end';
  delay?: number; // default: 150ms
  offset?: number; // default: 6px
  className?: string;
}

/**
 * Attaches a portaled Liquid Dark Glass tooltip to a trigger element.
 * Provides 150ms hover entry delay and instant 0ms dismissal.
 * Returns an unbind cleanup function.
 */
export function attachTooltip(
  trigger: HTMLElement,
  textOrGetter: string | (() => string),
  options?: TooltipOptions
): () => void {
  const delay = options?.delay ?? 150;
  let timer: ReturnType<typeof setTimeout> | null = null;
  let unmountTooltip: (() => void) | null = null;
  let activeTooltipEl: HTMLElement | null = null;

  const dismiss = () => {
    if (timer !== null) {
      clearTimeout(timer);
      timer = null;
    }
    if (unmountTooltip) {
      unmountTooltip();
      unmountTooltip = null;
    }
    if (activeTooltipEl) {
      if (activeTooltipEl.parentElement) {
        activeTooltipEl.parentElement.removeChild(activeTooltipEl);
      }
      activeTooltipEl = null;
    }
  };

  const show = () => {
    dismiss();

    timer = setTimeout(() => {
      timer = null;

      if (!document.body.contains(trigger)) {
        return;
      }

      const text = typeof textOrGetter === 'function' ? textOrGetter() : textOrGetter;
      if (!text || text.trim() === '') {
        return;
      }

      const tooltip = document.createElement('div');
      tooltip.className = `portal-tooltip fixed z-[9999] pointer-events-none px-2 py-0.5 rounded-md text-[11px] font-medium leading-tight text-zinc-100 bg-zinc-900/95 backdrop-blur-md border border-white/15 shadow-xl whitespace-nowrap transition-opacity duration-100 select-none ${
        options?.className || ''
      }`;
      tooltip.textContent = text;
      activeTooltipEl = tooltip;

      unmountTooltip = mountToPortal(tooltip);

      const triggerRect = trigger.getBoundingClientRect();
      const width = tooltip.offsetWidth || text.length * 7 + 16;
      const height = tooltip.offsetHeight || 22;

      const pos = calculatePortalPosition(triggerRect, width, height, options);
      tooltip.style.top = `${pos.top}px`;
      tooltip.style.left = `${pos.left}px`;
    }, delay);
  };

  const onKeydown = (e: KeyboardEvent) => {
    if (e.key === 'Escape') {
      dismiss();
    }
  };

  // Trigger event listeners
  trigger.addEventListener('mouseenter', show);
  trigger.addEventListener('mouseleave', dismiss);
  trigger.addEventListener('focusin', show);
  trigger.addEventListener('blur', dismiss);
  trigger.addEventListener('mousedown', dismiss);
  trigger.addEventListener('click', dismiss);

  // Global dismiss listeners
  window.addEventListener('keydown', onKeydown);
  window.addEventListener('scroll', dismiss, { capture: true, passive: true });
  window.addEventListener('resize', dismiss, { passive: true });

  return () => {
    dismiss();
    trigger.removeEventListener('mouseenter', show);
    trigger.removeEventListener('mouseleave', dismiss);
    trigger.removeEventListener('focusin', show);
    trigger.removeEventListener('blur', dismiss);
    trigger.removeEventListener('mousedown', dismiss);
    trigger.removeEventListener('click', dismiss);

    window.removeEventListener('keydown', onKeydown);
    window.removeEventListener('scroll', dismiss, { capture: true });
    window.removeEventListener('resize', dismiss);
  };
}
