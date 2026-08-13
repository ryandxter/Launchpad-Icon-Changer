import { atom } from 'nanostores';
import type { CanvasState, BackgroundType, GradientStop } from '@/types/canvas';

export const DEFAULT_CANVAS_STATE: CanvasState = {
  size: 1024,
  squircleCurvature: 4.5,
  bgType: 'gradient-linear',
  solidColor: '#1E293B',
  gradientAngle: 135,
  gradientStops: [
    { offset: 0, color: '#8B5CF6' },
    { offset: 1, color: '#06B6D4' },
  ],
  glassOpacity: 0.85,
  glassBlur: 20,
  iconName: 'sparkles',
  iconSvgPath:
    'M9.937 15.5A2 2 0 0 0 8.5 14.063l-6.135-1.582a.5.5 0 0 1 0-.962L8.5 9.936A2 2 0 0 0 9.937 8.5l1.582-6.135a.5.5 0 0 1 .963 0L14.063 8.5A2 2 0 0 0 15.5 9.937l6.135 1.581a.5.5 0 0 1 0 .964L15.5 14.063a2 2 0 0 0-1.437 1.437l-1.582 6.135a.5.5 0 0 1-.963 0z',
  iconColor: '#FFFFFF',
  iconSizeRatio: 0.48,
  iconStrokeWidth: 2,
  shadowBlur: 24,
  shadowColor: 'rgba(0, 0, 0, 0.45)',
  shadowOffsetY: 12,
  borderWidth: 1.5,
  borderColor: 'rgba(255, 255, 255, 0.25)',
  sheenIntensity: 0.4,
};

export const $canvasState = atom<CanvasState>({ ...DEFAULT_CANVAS_STATE });

export function updateCanvasState(partial: Partial<CanvasState>): void {
  $canvasState.set({
    ...$canvasState.get(),
    ...partial,
  });
}

export function setBgType(bgType: BackgroundType): void {
  updateCanvasState({ bgType });
}

export function setSolidColor(solidColor: string): void {
  updateCanvasState({ solidColor });
}

export function setGradient(gradientAngle: number, gradientStops: GradientStop[]): void {
  updateCanvasState({ gradientAngle, gradientStops });
}

export function setIcon(iconName: string, iconSvgPath?: string): void {
  updateCanvasState({ iconName, iconSvgPath });
}

export function resetCanvasState(): void {
  $canvasState.set({ ...DEFAULT_CANVAS_STATE });
}
