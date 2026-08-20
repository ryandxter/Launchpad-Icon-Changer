import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { motionEngine, MotionEngine } from '@/services/motionEngine';
import { calculateMagneticOffset, initMagneticElement, initAllMagneticElements } from '@/utils/magnetic';

describe('MotionEngine & Magnetic Physics', () => {
  let button: HTMLButtonElement;
  let targetDiv: HTMLDivElement;

  beforeEach(() => {
    button = document.createElement('button');
    button.className = 'btn-primary';
    button.textContent = 'Inject Icon';
    document.body.appendChild(button);

    targetDiv = document.createElement('div');
    targetDiv.id = 'scroll-target';
    document.body.appendChild(targetDiv);
  });

  afterEach(() => {
    motionEngine.destroy();
    if (button.parentNode) {
      button.parentNode.removeChild(button);
    }
    if (targetDiv.parentNode) {
      targetDiv.parentNode.removeChild(targetDiv);
    }
  });

  it('should return singleton instance of MotionEngine', () => {
    const instance1 = MotionEngine.getInstance();
    const instance2 = MotionEngine.getInstance();
    expect(instance1).toBe(instance2);
    expect(instance1).toBe(motionEngine);
  });

  it('should calculate clamped magnetic offset towards cursor center', () => {
    const mockRect = { left: 100, top: 100, width: 200, height: 50 };
    // Center is (200, 125)

    // Cursor exactly at center
    const centerOffset = calculateMagneticOffset(200, 125, mockRect, 0.2, 6);
    expect(centerOffset.x).toBe(0);
    expect(centerOffset.y).toBe(0);

    // Cursor to the right and down
    const rightOffset = calculateMagneticOffset(250, 150, mockRect, 0.2, 6);
    expect(rightOffset.x).toBeGreaterThan(0);
    expect(rightOffset.x).toBeLessThanOrEqual(6);
    expect(rightOffset.y).toBeGreaterThan(0);
    expect(rightOffset.y).toBeLessThanOrEqual(6);

    // Extreme cursor distance should clamp to maxDist (6px)
    const extremeOffset = calculateMagneticOffset(1000, 1000, mockRect, 0.2, 6);
    expect(extremeOffset.x).toBe(6);
    expect(extremeOffset.y).toBe(6);
  });

  it('should attach and clean up magnetic event listeners on single element', () => {
    const cleanup = initMagneticElement(button, { strength: 0.3, maxDist: 8 });
    expect(typeof cleanup).toBe('function');

    // Simulate mouse move
    const moveEvent = new MouseEvent('mousemove', { clientX: 150, clientY: 150 });
    button.dispatchEvent(moveEvent);
    expect(button.style.transform).toContain('translate3d');

    // Simulate mouse leave
    const leaveEvent = new MouseEvent('mouseleave');
    button.dispatchEvent(leaveEvent);
    expect(button.style.transform).toBe('translate3d(0px, 0px, 0)');

    // Cleanup should remove transform
    cleanup();
    expect(button.style.transform).toBe('');
  });

  it('should attach magnetic effect to all matching elements via initAllMagneticElements', () => {
    const cleanup = initAllMagneticElements(document, '.btn-primary');
    expect(typeof cleanup).toBe('function');

    const moveEvent = new MouseEvent('mousemove', { clientX: 120, clientY: 120 });
    button.dispatchEvent(moveEvent);
    expect(button.style.transform).toContain('translate3d');

    cleanup();
    expect(button.style.transform).toBe('');
  });

  it('should initialize motionEngine and handle scrollTo safely', () => {
    expect(motionEngine).toBeDefined();
    expect(typeof motionEngine.init).toBe('function');
    expect(typeof motionEngine.isReducedMotion()).toBe('boolean');

    motionEngine.init();
    expect(document.documentElement.style.scrollBehavior).toBe(
      motionEngine.isReducedMotion() ? 'auto' : 'smooth'
    );

    const windowScrollSpy = vi.spyOn(window, 'scrollTo').mockImplementation(() => {});
    const divScrollSpy = vi.spyOn(targetDiv, 'scrollIntoView').mockImplementation(() => {});

    // Scroll to number
    motionEngine.scrollTo(100, { offset: 20 });
    expect(windowScrollSpy).toHaveBeenCalledWith({
      top: 120,
      behavior: motionEngine.isReducedMotion() ? 'auto' : 'smooth',
    });

    // Scroll to selector string
    motionEngine.scrollTo('#scroll-target');
    expect(divScrollSpy).toHaveBeenCalledWith({
      behavior: motionEngine.isReducedMotion() ? 'auto' : 'smooth',
      block: 'start',
    });

    // Scroll to HTMLElement
    motionEngine.scrollTo(targetDiv);
    expect(divScrollSpy).toHaveBeenCalledTimes(2);

    windowScrollSpy.mockRestore();
    divScrollSpy.mockRestore();
  });

  it('should respect custom behavior when reduced motion is false', () => {
    const matchMediaSpy = vi.spyOn(window, 'matchMedia').mockImplementation((query) => ({
      matches: false,
      media: query,
      onchange: null,
      addListener: vi.fn(),
      removeListener: vi.fn(),
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
      dispatchEvent: vi.fn(),
    }));

    const windowScrollSpy = vi.spyOn(window, 'scrollTo').mockImplementation(() => {});

    motionEngine.scrollTo(200, { behavior: 'auto' });
    expect(windowScrollSpy).toHaveBeenCalledWith({
      top: 200,
      behavior: 'auto',
    });

    matchMediaSpy.mockRestore();
    windowScrollSpy.mockRestore();
  });

  it('should force behavior to auto when prefers-reduced-motion is true', () => {
    const matchMediaSpy = vi.spyOn(window, 'matchMedia').mockImplementation((query) => ({
      matches: query.includes('prefers-reduced-motion: reduce'),
      media: query,
      onchange: null,
      addListener: vi.fn(),
      removeListener: vi.fn(),
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
      dispatchEvent: vi.fn(),
    }));

    expect(motionEngine.isReducedMotion()).toBe(true);

    const windowScrollSpy = vi.spyOn(window, 'scrollTo').mockImplementation(() => {});

    motionEngine.scrollTo(300, { behavior: 'smooth' });
    expect(windowScrollSpy).toHaveBeenCalledWith({
      top: 300,
      behavior: 'auto',
    });

    matchMediaSpy.mockRestore();
    windowScrollSpy.mockRestore();
  });
});

