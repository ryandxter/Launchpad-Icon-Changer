/**
 * MotionEngine Service
 * Orchestrates native smooth momentum scrolling and automatic
 * prefers-reduced-motion accessibility compliance.
 */
export class MotionEngine {
  private static instance: MotionEngine | null = null;
  private isInitialized = false;

  public static getInstance(): MotionEngine {
    if (!MotionEngine.instance) {
      MotionEngine.instance = new MotionEngine();
    }
    return MotionEngine.instance;
  }

  public isReducedMotion(): boolean {
    if (typeof window === 'undefined' || !window.matchMedia) {
      return false;
    }
    return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  }

  public init(): void {
    if (this.isInitialized || typeof window === 'undefined') return;

    if (typeof document !== 'undefined' && document.documentElement) {
      document.documentElement.style.scrollBehavior = this.isReducedMotion() ? 'auto' : 'smooth';
    }

    this.isInitialized = true;
  }

  public scrollTo(
    target: string | HTMLElement | number,
    options?: { offset?: number; behavior?: ScrollBehavior }
  ): void {
    if (typeof window === 'undefined') return;

    const behavior: ScrollBehavior = this.isReducedMotion() ? 'auto' : options?.behavior ?? 'smooth';

    if (typeof target === 'number') {
      window.scrollTo({
        top: target + (options?.offset || 0),
        behavior,
      });
    } else if (typeof target === 'string') {
      const el = document.querySelector(target);
      if (el) {
        el.scrollIntoView({
          behavior,
          block: 'start',
        });
      }
    } else if (target instanceof HTMLElement) {
      target.scrollIntoView({
        behavior,
        block: 'start',
      });
    }
  }

  public destroy(): void {
    this.isInitialized = false;
  }
}

export const motionEngine = MotionEngine.getInstance();
