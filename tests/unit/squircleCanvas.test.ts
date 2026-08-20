import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { SquircleCanvas } from '@/components/Studio/SquircleCanvas';
import { BaseComponent } from '@/components/Common/BaseComponent';
import {
  $canvasState,
  updateCanvasState,
  setBgType,
  setSolidColor,
  setGradient,
  setCustomImage,
  resetCanvasState,
} from '@/stores/canvasStore';

describe('SquircleCanvas Component', () => {
  let canvasComponent: SquircleCanvas;
  let element: HTMLElement;

  beforeEach(() => {
    document.body.innerHTML = '';
    resetCanvasState();
    canvasComponent = new SquircleCanvas();
    element = canvasComponent.render();
    document.body.appendChild(element);
  });

  afterEach(() => {
    canvasComponent.destroy();
    document.body.innerHTML = '';
  });

  it('should inherit from BaseComponent', () => {
    expect(canvasComponent).toBeInstanceOf(BaseComponent);
  });

  it('should initialize with fixed 1024x1024 Retina backing store', () => {
    const canvas = element.querySelector('canvas') as HTMLCanvasElement;
    expect(canvas).not.toBeNull();
    expect(canvas.width).toBe(1024);
    expect(canvas.height).toBe(1024);
    expect(canvasComponent.getCanvas()).toBe(canvas);
  });

  it('should render 3-pass pipeline for linear gradient mode without throwing', () => {
    setBgType('gradient-linear');
    setGradient(45, [
      { offset: 0, color: '#123456' },
      { offset: 0.5, color: '#654321' },
      { offset: 1, color: '#abcdef' },
    ]);
    expect(() => canvasComponent.draw($canvasState.get())).not.toThrow();
  });

  it('should render 3-pass pipeline for radial gradient mode without throwing', () => {
    setBgType('gradient-radial');
    expect(() => canvasComponent.draw($canvasState.get())).not.toThrow();
  });

  it('should render 3-pass pipeline for solid color mode without throwing', () => {
    setBgType('solid');
    setSolidColor('#FF0055');
    expect(() => canvasComponent.draw($canvasState.get())).not.toThrow();
  });

  it('should render 3-pass pipeline for glass material mode without throwing', () => {
    setBgType('glass');
    updateCanvasState({ glassOpacity: 0.7, sheenIntensity: 0.9, borderWidth: 2 });
    expect(() => canvasComponent.draw($canvasState.get())).not.toThrow();
  });

  it('should render 3-pass pipeline for image mode with custom element without throwing', () => {
    const img = new Image();
    img.src = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==';
    setCustomImage('data:image/png;base64,test', img);
    updateCanvasState({ imageScale: 1.2, imageOffsetX: 10, imageOffsetY: -10, imageBgFill: '#000000' });
    expect(() => canvasComponent.draw($canvasState.get())).not.toThrow();
  });

  it('should handle dragover, dragleave, and drop events', () => {
    const dragOverlay = element.querySelector('.drag-overlay') as HTMLElement;
    expect(dragOverlay).not.toBeNull();

    // Dragover
    const dragOverEvent = new Event('dragover', { bubbles: true, cancelable: true });
    element.dispatchEvent(dragOverEvent);
    expect(element.classList.contains('scale-[1.02]')).toBe(true);

    // Dragleave
    const dragLeaveEvent = new Event('dragleave', { bubbles: true, cancelable: true });
    element.dispatchEvent(dragLeaveEvent);
    expect(element.classList.contains('scale-[1.02]')).toBe(false);

    // Drop
    const dropEvent = new Event('drop', { bubbles: true, cancelable: true });
    element.dispatchEvent(dropEvent);
    expect(element.classList.contains('scale-[1.02]')).toBe(false);
  });

  it('should return data URL from toDataURL()', () => {
    const url = canvasComponent.toDataURL();
    expect(typeof url).toBe('string');
  });

  it('should clean up on destroy', () => {
    canvasComponent.destroy();
    expect(canvasComponent.getCanvas()).toBeNull();
  });
});
