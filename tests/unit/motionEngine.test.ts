import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import { motionEngine } from '@/services/motionEngine';
import { calculateMagneticOffset, initMagneticElement } from '@/utils/magnetic';

describe('MotionEngine & Magnetic Physics', () => {
  let button: HTMLButtonElement;

  beforeEach(() => {
    button = document.createElement('button');
    button.className = 'btn-primary';
    button.textContent = 'Inject Icon';
    document.body.appendChild(button);
  });

  afterEach(() => {
    motionEngine.destroy();
    if (button.parentNode) {
      button.parentNode.removeChild(button);
    }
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

  it('should attach and clean up magnetic event listeners on element', () => {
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

  it('should initialize motionEngine instance safely', () => {
    expect(motionEngine).toBeDefined();
    expect(typeof motionEngine.init).toBe('function');
    expect(typeof motionEngine.isReducedMotion()).toBe('boolean');
    motionEngine.init();
  });
});
