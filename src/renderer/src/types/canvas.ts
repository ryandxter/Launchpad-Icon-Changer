/**
 * Canvas squircle and vector icon editor types.
 */

export interface GradientStop {
  offset: number; // 0.0 to 1.0
  color: string; // Hex or RGBA string
}

export type BackgroundType = 'solid' | 'gradient-linear' | 'gradient-radial' | 'mesh' | 'glass' | 'image';

export interface CanvasState {
  size: number; // backing store 1024
  squircleCurvature: number; // 4.5 for Apple HIG superellipse
  bgType: BackgroundType;
  solidColor: string;
  gradientAngle: number; // in degrees (0 to 360)
  gradientStops: GradientStop[];
  activeStopIndex: number; // Index of currently selected stop in toolbar
  glassOpacity: number; // 0.0 to 1.0
  glassBlur: number;
  iconName: string; // Lucide / Phosphor icon glyph name
  iconSvgPath?: string; // Path2D SVG path data
  iconColor: string;
  iconSizeRatio: number; // 0.20 to 0.90 (relative to squircle)
  iconStrokeWidth: number; // 1 to 8 px
  iconOffsetX: number; // -100 to 100 px
  iconOffsetY: number; // -100 to 100 px
  shadowBlur: number; // 0 to 50 px
  shadowColor: string;
  shadowOffsetY: number; // 0 to 40 px
  borderWidth: number; // 0 to 10 px
  borderColor: string;
  sheenIntensity: number; // top highlight reflection (0.0 to 1.0)
  customImageElement?: HTMLImageElement | null;
  customImageUrl?: string | null;
  imageScale: number; // 0.2 to 2.0 (default 1.0)
  imageOffsetX: number; // -100 to 100 px (default 0)
  imageOffsetY: number; // -100 to 100 px (default 0)
  imageBgFill: string; // 'transparent' or color string
}
