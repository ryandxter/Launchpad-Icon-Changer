# Phase 3 Technical Research: Kinetic Motion & Lenis Smooth Scrolling Engine

**Phase:** 03-kinetic-motion-lenis-smooth-scrolling-engine  
**Requirements Covered:** `MOTN-01`, `MOTN-02`, `MOTN-03`

---

## 1. Lenis Smooth Scrolling Engine Architecture

`lenis` (installed in `package.json`) provides a smooth, momentum-based scrolling controller.

```typescript
import Lenis from 'lenis';

export class MotionEngine {
  private lenis: Lenis | null = null;
  private rafId: number | null = null;

  public init(): void {
    if (this.isReducedMotion()) return;

    this.lenis = new Lenis({
      duration: 1.2,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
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
  }

  private isReducedMotion(): boolean {
    return typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  }
}
```

---

## 2. Magnetic Button Physics

Magnetic elements subtly displace their center towards the pointer on mouse movement:

```typescript
export function initMagneticElement(el: HTMLElement, strength = 0.25, maxDist = 8): () => void {
  const onMouseMove = (e: MouseEvent) => {
    const rect = el.getBoundingClientRect();
    const centerX = rect.left + rect.width / 2;
    const centerY = rect.top + rect.height / 2;
    const dx = (e.clientX - centerX) * strength;
    const dy = (e.clientY - centerY) * strength;

    const clampedX = Math.max(-maxDist, Math.min(maxDist, dx));
    const clampedY = Math.max(-maxDist, Math.min(maxDist, dy));

    el.style.transform = `translate3d(${clampedX}px, ${clampedY}px, 0)`;
  };

  const onMouseLeave = () => {
    el.style.transform = 'translate3d(0px, 0px, 0)';
  };

  el.addEventListener('mousemove', onMouseMove);
  el.addEventListener('mouseleave', onMouseLeave);

  return () => {
    el.removeEventListener('mousemove', onMouseMove);
    el.removeEventListener('mouseleave', onMouseLeave);
  };
}
```

---

## 3. Staggered Viewport Entrance Observer

```typescript
export function observeStaggeredCards(container: HTMLElement, cardSelector: string): void {
  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry, i) => {
      if (entry.isIntersecting) {
        const el = entry.target as HTMLElement;
        el.style.animationDelay = `${(i % 12) * 45}ms`;
        el.classList.add('animate-enter-fade-up');
        observer.unobserve(el);
      }
    });
  }, { threshold: 0.1 });

  const cards = container.querySelectorAll(cardSelector);
  cards.forEach((card) => observer.observe(card));
}
```

---

## 4. Verification Plan
- Unit tests in `tests/unit/motionEngine.test.ts` (testing reduced motion detection, magnetic math clamping, observer registration).
- Vite build verification (`npm run build`).
- Full pytest verification (`pytest`).
