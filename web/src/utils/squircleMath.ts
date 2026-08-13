/**
 * Mathematical utilities for continuous curvature Apple squircles (superellipses)
 * and macOS Dock Gaussian hover magnification.
 */

export interface Point2D {
  x: number;
  y: number;
}

/**
 * Calculates continuous perimeter points for a superellipse:
 * |x/a|^n + |y/b|^n = 1
 * For Apple HIG squircle geometry, n = 4.5.
 */
export function calculateSuperellipsePoints(
  cx: number,
  cy: number,
  r: number,
  n: number = 4.5,
  steps: number = 128
): Point2D[] {
  const points: Point2D[] = [];
  const exponent = 2 / n;

  for (let i = 0; i <= steps; i++) {
    const theta = (i * 2 * Math.PI) / steps;
    const cosT = Math.cos(theta);
    const sinT = Math.sin(theta);

    const x = cx + r * Math.sign(cosT) * Math.pow(Math.abs(cosT), exponent);
    const y = cy + r * Math.sign(sinT) * Math.pow(Math.abs(sinT), exponent);

    points.push({ x, y });
  }

  return points;
}

/**
 * Traces a continuous superellipse onto an HTML5 CanvasRenderingContext2D or Path2D.
 */
export function drawSuperellipse(
  ctx: CanvasRenderingContext2D | Path2D,
  cx: number,
  cy: number,
  r: number,
  n: number = 4.5,
  steps: number = 128
): void {
  const isPath = ctx instanceof Path2D;
  const points = calculateSuperellipsePoints(cx, cy, r, n, steps);

  if (points.length === 0) return;

  const p0 = points[0]!;
  if (isPath) {
    ctx.moveTo(p0.x, p0.y);
  } else {
    (ctx as CanvasRenderingContext2D).moveTo(p0.x, p0.y);
  }

  for (let i = 1; i < points.length; i++) {
    const p = points[i]!;
    if (isPath) {
      ctx.lineTo(p.x, p.y);
    } else {
      (ctx as CanvasRenderingContext2D).lineTo(p.x, p.y);
    }
  }

  if (isPath) {
    ctx.closePath();
  } else {
    (ctx as CanvasRenderingContext2D).closePath();
  }
}

/**
 * Computes parabolic magnification scale for Dock items based on Gaussian bell curve.
 * Returns scale factor >= 1.0 (e.g. 1.0 up to 1.5).
 */
export function computeDockItemScale(
  itemCenterX: number,
  cursorX: number,
  maxBoost: number = 0.5,
  sigma: number = 55
): number {
  const dist = itemCenterX - cursorX;
  const gaussian = Math.exp(-(dist * dist) / (2 * sigma * sigma));
  return 1 + maxBoost * gaussian;
}
