import Lenis from 'lenis';

/**
 * MotionEngine Service
 * Orchestrates Lenis smooth momentum scrolling, kinetic physics,
 * and automatic prefers-reduced-motion accessibility compliance.
 */
export class MotionEngine {
  private static instance: MotionEngine | null = null;
  private lenis: Lenis | null = null;
  private rafId: number | null = null;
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
      console.log('♿ Reduced motion detected: Lenis smooth scroll disabled.');
      if (typeof document !== 'undefined' && document.documentElement) {
        document.documentElement.style.scrollBehavior = 'auto';
      }
      this.isInitialized = true;
      return;
    }

    try {
      this.lenis = new Lenis({
        duration: 1.1,
        easing: (t: number) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
        smoothWheel: true,
        wheelMultiplier: 0.95,
        touchMultiplier: 1.2,
      });

      const raf = (time: number) => {
        this.lenis?.raf(time);
        this.rafId = requestAnimationFrame(raf);
      };

      this.rafId = requestAnimationFrame(raf);
    } catch (err) {
      console.warn('Could not initialize Lenis smooth scrolling:', err);
    }

    this.isInitialized = true;
  }

  public scrollTo(target: string | HTMLElement | number, options?: { offset?: number; duration?: number }): void {
    if (typeof window === 'undefined') return;

    if (!this.lenis || this.isReducedMotion()) {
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
      return;
    }

    this.lenis.scrollTo(target, {
      offset: options?.offset ?? 0,
      duration: options?.duration ?? 1.1,
    });
  }

  public destroy(): void {
    if (this.rafId !== null) {
      cancelAnimationFrame(this.rafId);
      this.rafId = null;
    }
    if (this.lenis) {
      this.lenis.destroy();
      this.lenis = null;
    }
    this.isInitialized = false;
  }
}

export const motionEngine = MotionEngine.getInstance();

