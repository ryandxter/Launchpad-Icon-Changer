/**
 * Canvas squircle and vector icon editor types.
 */

export interface GradientStop {
  offset: number; // 0.0 to 1.0
  color: string;
}

export type BackgroundType = 'solid' | 'gradient-linear' | 'gradient-radial' | 'mesh' | 'glass';

export interface CanvasState {
  size: number; // backing store 1024 or 512
  squircleCurvature: number; // 4.5 for Apple HIG superellipse
  bgType: BackgroundType;
  solidColor: string;
  gradientAngle: number; // in degrees
  gradientStops: GradientStop[];
  glassOpacity: number; // 0.0 to 1.0
  glassBlur: number;
  iconName: string; // Lucide / Phosphor icon glyph name
  iconSvgPath?: string; // Path2D SVG path data
  iconColor: string;
  iconSizeRatio: number; // 0.1 to 0.9 (relative to squircle)
  iconStrokeWidth: number;
  shadowBlur: number;
  shadowColor: string;
  shadowOffsetY: number;
  borderWidth: number;
  borderColor: string;
  sheenIntensity: number; // top highlight reflection (0.0 to 1.0)
}
