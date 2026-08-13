import { describe, it, expect, beforeEach } from 'vitest';
import {
  $canvasState,
  DEFAULT_CANVAS_STATE,
  updateCanvasState,
  setBgType,
  setSolidColor,
  setGradient,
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

  it('should reset canvas state to defaults', () => {
    setSolidColor('#123456');
    setBgType('solid');
    expect($canvasState.get().solidColor).toBe('#123456');

    resetCanvasState();
    expect($canvasState.get().solidColor).toBe(DEFAULT_CANVAS_STATE.solidColor);
    expect($canvasState.get().bgType).toBe(DEFAULT_CANVAS_STATE.bgType);
  });
});
