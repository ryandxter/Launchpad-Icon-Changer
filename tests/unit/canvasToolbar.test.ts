import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import { CanvasToolbar } from '@/components/Studio/CanvasToolbar';
import { BaseComponent } from '@/components/Common/BaseComponent';
import { $canvasState, resetCanvasState, setBgType } from '@/stores/canvasStore';

describe('CanvasToolbar Component', () => {
  let toolbar: CanvasToolbar;
  let element: HTMLElement;
  let mockCanvas: HTMLCanvasElement;

  beforeEach(() => {
    document.body.innerHTML = '';
    resetCanvasState();
    mockCanvas = document.createElement('canvas');
    mockCanvas.width = 1024;
    mockCanvas.height = 1024;

    toolbar = new CanvasToolbar(() => mockCanvas);
    element = toolbar.render();
    document.body.appendChild(element);
  });

  afterEach(() => {
    toolbar.destroy();
    document.body.innerHTML = '';
  });

  it('should inherit from BaseComponent', () => {
    expect(toolbar).toBeInstanceOf(BaseComponent);
  });

  it('should render presets, mode tabs, dynamic sections, and action buttons', () => {
    expect(element.id).toBe('canvas-toolbar-card');
    expect(element.querySelector('.gradient-controls')).not.toBeNull();
    expect(element.querySelector('.solid-controls')).not.toBeNull();
    expect(element.querySelector('.image-controls')).not.toBeNull();
    expect(element.querySelectorAll('[data-bg-type]')).toHaveLength(4);
  });

  it('should update canvas state when clicking a preset chip', () => {
    const presetButtons = Array.from(element.querySelectorAll('button'));
    const obsidianBtn = presetButtons.find((b) => b.textContent?.includes('Deep Obsidian'));
    expect(obsidianBtn).toBeDefined();

    obsidianBtn?.click();
    const state = $canvasState.get();
    expect(state.bgType).toBe('gradient-linear');
    expect(state.gradientAngle).toBe(180);
    expect(state.gradientStops[0]?.color).toBe('#18181b');
    expect(state.gradientStops[1]?.color).toBe('#09090b');
  });

  it('should switch background types and toggle visible sections', () => {
    const solidTab = element.querySelector('[data-bg-type="solid"]') as HTMLButtonElement;
    expect(solidTab).not.toBeNull();

    solidTab.click();
    expect($canvasState.get().bgType).toBe('solid');

    const solidSection = element.querySelector('.solid-controls') as HTMLElement;
    expect(solidSection.classList.contains('hidden')).toBe(false);

    const gradientSection = element.querySelector('.gradient-controls') as HTMLElement;
    expect(gradientSection.classList.contains('hidden')).toBe(true);
  });

  it('should select quick symbol chips and update glyph in store', () => {
    const quickChips = Array.from(element.querySelectorAll('.flex-wrap button')) as HTMLButtonElement[];
    const terminalChip = quickChips.find((c) => c.title === 'terminal');
    expect(terminalChip).toBeDefined();

    terminalChip?.click();
    expect($canvasState.get().iconName).toBe('terminal');
    expect($canvasState.get().iconSvgPath).toBe('M4 17l6-6-6-6M12 19h8');
  });

  it('should reset canvas state on Reset Canvas button click', () => {
    setBgType('solid');
    expect($canvasState.get().bgType).toBe('solid');

    const resetBtn = Array.from(element.querySelectorAll('button')).find(
      (b) => b.textContent?.includes('Reset Canvas')
    );
    expect(resetBtn).toBeDefined();

    resetBtn?.click();
    expect($canvasState.get().bgType).toBe('gradient-linear');
  });

  it('should clean up on destroy', () => {
    toolbar.destroy();
    expect(document.body.contains(element)).toBe(false);
  });
});
