import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import { AngleDial } from '@/components/Studio/AngleDial';
import { BaseComponent } from '@/components/Common/BaseComponent';
import { $canvasState, resetCanvasState, updateCanvasState } from '@/stores/canvasStore';

describe('AngleDial Component', () => {
  let angleDial: AngleDial;
  let element: HTMLElement;

  beforeEach(() => {
    document.body.innerHTML = '';
    resetCanvasState();
    angleDial = new AngleDial();
    element = angleDial.render();
    document.body.appendChild(element);
  });

  afterEach(() => {
    angleDial.destroy();
    document.body.innerHTML = '';
  });

  it('should inherit from BaseComponent', () => {
    expect(angleDial).toBeInstanceOf(BaseComponent);
  });

  it('should render dial bezel, needle, badge, and range slider', () => {
    expect(element.querySelector('.angle-dial')).not.toBeNull();
    expect(element.querySelector('.angle-needle')).not.toBeNull();
    expect(element.querySelector('.angle-badge')).not.toBeNull();
    expect(element.querySelector('input[type="range"]')).not.toBeNull();
  });

  it('should synchronize angle badge and slider with store', () => {
    updateCanvasState({ gradientAngle: 270 });
    const badge = element.querySelector('.angle-badge') as HTMLElement;
    const slider = element.querySelector('input[type="range"]') as HTMLInputElement;

    expect(badge.textContent).toBe('270°');
    expect(slider.value).toBe('270');
  });

  it('should clean up on destroy', () => {
    angleDial.destroy();
    expect(document.body.contains(element)).toBe(false);
  });
});
