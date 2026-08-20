import { BaseComponent } from './BaseComponent';
import { motionEngine } from '@/services/motionEngine';

/**
 * ScrollToTopButton Component (A11Y-01, D-05)
 * Floating pill helper that smoothly appears after a configurable scroll offset (default: 400px).
 * On click, smoothly scrolls the target container back to top: 0 respecting prefers-reduced-motion.
 */
export class ScrollToTopButton extends BaseComponent {
  private targetContainer: HTMLElement;
  private thresholdPx: number;
  private buttonEl: HTMLButtonElement | null = null;
  private scrollHandler: (() => void) | null = null;

  constructor(targetContainer: HTMLElement, thresholdPx = 400) {
    super();
    this.targetContainer = targetContainer;
    this.thresholdPx = thresholdPx;
  }

  public render(): HTMLElement {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className =
      'w-9 h-9 rounded-full bg-zinc-900/90 hover:bg-zinc-800 text-zinc-300 hover:text-white border border-white/15 backdrop-blur-xl shadow-lg flex items-center justify-center transition-all duration-200 cursor-pointer app-no-drag fixed bottom-6 right-8 z-30 opacity-0 scale-90 pointer-events-none translate-y-2';
    btn.setAttribute('tabindex', '0');
    btn.setAttribute('aria-label', 'Scroll to top of view');
    btn.setAttribute('title', 'Scroll to top');
    btn.innerHTML = '<span class="material-symbols-outlined text-[20px]">arrow_upward</span>';

    this.buttonEl = btn;

    this.addEventListener(btn, 'click', (e) => {
      e.stopPropagation();
      this.scrollToTop();
    });

    // Throttled scroll listener on targetContainer
    let ticking = false;
    this.scrollHandler = () => {
      if (!ticking) {
        window.requestAnimationFrame(() => {
          this.checkScrollVisibility();
          ticking = false;
        });
        ticking = true;
      }
    };

    this.addEventListener(this.targetContainer, 'scroll', this.scrollHandler);

    this.container = btn;
    return btn;
  }

  public scrollToTop(): void {
    const behavior: ScrollBehavior = motionEngine.isReducedMotion() ? 'auto' : 'smooth';
    this.targetContainer.scrollTo({
      top: 0,
      behavior,
    });
  }

  private checkScrollVisibility(): void {
    if (!this.buttonEl) return;
    if (this.targetContainer.scrollTop > this.thresholdPx) {
      this.buttonEl.classList.remove('opacity-0', 'scale-90', 'pointer-events-none', 'translate-y-2');
      this.buttonEl.classList.add('opacity-100', 'scale-100', 'pointer-events-auto', 'translate-y-0');
    } else {
      this.buttonEl.classList.remove('opacity-100', 'scale-100', 'pointer-events-auto', 'translate-y-0');
      this.buttonEl.classList.add('opacity-0', 'scale-90', 'pointer-events-none', 'translate-y-2');
    }
  }

  public getButtonElement(): HTMLButtonElement | null {
    return this.buttonEl;
  }

  public override destroy(): void {
    this.buttonEl = null;
    this.scrollHandler = null;
    super.destroy();
  }
}
