import { $canvasState, updateCanvasState, setBgType } from '@/stores/canvasStore';
import { openModal } from '@/stores/uiStore';
import type { BackgroundType, GradientStop } from '@/types/canvas';

/**
 * CanvasToolbar Component
 * Provides interactive controls for squircle background, gradient stops, icon properties, sheen, and borders.
 */
export class CanvasToolbar {
  private container: HTMLElement | null = null;
  private unsub: (() => void) | null = null;

  public render(): HTMLElement {
    const card = document.createElement('div');
    card.id = 'canvas-toolbar-card';
    card.className =
      'p-5 rounded-3xl bg-[var(--bg-surface)] border border-[var(--border-glass)] shadow-[var(--shadow-glass)] flex flex-col gap-4 max-w-[460px] w-full mx-auto';

    // 1. Presets Bar
    const presetsSection = document.createElement('div');
    presetsSection.className = 'flex items-center gap-1.5 overflow-x-auto pb-1 no-scrollbar';

    const presets: Array<{ name: string; stops: GradientStop[]; angle: number; bg: BackgroundType }> = [
      {
        name: '🔮 Cyber',
        angle: 135,
        bg: 'gradient-linear',
        stops: [
          { offset: 0, color: '#8B5CF6' },
          { offset: 1, color: '#06B6D4' },
        ],
      },
      {
        name: '🌿 Emerald',
        angle: 135,
        bg: 'gradient-linear',
        stops: [
          { offset: 0, color: '#10B981' },
          { offset: 1, color: '#059669' },
        ],
      },
      {
        name: '🌅 Sunset',
        angle: 135,
        bg: 'gradient-linear',
        stops: [
          { offset: 0, color: '#F43F5E' },
          { offset: 1, color: '#F59E0B' },
        ],
      },
      {
        name: '🧊 Liquid Glass',
        angle: 135,
        bg: 'glass',
        stops: [
          { offset: 0, color: '#1E293B' },
          { offset: 1, color: '#0F172A' },
        ],
      },
      {
        name: '🖤 Obsidian',
        angle: 180,
        bg: 'gradient-linear',
        stops: [
          { offset: 0, color: '#1E2230' },
          { offset: 1, color: '#090B10' },
        ],
      },
    ];

    for (const preset of presets) {
      const btn = document.createElement('button');
      btn.className =
        'px-2.5 py-1 rounded-xl text-xs font-semibold whitespace-nowrap bg-[var(--bg-card)] hover:bg-[var(--bg-card-hover)] border border-[var(--border-hairline)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-spring cursor-pointer';
      btn.textContent = preset.name;
      btn.addEventListener('click', () => {
        updateCanvasState({
          bgType: preset.bg,
          gradientAngle: preset.angle,
          gradientStops: preset.stops,
        });
      });
      presetsSection.appendChild(btn);
    }

    // 2. Background Type & Vector Icon Row
    const topRow = document.createElement('div');
    topRow.className = 'flex items-center justify-between gap-3';

    // Bg Type Tabs
    const bgTabs = document.createElement('div');
    bgTabs.className = 'flex items-center gap-1 p-1 rounded-xl bg-[var(--bg-card)] border border-[var(--border-hairline)]';

    const bgTypes: Array<{ type: BackgroundType; label: string }> = [
      { type: 'gradient-linear', label: 'Linear' },
      { type: 'gradient-radial', label: 'Radial' },
      { type: 'solid', label: 'Solid' },
      { type: 'glass', label: 'Glass' },
    ];

    for (const item of bgTypes) {
      const tabBtn = document.createElement('button');
      tabBtn.className = 'px-2.5 py-1 rounded-lg text-xs font-medium transition-spring cursor-pointer text-[var(--text-secondary)]';
      tabBtn.textContent = item.label;
      tabBtn.setAttribute('data-bg-type', item.type);
      tabBtn.addEventListener('click', () => setBgType(item.type));
      bgTabs.appendChild(tabBtn);
    }

    // Choose Icon Button
    const chooseIconBtn = document.createElement('button');
    chooseIconBtn.className =
      'px-3 py-1.5 rounded-xl text-xs font-semibold flex items-center gap-1.5 bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 text-white shadow-sm transition-spring cursor-pointer';
    chooseIconBtn.innerHTML = `<span>🎨</span><span>Change Icon</span>`;
    chooseIconBtn.addEventListener('click', () => {
      openModal('lucide-picker');
    });

    topRow.appendChild(bgTabs);
    topRow.appendChild(chooseIconBtn);

    // 3. Color Controls Row
    const colorRow = document.createElement('div');
    colorRow.className = 'grid grid-cols-2 sm:grid-cols-3 gap-2.5';

    // Stop 1 Color
    const stop1Wrapper = this.createColorInput('Start Color', (color) => {
      const stops = [...$canvasState.get().gradientStops];
      if (stops[0]) stops[0] = { ...stops[0], color };
      updateCanvasState({ gradientStops: stops, solidColor: color });
    });

    // Stop 2 Color
    const stop2Wrapper = this.createColorInput('End Color', (color) => {
      const stops = [...$canvasState.get().gradientStops];
      if (stops[1]) stops[1] = { ...stops[1], color };
      updateCanvasState({ gradientStops: stops });
    });

    // Icon Color
    const iconColorWrapper = this.createColorInput('Icon Color', (color) => {
      updateCanvasState({ iconColor: color });
    });

    colorRow.appendChild(stop1Wrapper);
    colorRow.appendChild(stop2Wrapper);
    colorRow.appendChild(iconColorWrapper);

    // 4. Sliders Grid
    const slidersGrid = document.createElement('div');
    slidersGrid.className = 'grid grid-cols-2 gap-3 pt-2 border-t border-[var(--border-hairline)]';

    // Icon Size Slider
    const sizeSlider = this.createRangeInput('Icon Scale', 0.2, 0.8, 0.02, (val) => {
      updateCanvasState({ iconSizeRatio: val });
    });

    // Angle Slider
    const angleSlider = this.createRangeInput('Gradient Angle', 0, 360, 5, (val) => {
      updateCanvasState({ gradientAngle: val });
    });

    // Sheen Slider
    const sheenSlider = this.createRangeInput('Specular Sheen', 0, 1, 0.05, (val) => {
      updateCanvasState({ sheenIntensity: val });
    });

    // Border Width Slider
    const borderSlider = this.createRangeInput('Border Stroke', 0, 6, 0.5, (val) => {
      updateCanvasState({ borderWidth: val });
    });

    slidersGrid.appendChild(sizeSlider);
    slidersGrid.appendChild(angleSlider);
    slidersGrid.appendChild(sheenSlider);
    slidersGrid.appendChild(borderSlider);

    card.appendChild(presetsSection);
    card.appendChild(topRow);
    card.appendChild(colorRow);
    card.appendChild(slidersGrid);

    this.container = card;

    // Reactivity subscriptions
    this.unsub = $canvasState.subscribe((state) => {
      // Highlight active bg tab
      const tabs = card.querySelectorAll<HTMLButtonElement>('[data-bg-type]');
      tabs.forEach((tab) => {
        if (tab.getAttribute('data-bg-type') === state.bgType) {
          tab.className =
            'px-2.5 py-1 rounded-lg text-xs font-semibold transition-spring cursor-pointer bg-[var(--bg-surface)] text-[var(--text-primary)] shadow-sm';
        } else {
          tab.className =
            'px-2.5 py-1 rounded-lg text-xs font-medium transition-spring cursor-pointer text-[var(--text-secondary)] hover:text-[var(--text-primary)]';
        }
      });
    });

    return card;
  }

