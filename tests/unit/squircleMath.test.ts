import { describe, it, expect } from 'vitest';
import { calculateSuperellipsePoints, computeDockItemScale } from '@/utils/squircleMath';

describe('Squircle Math & Dock Magnification Physics', () => {
  it('should calculate superellipse perimeter points with n=4.5', () => {
    const cx = 512;
    const cy = 512;
    const r = 450;
    const steps = 64;
    const points = calculateSuperellipsePoints(cx, cy, r, 4.5, steps);

    expect(points).toHaveLength(steps + 1);

    // First point (theta = 0) is at (cx + r, cy)
    const p0 = points[0]!;
    expect(Math.round(p0.x)).toBe(cx + r);
    expect(Math.round(p0.y)).toBe(cy);

    // Quarter point (theta = pi/2) is at (cx, cy + r)
    const pQuarter = points[Math.round(steps / 4)]!;
    expect(Math.round(pQuarter.x)).toBe(cx);
    expect(Math.round(pQuarter.y)).toBe(cy + r);
  });

  it('should compute parabolic Gaussian Dock magnification scale', () => {
    const itemCenterX = 200;

    // Direct hover on item center should yield max scale (1 + 0.5 = 1.5)
    const maxScale = computeDockItemScale(itemCenterX, 200, 0.5, 50);
    expect(maxScale).toBeCloseTo(1.5, 2);

    // 50px away (1 sigma) should yield scale ~ 1 + 0.5 * e^(-0.5) ≈ 1.303
    const oneSigmaScale = computeDockItemScale(itemCenterX, 250, 0.5, 50);
    expect(oneSigmaScale).toBeGreaterThan(1.25);
    expect(oneSigmaScale).toBeLessThan(1.35);

    // 500px away should return baseline ~1.0
    const farScale = computeDockItemScale(itemCenterX, 700, 0.5, 50);
    expect(farScale).toBeCloseTo(1.0, 3);
  });
});
