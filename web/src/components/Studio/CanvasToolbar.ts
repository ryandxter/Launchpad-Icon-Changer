import { $canvasState, updateCanvasState, setBgType } from '@/stores/canvasStore';
import { openModal } from '@/stores/uiStore';
import { lucideSvg, Icons } from '@/utils/icons';
import type { BackgroundType, GradientStop, CanvasState } from '@/types/canvas';

/**
 * CanvasToolbar Component
 * Provides interactive controls for squircle background, gradient stops, icon properties, sheen, and borders.
 */
export class CanvasToolbar {
  private container: HTMLElement | null = null;
  private unsub: (() => void) | null = null;

  // Reactive element refs for live synchronization
  private stop1Input: HTMLInputElement | null = null;
  private stop1Hex: HTMLElement | null = null;
  private stop2Input: HTMLInputElement | null = null;
  private stop2Hex: HTMLElement | null = null;
  private iconColorInput: HTMLInputElement | null = null;
  private iconColorHex: HTMLElement | null = null;

  private sizeRange: HTMLInputElement | null = null;
  private sizeBadge: HTMLElement | null = null;
  private angleRange: HTMLInputElement | null = null;
  private angleBadge: HTMLElement | null = null;
  private sheenRange: HTMLInputElement | null = null;
  private sheenBadge: HTMLElement | null = null;
  private borderRange: HTMLInputElement | null = null;
  private borderBadge: HTMLElement | null = null;

