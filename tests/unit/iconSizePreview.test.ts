import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import { IconSizePreview } from '@/components/Inspector/IconSizePreview';
import { BaseComponent } from '@/components/Common/BaseComponent';
import { selectSingleApp, deselectAll } from '@/stores/appStore';

describe('IconSizePreview Component', () => {
  let preview: IconSizePreview;
  let element: HTMLElement;

  beforeEach(() => {
    document.body.innerHTML = '';
    deselectAll();
    preview = new IconSizePreview();
    element = preview.render();
    document.body.appendChild(element);
  });

  afterEach(() => {
    preview.destroy();
    document.body.innerHTML = '';
  });

  it('should inherit from BaseComponent', () => {
    expect(preview).toBeInstanceOf(BaseComponent);
  });

  it('should render 128px and 64px companion inspection canvas tiles', () => {
    expect(element.id).toBe('icon-size-preview-card');
    const canvases = element.querySelectorAll('canvas');
    expect(canvases).toHaveLength(2);

    const canvas128 = Array.from(canvases).find((c) => c.width === 128);
    const canvas64 = Array.from(canvases).find((c) => c.width === 64);

    expect(canvas128).toBeDefined();
    expect(canvas64).toBeDefined();
  });

  it('should reactively redraw tiles on selection state updates without throwing', () => {
    expect(() => {
      selectSingleApp('/Applications/Safari.app');
      deselectAll();
    }).not.toThrow();
  });

  it('should clean up on destroy', () => {
    preview.destroy();
    expect(document.body.contains(element)).toBe(false);
  });
});
