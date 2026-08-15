/**
 * MotionEngine Service
 * Orchestrates hardware-accelerated smooth scrolling, magnetic physics coordination,
 * and automatic prefers-reduced-motion accessibility compliance without hijacking native wheel events.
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

    if (this.isReducedMotion()) {
      console.log('♿ Reduced motion preference detected: kinetic animations minimized.');
      return;
    }

    // Set document root scroll behavior
    if (typeof document !== 'undefined' && document.documentElement) {
      document.documentElement.style.scrollBehavior = 'smooth';
    }

    this.isInitialized = true;
  }

  public scrollTo(target: string | HTMLElement | number, options?: { offset?: number; duration?: number }): void {
    if (typeof window === 'undefined') return;

    if (typeof target === 'number') {
      window.scrollTo({
        top: target + (options?.offset || 0),
        behavior: this.isReducedMotion() ? 'auto' : 'smooth',
      });
    } else if (typeof target === 'string') {
      const el = document.querySelector(target);
      if (el) {
        el.scrollIntoView({
          behavior: this.isReducedMotion() ? 'auto' : 'smooth',
          block: 'start',
        });
      }
    } else if (target instanceof HTMLElement) {
      target.scrollIntoView({
        behavior: this.isReducedMotion() ? 'auto' : 'smooth',
        block: 'start',
      });
    }
  }

  public destroy(): void {
    this.isInitialized = false;
  }
}

export const motionEngine = MotionEngine.getInstance();