  public render(): HTMLElement {
    const card = document.createElement('div');
    card.id = 'canvas-toolbar-card';
    card.className =
      'p-6 rounded-3xl bg-[var(--bg-card)] backdrop-blur-2xl border border-[var(--border-glass)] shadow-[var(--shadow-glass)] flex flex-col gap-4 w-full';

    // 1. Presets Bar
    const presetsSection = document.createElement('div');
    presetsSection.className = 'flex items-center gap-1.5 overflow-x-auto pb-1 no-scrollbar';

    const presets: Array<{ name: string; dotColor: string; stops: GradientStop[]; angle: number; bg: BackgroundType }> = [
      {
        name: 'Cyber',
        dotColor: 'bg-purple-500',
        angle: 135,
        bg: 'gradient-linear',
        stops: [
          { offset: 0, color: '#8B5CF6' },
          { offset: 1, color: '#06B6D4' },
        ],
      },
      {
        name: 'Emerald',
        dotColor: 'bg-emerald-500',
        angle: 135,
        bg: 'gradient-linear',
        stops: [
          { offset: 0, color: '#10B981' },
          { offset: 1, color: '#059669' },
        ],
      },
      {
        name: 'Sunset',
        dotColor: 'bg-rose-500',
        angle: 135,
        bg: 'gradient-linear',
        stops: [
          { offset: 0, color: '#F43F5E' },
          { offset: 1, color: '#F59E0B' },
        ],
      },
      {
        name: 'Liquid Glass',
        dotColor: 'bg-cyan-400',
        angle: 135,
        bg: 'glass',
        stops: [
          { offset: 0, color: '#1E293B' },
          { offset: 1, color: '#0F172A' },
        ],
      },
      {
        name: 'Obsidian',
        dotColor: 'bg-slate-700',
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
        'flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap bg-[var(--bg-surface)] hover:bg-[var(--bg-card-hover)] border border-[var(--border-hairline)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-spring cursor-pointer shadow-sm';
      btn.innerHTML = `
        <span class="w-2 h-2 rounded-full ${preset.dotColor}"></span>
        <span>${preset.name}</span>
      `;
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
    bgTabs.className = 'flex items-center gap-1 p-1 rounded-xl bg-[var(--bg-surface)] border border-[var(--border-hairline)]';

    const bgTypes: Array<{ type: BackgroundType; label: string }> = [
      { type: 'gradient-linear', label: 'Linear' },
      { type: 'gradient-radial', label: 'Radial' },
      { type: 'solid', label: 'Solid' },
      { type: 'glass', label: 'Glass' },
    ];

    for (const item of bgTypes) {
      const tabBtn = document.createElement('button');
      tabBtn.className = 'px-3 py-1 rounded-lg text-xs font-medium transition-spring cursor-pointer text-[var(--text-secondary)]';
      tabBtn.textContent = item.label;
      tabBtn.setAttribute('data-bg-type', item.type);
      tabBtn.addEventListener('click', () => setBgType(item.type));
      bgTabs.appendChild(tabBtn);
    }

    // Choose Icon Button
    const chooseIconBtn = document.createElement('button');
    chooseIconBtn.className =
      'btn-primary px-3.5 py-1.5 rounded-xl text-xs font-semibold flex items-center gap-1.5 bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 text-white shadow-md transition-spring cursor-pointer';
    chooseIconBtn.innerHTML = `
      ${lucideSvg(Icons.Paintbrush, { size: 14 })}
      <span>Change Icon</span>
    `;
    chooseIconBtn.addEventListener('click', () => {
      openModal('lucide-picker');
    });

    topRow.appendChild(bgTabs);
    topRow.appendChild(chooseIconBtn);

    // 3. Color Controls Row
    const colorRow = document.createElement('div');
    colorRow.className = 'grid grid-cols-3 gap-2.5';

    const initialState = $canvasState.get();

    // Stop 1 Color
    const stop1Obj = this.createColorInput(
      'Start Color',
      initialState.gradientStops[0]?.color || '#8B5CF6',
      (color) => {
        const stops = [...$canvasState.get().gradientStops];
        if (stops[0]) stops[0] = { ...stops[0], color };
        updateCanvasState({ gradientStops: stops, solidColor: color });
      }
    );
    this.stop1Input = stop1Obj.input;
    this.stop1Hex = stop1Obj.hexDisplay;

    // Stop 2 Color
    const stop2Obj = this.createColorInput(
      'End Color',
      initialState.gradientStops[1]?.color || '#06B6D4',
      (color) => {
        const stops = [...$canvasState.get().gradientStops];
        if (stops[1]) stops[1] = { ...stops[1], color };
        updateCanvasState({ gradientStops: stops });
      }
    );
    this.stop2Input = stop2Obj.input;
    this.stop2Hex = stop2Obj.hexDisplay;

    // Icon Color
    const iconColorObj = this.createColorInput(
      'Icon Color',
      initialState.iconColor || '#FFFFFF',
      (color) => {
        updateCanvasState({ iconColor: color });
      }
    );
    this.iconColorInput = iconColorObj.input;
    this.iconColorHex = iconColorObj.hexDisplay;

    colorRow.appendChild(stop1Obj.wrapper);
    colorRow.appendChild(stop2Obj.wrapper);
    colorRow.appendChild(iconColorObj.wrapper);

    // 4. Sliders Grid
    const slidersGrid = document.createElement('div');
    slidersGrid.className = 'grid grid-cols-2 gap-3 pt-3 border-t border-[var(--border-hairline)]';

    // Icon Size Slider
    const sizeObj = this.createRangeInput(
      'Icon Scale',
      0.2,
      0.8,
      0.02,
      initialState.iconSizeRatio,
      (val) => `${Math.round(val * 100)}%`,
      (val) => updateCanvasState({ iconSizeRatio: val })
    );
    this.sizeRange = sizeObj.input;
    this.sizeBadge = sizeObj.badge;

    // Angle Slider
    const angleObj = this.createRangeInput(
      'Gradient Angle',
      0,
      360,
      5,
      initialState.gradientAngle,
      (val) => `${Math.round(val)}°`,
      (val) => updateCanvasState({ gradientAngle: val })
    );
    this.angleRange = angleObj.input;
    this.angleBadge = angleObj.badge;

    // Sheen Slider
    const sheenObj = this.createRangeInput(
      'Specular Sheen',
      0,
      1,
      0.05,
      initialState.sheenIntensity,
      (val) => `${Math.round(val * 100)}%`,
      (val) => updateCanvasState({ sheenIntensity: val })
    );
    this.sheenRange = sheenObj.input;
    this.sheenBadge = sheenObj.badge;

    // Border Width Slider
    const borderObj = this.createRangeInput(
      'Border Stroke',
      0,
      6,
      0.5,
      initialState.borderWidth,
      (val) => `${val.toFixed(1)}px`,
      (val) => updateCanvasState({ borderWidth: val })
    );
    this.borderRange = borderObj.input;
    this.borderBadge = borderObj.badge;

    slidersGrid.appendChild(sizeObj.wrapper);
    slidersGrid.appendChild(angleObj.wrapper);
    slidersGrid.appendChild(sheenObj.wrapper);
    slidersGrid.appendChild(borderObj.wrapper);

    card.appendChild(presetsSection);
    card.appendChild(topRow);
    card.appendChild(colorRow);
    card.appendChild(slidersGrid);

    this.container = card;

    // Reactivity subscriptions
    this.unsub = $canvasState.subscribe((state) => {
      this.syncState(state, card);
    });

    return card;
  }

  private syncState(state: CanvasState, card: HTMLElement): void {
    // Highlight active bg tab
    const tabs = card.querySelectorAll<HTMLButtonElement>('[data-bg-type]');
    tabs.forEach((tab) => {
      if (tab.getAttribute('data-bg-type') === state.bgType) {
        tab.className =
          'px-3 py-1 rounded-lg text-xs font-semibold transition-spring cursor-pointer bg-purple-600 text-white shadow-sm';
      } else {
        tab.className =
          'px-3 py-1 rounded-lg text-xs font-medium transition-spring cursor-pointer text-[var(--text-secondary)] hover:text-[var(--text-primary)]';
      }
    });

    // Update color pickers & hex labels
    const stop1 = state.gradientStops[0]?.color || '#8B5CF6';
    const stop2 = state.gradientStops[1]?.color || '#06B6D4';
    const iconCol = state.iconColor || '#FFFFFF';

    if (this.stop1Input && this.stop1Input.value !== stop1) this.stop1Input.value = stop1;
    if (this.stop1Hex) this.stop1Hex.textContent = stop1.toUpperCase();

    if (this.stop2Input && this.stop2Input.value !== stop2) this.stop2Input.value = stop2;
    if (this.stop2Hex) this.stop2Hex.textContent = stop2.toUpperCase();

    if (this.iconColorInput && this.iconColorInput.value !== iconCol) this.iconColorInput.value = iconCol;
    if (this.iconColorHex) this.iconColorHex.textContent = iconCol.toUpperCase();

    // Update range inputs & badges
    if (this.sizeRange && parseFloat(this.sizeRange.value) !== state.iconSizeRatio) {
      this.sizeRange.value = String(state.iconSizeRatio);
    }
    if (this.sizeBadge) this.sizeBadge.textContent = `${Math.round(state.iconSizeRatio * 100)}%`;

    if (this.angleRange && parseFloat(this.angleRange.value) !== state.gradientAngle) {
      this.angleRange.value = String(state.gradientAngle);
    }
    if (this.angleBadge) this.angleBadge.textContent = `${Math.round(state.gradientAngle)}°`;

    if (this.sheenRange && parseFloat(this.sheenRange.value) !== state.sheenIntensity) {
      this.sheenRange.value = String(state.sheenIntensity);
    }
    if (this.sheenBadge) this.sheenBadge.textContent = `${Math.round(state.sheenIntensity * 100)}%`;

    if (this.borderRange && parseFloat(this.borderRange.value) !== state.borderWidth) {
      this.borderRange.value = String(state.borderWidth);
    }
    if (this.borderBadge) this.borderBadge.textContent = `${state.borderWidth.toFixed(1)}px`;
  }

  private createColorInput(
    label: string,
    initialColor: string,
    onChange: (val: string) => void
  ): { wrapper: HTMLElement; input: HTMLInputElement; hexDisplay: HTMLElement } {
    const wrapper = document.createElement('div');
    wrapper.className =
      'flex flex-col gap-1.5 p-2 rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-hairline)]';

    const lbl = document.createElement('div');
    lbl.className = 'flex items-center justify-between';
    lbl.innerHTML = `
      <span class="text-[10px] font-semibold text-[var(--text-secondary)]">${label}</span>
      <span class="text-[9px] font-mono text-[var(--text-muted)] hex-code">${initialColor.toUpperCase()}</span>
    `;

    const hexDisplay = lbl.querySelector('.hex-code') as HTMLElement;

    const input = document.createElement('input');
    input.type = 'color';
    input.value = initialColor;
    input.className = 'w-full h-7 rounded-xl cursor-pointer p-0';
    input.addEventListener('input', (e) => {
      const val = (e.target as HTMLInputElement).value;
      if (hexDisplay) hexDisplay.textContent = val.toUpperCase();
      onChange(val);
    });

    wrapper.appendChild(lbl);
    wrapper.appendChild(input);
    return { wrapper, input, hexDisplay };
  }

  private createRangeInput(
    label: string,
    min: number,
    max: number,
    step: number,
    initialValue: number,
    formatValue: (val: number) => string,
    onChange: (val: number) => void
  ): { wrapper: HTMLElement; input: HTMLInputElement; badge: HTMLElement } {
    const wrapper = document.createElement('div');
    wrapper.className =
      'flex flex-col gap-1.5 p-2.5 rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-hairline)]';

    const header = document.createElement('div');
    header.className = 'flex items-center justify-between text-[11px]';
    header.innerHTML = `
      <span class="font-medium text-[var(--text-secondary)]">${label}</span>
      <span class="font-mono text-[10px] font-bold text-purple-400 value-badge">${formatValue(initialValue)}</span>
    `;

    const badge = header.querySelector('.value-badge') as HTMLElement;

    const input = document.createElement('input');
    input.type = 'range';
    input.min = String(min);
    input.max = String(max);
    input.step = String(step);
    input.value = String(initialValue);
    input.className = 'w-full';

    input.addEventListener('input', (e) => {
      const val = parseFloat((e.target as HTMLInputElement).value);
      if (badge) badge.textContent = formatValue(val);
      onChange(val);
    });

    wrapper.appendChild(header);
    wrapper.appendChild(input);
    return { wrapper, input, badge };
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
