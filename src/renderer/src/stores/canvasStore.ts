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
  activeStopIndex: 0,
  glassOpacity: 0.85,
  glassBlur: 20,
  iconName: 'sparkles',
  iconSvgPath:
    'M9.937 15.5A2 2 0 0 0 8.5 14.063l-6.135-1.582a.5.5 0 0 1 0-.962L8.5 9.936A2 2 0 0 0 9.937 8.5l1.582-6.135a.5.5 0 0 1 .963 0L14.063 8.5A2 2 0 0 0 15.5 9.937l6.135 1.581a.5.5 0 0 1 0 .964L15.5 14.063a2 2 0 0 0-1.437 1.437l-1.582 6.135a.5.5 0 0 1-.963 0z',
  iconColor: '#FFFFFF',
  iconSizeRatio: 0.48,
  iconStrokeWidth: 2,
  iconOffsetX: 0,
  iconOffsetY: 0,
  shadowBlur: 24,
  shadowColor: 'rgba(0, 0, 0, 0.45)',
  shadowOffsetY: 12,
  borderWidth: 1.5,
  borderColor: 'rgba(255, 255, 255, 0.25)',
  sheenIntensity: 0.4,
  customImageElement: null,
  customImageUrl: null,
  imageScale: 1.0,
  imageOffsetX: 0,
  imageOffsetY: 0,
  imageBgFill: 'transparent',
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

export function addGradientStop(offset: number, color: string): void {
  const current = $canvasState.get();
  const clampedOffset = Math.max(0, Math.min(1, offset));
  const newStops = [...current.gradientStops, { offset: clampedOffset, color }];
  newStops.sort((a, b) => a.offset - b.offset);
  const newIndex = newStops.findIndex((s) => s.offset === clampedOffset && s.color === color);
  updateCanvasState({
    gradientStops: newStops,
    activeStopIndex: newIndex >= 0 ? newIndex : 0,
  });
}

export function removeGradientStop(index: number): void {
  const current = $canvasState.get();
  if (current.gradientStops.length <= 2) return; // Keep minimum 2 stops
  const newStops = current.gradientStops.filter((_, i) => i !== index);
  const newActiveIndex = Math.min(current.activeStopIndex, newStops.length - 1);
  updateCanvasState({
    gradientStops: newStops,
    activeStopIndex: Math.max(0, newActiveIndex),
  });
}

export function updateGradientStop(index: number, stop: Partial<GradientStop>): void {
  const current = $canvasState.get();
  if (index < 0 || index >= current.gradientStops.length) return;
  const newStops = current.gradientStops.map((s, i) => {
    if (i === index) {
      return {
        ...s,
        ...stop,
        offset: stop.offset !== undefined ? Math.max(0, Math.min(1, stop.offset)) : s.offset,
      };
    }
    return s;
  });
  newStops.sort((a, b) => a.offset - b.offset);
  updateCanvasState({ gradientStops: newStops });
}

export function setActiveStopIndex(index: number): void {
  const current = $canvasState.get();
  const safeIndex = Math.max(0, Math.min(index, current.gradientStops.length - 1));
  updateCanvasState({ activeStopIndex: safeIndex });
}

export function setCustomImage(url: string | null, element?: HTMLImageElement | null): void {
  if (url || element) {
    updateCanvasState({
      customImageUrl: url,
      customImageElement: element ?? null,
      bgType: 'image',
    });
  } else {
    updateCanvasState({
      customImageUrl: null,
      customImageElement: null,
      bgType: 'gradient-linear',
    });
  }
}

export function updateImageTransform(scale: number, offsetX: number, offsetY: number): void {
  updateCanvasState({
    imageScale: Math.max(0.2, Math.min(2.0, scale)),
    imageOffsetX: Math.max(-100, Math.min(100, offsetX)),
    imageOffsetY: Math.max(-100, Math.min(100, offsetY)),
  });
}

export function updateIconTransform(
  sizeRatio: number,
  strokeWidth: number,
  offsetX: number,
  offsetY: number
): void {
  updateCanvasState({
    iconSizeRatio: Math.max(0.2, Math.min(0.9, sizeRatio)),
    iconStrokeWidth: Math.max(1, Math.min(8, strokeWidth)),
    iconOffsetX: Math.max(-100, Math.min(100, offsetX)),
    iconOffsetY: Math.max(-100, Math.min(100, offsetY)),
  });
}

export function setIcon(iconName: string, iconSvgPath?: string): void {
  updateCanvasState({ iconName, iconSvgPath });
}

export function resetCanvasState(): void {
  $canvasState.set({ ...DEFAULT_CANVAS_STATE });
}
