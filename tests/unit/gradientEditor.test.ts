import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import { GradientEditor } from '@/components/Studio/GradientEditor';
import { BaseComponent } from '@/components/Common/BaseComponent';
import { $canvasState, resetCanvasState, addGradientStop } from '@/stores/canvasStore';

describe('GradientEditor Component', () => {
  let editor: GradientEditor;
  let element: HTMLElement;

  beforeEach(() => {
    document.body.innerHTML = '';
    resetCanvasState();
    editor = new GradientEditor();
    element = editor.render();
    document.body.appendChild(element);
  });

  afterEach(() => {
    editor.destroy();
    document.body.innerHTML = '';
  });

  it('should inherit from BaseComponent', () => {
    expect(editor).toBeInstanceOf(BaseComponent);
  });

  it('should render gradient track bar, pins, color controls, and delete button', () => {
    expect(element.querySelector('.gradient-track-bar')).not.toBeNull();
    expect(element.querySelector('.pins-overlay')).not.toBeNull();
    expect(element.querySelector('.delete-stop-btn')).not.toBeNull();
    expect(element.querySelector('input[type="color"]')).not.toBeNull();
    expect(element.querySelector('input[type="range"]')).not.toBeNull();
  });

  it('should render correct number of stop pins matching canvasStore', () => {
    const pins = element.querySelectorAll('.gradient-pin');
    expect(pins).toHaveLength(2);

    addGradientStop(0.5, '#00FF00');
    const updatedPins = element.querySelectorAll('.gradient-pin');
    expect(updatedPins).toHaveLength(3);
  });

  it('should disable delete button when only 2 stops remain', () => {
    const deleteBtn = element.querySelector('.delete-stop-btn') as HTMLButtonElement;
    expect(deleteBtn.disabled).toBe(true);

    addGradientStop(0.5, '#00FF00');
    expect(deleteBtn.disabled).toBe(false);

    deleteBtn.click();
    expect($canvasState.get().gradientStops).toHaveLength(2);
    expect(deleteBtn.disabled).toBe(true);
  });

  it('should clean up on destroy', () => {
    editor.destroy();
    expect(document.body.contains(element)).toBe(false);
  });
});
