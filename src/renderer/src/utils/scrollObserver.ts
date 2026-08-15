/**
 * GPU-Safe Staggered Viewport Entrance Observer.
 * Animates elements entering the viewport with progressive delay and zero layout shift.
 */

export interface StaggerObserverOptions {
  cardSelector?: string;
  staggerIntervalMs?: number;
  threshold?: number;
  rootMargin?: string;
  batchSize?: number;
}

export function observeStaggeredCards(
  container: HTMLElement | Document = document,
  options: StaggerObserverOptions = {}
): IntersectionObserver | null {
  if (typeof window === 'undefined' || !('IntersectionObserver' in window)) {
    return null;
  }

  const {
    cardSelector = '.app-card, .gallery-card, .doppel-card',
    staggerIntervalMs = 35,
    threshold = 0.05,
    rootMargin = '50px 0px',
    batchSize = 16,
  } = options;

  let batchCounter = 0;

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          const target = entry.target as HTMLElement;
          const delay = (batchCounter % batchSize) * staggerIntervalMs;
          batchCounter++;

          target.style.animationDelay = `${delay}ms`;
          target.classList.add('animate-enter-fade-up');

          // Unobserve once animated to free GPU resources
          observer.unobserve(target);
        }
      });
    },
    { threshold, rootMargin }
  );

  const elements = container.querySelectorAll<HTMLElement>(cardSelector);
  elements.forEach((el) => {
    // Add GPU containment
    el.style.contain = 'paint';
    observer.observe(el);
  });

  return observer;
}
