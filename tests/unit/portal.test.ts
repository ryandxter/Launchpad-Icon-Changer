import { describe, it, expect, beforeEach } from 'vitest';
import {
  getPortalRoot,
  mountToPortal,
  calculatePortalPosition,
} from '@/utils/portal';

describe('Portal Manager & Collision Engine', () => {
  beforeEach(() => {
    document.body.innerHTML = '';
  });

  describe('getPortalRoot', () => {
    it('should create #portal-root singleton attached to document.body', () => {
      expect(document.getElementById('portal-root')).toBeNull();

      const root = getPortalRoot();
      expect(root).not.toBeNull();
      expect(root.id).toBe('portal-root');
      expect(document.body.contains(root)).toBe(true);
      expect(root.classList.contains('fixed')).toBe(true);
      expect(root.classList.contains('z-[9999]')).toBe(true);
      expect(root.classList.contains('pointer-events-none')).toBe(true);
    });

    it('should reuse existing #portal-root instance', () => {
      const root1 = getPortalRoot();
      const root2 = getPortalRoot();
      expect(root1).toBe(root2);
      expect(document.querySelectorAll('#portal-root').length).toBe(1);
    });

    it('should recreate #portal-root if removed from DOM', () => {
      const root1 = getPortalRoot();
      root1.remove();
      expect(document.getElementById('portal-root')).toBeNull();

      const root2 = getPortalRoot();
      expect(root2).not.toBeNull();
      expect(document.body.contains(root2)).toBe(true);
    });
  });

  describe('mountToPortal', () => {
    it('should mount element into #portal-root and return unmount callback', () => {
      const el = document.createElement('div');
      el.textContent = 'Portaled Content';

      const unmount = mountToPortal(el, { zIndex: 10000, id: 'test-portaled-el' });
      const root = getPortalRoot();

      expect(root.contains(el)).toBe(true);
      expect(el.style.zIndex).toBe('10000');
      expect(el.id).toBe('test-portaled-el');

      unmount();
      expect(root.contains(el)).toBe(false);

      // Multiple unmount calls should be safe
      expect(() => unmount()).not.toThrow();
    });
  });

  describe('calculatePortalPosition', () => {
    const defaultWindowWidth = 1024;
    const defaultWindowHeight = 768;

    beforeEach(() => {
      Object.defineProperty(window, 'innerWidth', { writable: true, configurable: true, value: defaultWindowWidth });
      Object.defineProperty(window, 'innerHeight', { writable: true, configurable: true, value: defaultWindowHeight });
    });

    it('should position at top when adequate space above exists', () => {
      const triggerRect = {
        top: 200,
        bottom: 240,
        left: 300,
        right: 380,
        width: 80,
        height: 40,
      } as DOMRect;

      const pos = calculatePortalPosition(triggerRect, 100, 30, { placement: 'top', offset: 6 });
      expect(pos.placement).toBe('top');
      // top = triggerRect.top - height - offset = 200 - 30 - 6 = 164
      expect(pos.top).toBe(164);
      // center align = 300 + (80 - 100) / 2 = 290
      expect(pos.left).toBe(290);
    });

    it('should auto-flip to bottom when top clearance is below flipThresholdTop (60px)', () => {
      const triggerRect = {
        top: 40,
        bottom: 80,
        left: 300,
        right: 380,
        width: 80,
        height: 40,
      } as DOMRect;

      const pos = calculatePortalPosition(triggerRect, 100, 30, {
        placement: 'top',
        offset: 6,
        flipThresholdTop: 60,
      });

      expect(pos.placement).toBe('bottom');
      // top = triggerRect.bottom + offset = 80 + 6 = 86
      expect(pos.top).toBe(86);
      expect(pos.left).toBe(290);
    });

    it('should auto-flip to top when bottom clearance is insufficient', () => {
      const triggerRect = {
        top: 730,
        bottom: 760,
        left: 300,
        right: 380,
        width: 80,
        height: 30,
      } as DOMRect;

      const pos = calculatePortalPosition(triggerRect, 100, 30, {
        placement: 'bottom',
        offset: 6,
        margin: 8,
      });

      expect(pos.placement).toBe('top');
      // top = triggerRect.top - height - offset = 730 - 30 - 6 = 694
      expect(pos.top).toBe(694);
    });

    it('should calculate left and right placements with vertical centering', () => {
      const triggerRect = {
        top: 200,
        bottom: 240,
        left: 300,
        right: 380,
        width: 80,
        height: 40,
      } as DOMRect;

      const leftPos = calculatePortalPosition(triggerRect, 50, 20, { placement: 'left', offset: 10 });
      expect(leftPos.placement).toBe('left');
      expect(leftPos.left).toBe(300 - 50 - 10); // 240
      expect(leftPos.top).toBe(200 + (40 - 20) / 2); // 210

      const rightPos = calculatePortalPosition(triggerRect, 50, 20, { placement: 'right', offset: 10 });
      expect(rightPos.placement).toBe('right');
      expect(rightPos.left).toBe(380 + 10); // 390
      expect(rightPos.top).toBe(210);
    });

    it('should support start and end horizontal alignment', () => {
      const triggerRect = {
        top: 200,
        bottom: 240,
        left: 300,
        right: 380,
        width: 80,
        height: 40,
      } as DOMRect;

      const startPos = calculatePortalPosition(triggerRect, 100, 30, { align: 'start' });
      expect(startPos.left).toBe(300);

      const endPos = calculatePortalPosition(triggerRect, 100, 30, { align: 'end' });
      expect(endPos.left).toBe(380 - 100); // 280
    });

    it('should right-align when trigger is within flipThresholdRight (120px) from screen edge', () => {
      const triggerRect = {
        top: 200,
        bottom: 240,
        left: 950,
        right: 1010,
        width: 60,
        height: 40,
      } as DOMRect;

      const pos = calculatePortalPosition(triggerRect, 100, 30, {
        align: 'center',
        flipThresholdRight: 120,
        margin: 8,
      });

      // triggerRect.right - elementWidth = 1010 - 100 = 910
      expect(pos.left).toBe(910);
    });

    it('should clamp coordinates within viewport margins', () => {
      // Trigger far off-screen left/top
      const triggerRectOff = {
        top: -50,
        bottom: -20,
        left: -50,
        right: -10,
        width: 40,
        height: 30,
      } as DOMRect;

      const pos = calculatePortalPosition(triggerRectOff, 100, 30, { margin: 8 });
      expect(pos.left).toBe(8);
      expect(pos.top).toBe(8);
    });
  });
});