  private createColorInput(label: string, onChange: (val: string) => void): HTMLElement {
    const wrap = document.createElement('div');
    wrap.className = 'flex flex-col gap-1';

    const lbl = document.createElement('span');
    lbl.className = 'text-[11px] font-medium text-[var(--text-muted)]';
    lbl.textContent = label;

    const input = document.createElement('input');
    input.type = 'color';
    input.className =
      'w-full h-8 rounded-xl bg-[var(--bg-card)] border border-[var(--border-hairline)] cursor-pointer p-0.5';
    input.addEventListener('input', (e) => {
      onChange((e.target as HTMLInputElement).value);
    });

    wrap.appendChild(lbl);
    wrap.appendChild(input);
    return wrap;
  }

  private createRangeInput(
    label: string,
    min: number,
    max: number,
    step: number,
    onChange: (val: number) => void
  ): HTMLElement {
    const wrap = document.createElement('div');
    wrap.className = 'flex flex-col gap-1';

    const lbl = document.createElement('span');
    lbl.className = 'text-[11px] font-medium text-[var(--text-muted)]';
    lbl.textContent = label;

    const input = document.createElement('input');
    input.type = 'range';
    input.min = String(min);
    input.max = String(max);
    input.step = String(step);
    input.className = 'w-full accent-purple-500 cursor-pointer h-1.5 bg-[var(--bg-card)] rounded-lg';

    input.addEventListener('input', (e) => {
      onChange(parseFloat((e.target as HTMLInputElement).value));
    });

    wrap.appendChild(lbl);
    wrap.appendChild(input);
    return wrap;
  }

  public mount(target: HTMLElement): void {
    if (!this.container) {
      this.render();
    }
    if (this.container && !target.contains(this.container)) {
      target.appendChild(this.container);
    }
  }

  public destroy(): void {
    if (this.unsub) {
      this.unsub();
      this.unsub = null;
    }
    if (this.container && this.container.parentNode) {
      this.container.parentNode.removeChild(this.container);
      this.container = null;
    }
  }
}
