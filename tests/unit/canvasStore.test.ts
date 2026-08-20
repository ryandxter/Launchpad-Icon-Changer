import { describe, it, expect, beforeEach } from 'vitest';
import {
  $canvasState,
  DEFAULT_CANVAS_STATE,
  updateCanvasState,
  setBgType,
  setSolidColor,
  setGradient,
  addGradientStop,
  removeGradientStop,
  updateGradientStop,
  setActiveStopIndex,
  setCustomImage,
  updateImageTransform,
  updateIconTransform,
  setIcon,
  resetCanvasState,
} from '@/stores/canvasStore';

describe('canvasStore', () => {
  beforeEach(() => {
    resetCanvasState();
  });

  it('should initialize with default canvas properties', () => {
    const state = $canvasState.get();
    expect(state.size).toBe(1024);
    expect(state.squircleCurvature).toBe(4.5);
    expect(state.bgType).toBe('gradient-linear');
    expect(state.iconName).toBe('sparkles');
  });

  it('should update partial canvas properties', () => {
    updateCanvasState({ sheenIntensity: 0.8, borderWidth: 3.5 });
    const state = $canvasState.get();
    expect(state.sheenIntensity).toBe(0.8);
    expect(state.borderWidth).toBe(3.5);
  });

  it('should switch background types', () => {
    setBgType('solid');
    expect($canvasState.get().bgType).toBe('solid');

    setBgType('glass');
    expect($canvasState.get().bgType).toBe('glass');
  });

  it('should update solid color and gradient stops', () => {
    setSolidColor('#FF0055');
    expect($canvasState.get().solidColor).toBe('#FF0055');

    setGradient(90, [
      { offset: 0, color: '#111111' },
      { offset: 1, color: '#999999' },
    ]);
    expect($canvasState.get().gradientAngle).toBe(90);
    expect($canvasState.get().gradientStops).toHaveLength(2);
  });

  it('should update icon name and SVG path', () => {
    setIcon('terminal', 'M4 17l6-6-6-6M12 19h8');
    expect($canvasState.get().iconName).toBe('terminal');
    expect($canvasState.get().iconSvgPath).toBe('M4 17l6-6-6-6M12 19h8');
  });

  it('should add, remove, and update gradient stops', () => {
    // Adding stop
    addGradientStop(0.5, '#FF0000');
    let state = $canvasState.get();
    expect(state.gradientStops).toHaveLength(3);
    expect(state.gradientStops[1]?.offset).toBe(0.5);
    expect(state.gradientStops[1]?.color).toBe('#FF0000');
    expect(state.activeStopIndex).toBe(1);

    // Updating stop
    updateGradientStop(1, { color: '#00FF00', offset: 0.6 });
    state = $canvasState.get();
    expect(state.gradientStops[1]?.color).toBe('#00FF00');
    expect(state.gradientStops[1]?.offset).toBe(0.6);

    // Removing stop
    removeGradientStop(1);
    state = $canvasState.get();
    expect(state.gradientStops).toHaveLength(2);

    // Should not remove below 2 stops
    removeGradientStop(0);
    expect($canvasState.get().gradientStops).toHaveLength(2);
  });

  it('should set active stop index within valid bounds', () => {
    setActiveStopIndex(1);
    expect($canvasState.get().activeStopIndex).toBe(1);

    setActiveStopIndex(99);
    expect($canvasState.get().activeStopIndex).toBe(1); // Clamped to max index
  });

  it('should handle custom image setting and clearing', () => {
    setCustomImage('data:image/png;base64,test');
    let state = $canvasState.get();
    expect(state.bgType).toBe('image');
    expect(state.customImageUrl).toBe('data:image/png;base64,test');

    setCustomImage(null);
    state = $canvasState.get();
    expect(state.bgType).toBe('gradient-linear');
    expect(state.customImageUrl).toBeNull();
  });

  it('should update image transform and clamp values', () => {
    updateImageTransform(1.5, 20, -30);
    let state = $canvasState.get();
    expect(state.imageScale).toBe(1.5);
    expect(state.imageOffsetX).toBe(20);
    expect(state.imageOffsetY).toBe(-30);

    // Clamping checks
    updateImageTransform(5.0, 500, -500);
    state = $canvasState.get();
    expect(state.imageScale).toBe(2.0);
    expect(state.imageOffsetX).toBe(100);
    expect(state.imageOffsetY).toBe(-100);
  });

  it('should update icon transform and clamp values', () => {
    updateIconTransform(0.6, 4, 10, -10);
    let state = $canvasState.get();
    expect(state.iconSizeRatio).toBe(0.6);
    expect(state.iconStrokeWidth).toBe(4);
    expect(state.iconOffsetX).toBe(10);
    expect(state.iconOffsetY).toBe(-10);

    // Clamping checks
    updateIconTransform(1.5, 20, 200, -200);
    state = $canvasState.get();
    expect(state.iconSizeRatio).toBe(0.9);
    expect(state.iconStrokeWidth).toBe(8);
    expect(state.iconOffsetX).toBe(100);
    expect(state.iconOffsetY).toBe(-100);
  });

  it('should reset canvas state to defaults', () => {
    setSolidColor('#123456');
    setBgType('solid');
    expect($canvasState.get().solidColor).toBe('#123456');

    resetCanvasState();
    expect($canvasState.get().solidColor).toBe(DEFAULT_CANVAS_STATE.solidColor);
    expect($canvasState.get().bgType).toBe(DEFAULT_CANVAS_STATE.bgType);
  });
});
