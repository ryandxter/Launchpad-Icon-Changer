import Lenis from 'lenis';

/**
 * MotionEngine Service
 * Orchestrates Lenis momentum-based smooth scrolling with hardware-accelerated RAF loop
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
      console.log('♿ Reduced motion preference detected: Lenis smooth scrolling disabled.');
      return;
    }

    try {
      this.lenis = new Lenis({
        duration: 1.2,
        easing: (t: number) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
        orientation: 'vertical',
        gestureOrientation: 'vertical',
        smoothWheel: true,
        wheelMultiplier: 1.0,
        touchMultiplier: 1.5,
      });

      const raf = (time: number) => {
        this.lenis?.raf(time);
        this.rafId = requestAnimationFrame(raf);
      };

      this.rafId = requestAnimationFrame(raf);
      this.isInitialized = true;
    } catch (err) {
      console.warn('Could not initialize Lenis smooth scroll engine:', err);
    }
  }

  public scrollTo(target: string | HTMLElement | number, options?: { offset?: number; duration?: number }): void {
    if (this.lenis) {
      this.lenis.scrollTo(target, options);
    } else if (typeof window !== 'undefined') {
      if (typeof target === 'number') {
        window.scrollTo({ top: target, behavior: 'smooth' });
      } else if (typeof target === 'string') {
        const el = document.querySelector(target);
        el?.scrollIntoView({ behavior: 'smooth' });
      } else if (target instanceof HTMLElement) {
        target.scrollIntoView({ behavior: 'smooth' });
      }
    }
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
