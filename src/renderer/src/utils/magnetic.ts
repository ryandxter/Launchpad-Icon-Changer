/**
 * Magnetic button hover physics.
 * Calculates cursor displacement towards element center with spring recovery.
 */

export interface MagneticOptions {
  strength?: number; // 0.1 to 0.5 (default 0.20)
  maxDist?: number; // max pixel displacement (default 6px)
}

export function calculateMagneticOffset(
  clientX: number,
  clientY: number,
  rect: DOMRect | { left: number; top: number; width: number; height: number },
  strength: number = 0.20,
  maxDist: number = 6
): { x: number; y: number } {
  const centerX = rect.left + rect.width / 2;
  const centerY = rect.top + rect.height / 2;

  const rawDx = (clientX - centerX) * strength;
  const rawDy = (clientY - centerY) * strength;

  const clampedX = Math.max(-maxDist, Math.min(maxDist, rawDx));
  const clampedY = Math.max(-maxDist, Math.min(maxDist, rawDy));

  return { x: clampedX, y: clampedY };
}

export function initMagneticElement(el: HTMLElement, options: MagneticOptions = {}): () => void {
  const { strength = 0.20, maxDist = 6 } = options;

  const onMouseMove = (e: MouseEvent) => {
    const rect = el.getBoundingClientRect();
    const { x, y } = calculateMagneticOffset(e.clientX, e.clientY, rect, strength, maxDist);
    el.style.transform = `translate3d(${x.toFixed(2)}px, ${y.toFixed(2)}px, 0)`;
  };

  const onMouseLeave = () => {
    el.style.transform = 'translate3d(0px, 0px, 0)';
  };

  el.addEventListener('mousemove', onMouseMove);
  el.addEventListener('mouseleave', onMouseLeave);

  return () => {
    el.removeEventListener('mousemove', onMouseMove);
    el.removeEventListener('mouseleave', onMouseLeave);
    el.style.transform = '';
  };
}

export function initAllMagneticElements(
  container: HTMLElement | Document = document,
  selector: string = '.btn-primary, .doppel-pill, #nav-theme-toggle, #nav-refresh-dock, #nav-shutdown-btn'
): () => void {
  const elements = container.querySelectorAll<HTMLElement>(selector);
  const cleanups: Array<() => void> = [];

  elements.forEach((el) => {
    cleanups.push(initMagneticElement(el));
  });

  return () => {
    cleanups.forEach((cleanup) => cleanup());
  };
}

