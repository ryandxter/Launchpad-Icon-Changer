import { $canvasState, updateCanvasState, setBgType, setIcon, resetCanvasState } from '@/stores/canvasStore';
import { openModal } from '@/stores/uiStore';
import { ExportService } from '@/services/exportService';
import { injectIconApi } from '@/api/injectApi';
import { $selectedAppPaths, $apps } from '@/stores/appStore';
import { showToast } from '@/stores/toastStore';
import type { BackgroundType, GradientStop, CanvasState } from '@/types/canvas';

/**
 * CanvasToolbar Component
 * Controls panel for gradient colors, angle, glass shine, drop shadows, and Lucide vector icons.
 */
export class CanvasToolbar {
  private container: HTMLElement | null = null;
  private unsub: (() => void) | null = null;
  private canvasGetter?: () => HTMLCanvasElement | null;

  private stop1Input: HTMLInputElement | null = null;
  private stop1Hex: HTMLElement | null = null;
  private stop2Input: HTMLInputElement | null = null;
  private stop2Hex: HTMLElement | null = null;
  private iconColorInput: HTMLInputElement | null = null;
  private iconColorHex: HTMLElement | null = null;

  private angleRange: HTMLInputElement | null = null;
  private angleBadge: HTMLElement | null = null;
  private shineRange: HTMLInputElement | null = null;
  private shineBadge: HTMLElement | null = null;
  private shadowBlurRange: HTMLInputElement | null = null;
  private shadowBlurBadge: HTMLElement | null = null;
  private scaleRange: HTMLInputElement | null = null;
  private scaleBadge: HTMLElement | null = null;
  private strokeRange: HTMLInputElement | null = null;
  private strokeBadge: HTMLElement | null = null;

  constructor(canvasGetter?: () => HTMLCanvasElement | null) {
    this.canvasGetter = canvasGetter;
  }

  public render(): HTMLElement {
    const card = document.createElement('div');
    card.id = 'canvas-toolbar-card';
    card.className =
      'bg-surface-container-lowest/50 border border-glass-border rounded-xl p-5 flex flex-col gap-4 shadow-sm w-full select-none';

    // 1. Presets Bar
    const presetsSection = document.createElement('div');
    presetsSection.className = 'flex items-center gap-2 overflow-x-auto pb-1 no-scrollbar';

    const presets: Array<{ name: string; stops: GradientStop[]; angle: number; bg: BackgroundType }> = [
      {
        name: 'Forest Jade',
        angle: 135,
        bg: 'gradient-linear',
        stops: [
          { offset: 0, color: '#4a7c59' },
          { offset: 1, color: '#39656d' },
        ],
      },
      {
        name: 'Teal Cyan',
        angle: 135,
        bg: 'gradient-linear',
        stops: [
          { offset: 0, color: '#22D3EE' },
          { offset: 1, color: '#0284C7' },
        ],
      },
      {
        name: 'Liquid Pink',
        angle: 135,
        bg: 'gradient-linear',
        stops: [
          { offset: 0, color: '#F472B6' },
          { offset: 1, color: '#A855F7' },
        ],
      },
      {
        name: 'Obsidian Slate',
        angle: 180,
        bg: 'gradient-linear',
        stops: [
          { offset: 0, color: '#263a2d' },
          { offset: 1, color: '#0e1711' },
        ],
      },
      {
        name: 'Frosted Glass',
        angle: 135,
        bg: 'glass',
        stops: [
          { offset: 0, color: '#f8fbf2' },
          { offset: 1, color: '#e6e8e2' },
        ],
      },
    ];

    for (const preset of presets) {
      const btn = document.createElement('button');
      btn.className =
        'px-3 py-1 rounded-full bg-surface-container-lowest text-on-surface-variant hover:bg-surface-container text-[11px] font-semibold whitespace-nowrap transition-colors border border-glass-border shadow-sm cursor-pointer';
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

    // 2. Background Type Selector & Icon Trigger
    const topRow = document.createElement('div');
    topRow.className = 'flex flex-wrap items-center justify-between gap-2';

    const bgTabs = document.createElement('div');
    bgTabs.className = 'flex items-center gap-1 p-1 rounded-full bg-surface-container border border-glass-border';

    const bgTypes: Array<{ type: BackgroundType; label: string }> = [
      { type: 'gradient-linear', label: 'Linear' },
      { type: 'gradient-radial', label: 'Radial' },
      { type: 'solid', label: 'Solid' },
      { type: 'glass', label: 'Glass' },
    ];

    for (const item of bgTypes) {
      const tabBtn = document.createElement('button');
      tabBtn.className =
        'px-3 py-1 rounded-full text-caption font-semibold transition-colors cursor-pointer text-on-surface-variant';
      tabBtn.textContent = item.label;
      tabBtn.setAttribute('data-bg-type', item.type);
      tabBtn.addEventListener('click', () => setBgType(item.type));
      bgTabs.appendChild(tabBtn);
    }

    const chooseIconBtn = document.createElement('button');
    chooseIconBtn.className =
      'px-3 py-1.5 rounded-full bg-primary text-on-primary font-semibold text-caption hover:opacity-90 transition-opacity shadow-sm cursor-pointer flex items-center gap-1.5';
    chooseIconBtn.innerHTML = `
      <span class="material-symbols-outlined text-[16px]">palette</span>
      <span>Choose Lucide Icon</span>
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
    const stop1 = initialState.gradientStops[0]?.color || '#4a7c59';
    const stop2 = initialState.gradientStops[1]?.color || '#39656d';
    const iconCol = initialState.iconColor || '#FFFFFF';

    const stop1Obj = this.createColorInput('Start Color', stop1, (color) => {
      const stops = [...$canvasState.get().gradientStops];
      if (stops[0]) stops[0] = { ...stops[0], color };
      updateCanvasState({ gradientStops: stops, solidColor: color });
    });
    this.stop1Input = stop1Obj.input;
    this.stop1Hex = stop1Obj.hexDisplay;

    const stop2Obj = this.createColorInput('End Color', stop2, (color) => {
      const stops = [...$canvasState.get().gradientStops];
      if (stops[1]) stops[1] = { ...stops[1], color };
      updateCanvasState({ gradientStops: stops });
    });
    this.stop2Input = stop2Obj.input;
    this.stop2Hex = stop2Obj.hexDisplay;

    const iconColorObj = this.createColorInput('Icon Color', iconCol, (color) => {
      updateCanvasState({ iconColor: color });
    });
    this.iconColorInput = iconColorObj.input;
    this.iconColorHex = iconColorObj.hexDisplay;

    colorRow.appendChild(stop1Obj.wrapper);
    colorRow.appendChild(stop2Obj.wrapper);
    colorRow.appendChild(iconColorObj.wrapper);

    // 4. Sliders Controls matching user reference
    const slidersContainer = document.createElement('div');
    slidersContainer.className = 'flex flex-col gap-3 pt-2 border-t border-glass-border';

    // Gradient Angle / Position Slider
    const angleObj = this.createRangeControl(
      'Gradient Position / Angle',
      0,
      360,
      1,
      initialState.gradientAngle ?? 135,
      (val) => `${Math.round(val)}°`,
      (val) => updateCanvasState({ gradientAngle: val })
    );
    this.angleRange = angleObj.input;
    this.angleBadge = angleObj.badge;

    // Glass Shine Slider
    const shineObj = this.createRangeControl(
      'Glass Shine',
      0,
      100,
      1,
      Math.round((initialState.sheenIntensity ?? 0.3) * 100),
      (val) => `${Math.round(val)}%`,
      (val) => updateCanvasState({ sheenIntensity: val / 100 })
    );
    this.shineRange = shineObj.input;
    this.shineBadge = shineObj.badge;

    // Drop Shadow Blur
    const shadowObj = this.createRangeControl(
      'Drop Shadow Blur',
      0,
      50,
      1,
      initialState.shadowBlur ?? 20,
      (val) => `${Math.round(val)}px`,
      (val) => updateCanvasState({ shadowBlur: val })
    );
    this.shadowBlurRange = shadowObj.input;
    this.shadowBlurBadge = shadowObj.badge;

    // Vector Icon Scale
    const scaleObj = this.createRangeControl(
      'Icon Scale',
      20,
      90,
      1,
      Math.round((initialState.iconSizeRatio ?? 0.48) * 100),
      (val) => `${Math.round(val)}%`,
      (val) => updateCanvasState({ iconSizeRatio: val / 100 })
    );
    this.scaleRange = scaleObj.input;
    this.scaleBadge = scaleObj.badge;

    // Vector Stroke Width
    const strokeObj = this.createRangeControl(
      'Stroke Width',
      1,
      8,
      0.5,
      initialState.iconStrokeWidth ?? 2,
      (val) => `${val.toFixed(1)}px`,
      (val) => updateCanvasState({ iconStrokeWidth: val })
    );
    this.strokeRange = strokeObj.input;
    this.strokeBadge = strokeObj.badge;

    const slidersGrid = document.createElement('div');
    slidersGrid.className = 'grid grid-cols-1 md:grid-cols-2 gap-3';
    slidersGrid.appendChild(angleObj.wrapper);
    slidersGrid.appendChild(shineObj.wrapper);
    slidersGrid.appendChild(shadowObj.wrapper);
    slidersGrid.appendChild(scaleObj.wrapper);
    slidersGrid.appendChild(strokeObj.wrapper);

    slidersContainer.appendChild(slidersGrid);

    // 5. Symbol Quick Picker Chips
    const symbolsWrapper = document.createElement('div');
    symbolsWrapper.className = 'flex flex-col gap-2 pt-2 border-t border-glass-border';

    const symbolsHeader = document.createElement('div');
    symbolsHeader.className = 'flex items-center justify-between text-caption font-semibold text-on-surface-variant';
    symbolsHeader.innerHTML = `<span>Quick Symbols</span>`;

    const symbolsGrid = document.createElement('div');
    symbolsGrid.className = 'flex flex-wrap gap-1.5';

    const quickSymbols = [
      { name: 'terminal', symbol: '❯_', path: 'M4 17l6-6-6-6M12 19h8' },
      { name: 'sparkles', symbol: '✨', path: 'M9.937 15.5A2 2 0 0 0 8.5 14.063l-6.135-1.582a.5.5 0 0 1 0-.962L8.5 9.936A2 2 0 0 0 9.937 8.5l1.582-6.135a.5.5 0 0 1 .963 0L14.063 8.5A2 2 0 0 0 15.5 9.937l6.135 1.581a.5.5 0 0 1 0 .964L15.5 14.063a2 2 0 0 0-1.437 1.437l-1.582 6.135a.5.5 0 0 1-.963 0z' },
      { name: 'code', symbol: '💻', path: 'M16 18l6-6-6-6M8 6l-6 6 6 6' },
      { name: 'cpu', symbol: '⚡', path: 'M4 4h16v16H4zM9 9h6v6H9zM9 1v3M15 1v3M9 20v3M15 20v3M20 9h3M20 14h3M1 9h3M1 14h3' },
      { name: 'music', symbol: '🎵', path: 'M9 18V5l12-2v13M9 18a3 3 0 1 1-6 0 3 3 0 0 1 6 0zM21 16a3 3 0 1 1-6 0 3 3 0 0 1 6 0z' },
      { name: 'globe', symbol: '🌐', path: 'M12 2a10 10 0 1 0 10 10A10 10 0 0 0 12 2zm0 18a8 8 0 1 1 8-8 8 8 0 0 1-8 8zm-1-15.93a8 8 0 0 0-5.93 6.93h11.86A8 8 0 0 0 11 4.07z' },
      { name: 'shield', symbol: '🛡️', path: 'M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z' },
      { name: 'rocket', symbol: '🚀', path: 'M4.5 16.5c-1.5 1.26-2 5-2 5s3.74-.5 5-2c.71-.84.7-2.13-.09-2.91a2.18 2.18 0 0 0-2.91-.09zM12 15l-3-3a22 22 0 0 1 2-3.95A12.88 12.88 0 0 1 22 2c0 2.72-.78 7.5-6 11a22.35 22.35 0 0 1-4 2z' },
      { name: 'palette', symbol: '🎨', path: 'M12 2a10 10 0 0 0 0 20c1.66 0 3-1.34 3-3 0-.41-.17-.79-.44-1.06-.28-.28-.44-.65-.44-1.06 0-1.66 1.34-3 3-3h1.88c2.76 0 5-2.24 5-5 0-4.42-4.03-8-9-8z' },
    ];

    for (const qs of quickSymbols) {
      const chip = document.createElement('button');
      chip.className =
        'w-8 h-8 rounded-lg bg-surface-container-lowest hover:bg-surface-container border border-glass-border flex items-center justify-center text-xs transition-colors shadow-sm cursor-pointer';
      chip.title = qs.name;
      chip.textContent = qs.symbol;
      chip.addEventListener('click', () => {
        setIcon(qs.name, qs.path);
        showToast({
          title: 'Glyph Updated',
          message: `Switched symbol to ${qs.name}`,
          type: 'info',
        });
      });
      symbolsGrid.appendChild(chip);
    }

    symbolsWrapper.appendChild(symbolsHeader);
    symbolsWrapper.appendChild(symbolsGrid);

    // 6. Action Toolbar Buttons
    const actionsBar = document.createElement('div');
    actionsBar.className = 'grid grid-cols-2 sm:grid-cols-4 gap-2 pt-2 border-t border-glass-border';

    const resetBtn = document.createElement('button');
    resetBtn.className =
      'py-2 px-3 rounded-lg bg-surface-container-lowest text-on-surface-variant hover:bg-surface-container text-caption font-semibold transition-colors border border-glass-border shadow-sm cursor-pointer text-center';
    resetBtn.textContent = 'Reset Canvas';
    resetBtn.addEventListener('click', () => resetCanvasState());

    const exportPngBtn = document.createElement('button');
    exportPngBtn.className =
      'py-2 px-3 rounded-lg bg-surface-container-lowest text-on-surface-variant hover:bg-surface-container text-caption font-semibold transition-colors border border-glass-border shadow-sm cursor-pointer text-center';
    exportPngBtn.textContent = 'Export 1024px';
    exportPngBtn.addEventListener('click', () => {
      const canvas = this.canvasGetter ? this.canvasGetter() : null;
      if (canvas) {
        ExportService.downloadCanvasPng(canvas, 'macos-squircle-1024.png');
      }
    });

    const export512Btn = document.createElement('button');
    export512Btn.className =
      'py-2 px-3 rounded-lg bg-surface-container-lowest text-on-surface-variant hover:bg-surface-container text-caption font-semibold transition-colors border border-glass-border shadow-sm cursor-pointer text-center';
    export512Btn.textContent = 'Export 512px';
    export512Btn.addEventListener('click', () => {
      const canvas = this.canvasGetter ? this.canvasGetter() : null;
      if (canvas) {
        ExportService.downloadScaledCanvasPng(canvas, 512, 'macos-squircle-512.png');
      }
    });

    const injectAppBtn = document.createElement('button');
    injectAppBtn.className =
      'py-2 px-3 rounded-lg bg-primary text-on-primary text-caption font-semibold hover:opacity-90 transition-opacity shadow-sm cursor-pointer text-center col-span-2 sm:col-span-1';
    injectAppBtn.textContent = 'Inject App';
    injectAppBtn.addEventListener('click', async () => {
      const selected = Array.from($selectedAppPaths.get());
      if (selected.length === 0) {
        showToast({
          title: 'No App Selected',
          message: 'Please select an application from the left column first.',
          type: 'warning',
        });
        return;
      }
      const canvas = this.canvasGetter ? this.canvasGetter() : null;
      const iconB64 = canvas ? canvas.toDataURL('image/png') : undefined;
      const targetApp = $apps.get().find((a) => a.path === selected[0]);

      if (targetApp) {
        try {
          const res = await injectIconApi({
            app_path: targetApp.path,
            app_name: targetApp.name,
            icon_b64: iconB64,
            refresh: true,
          });
          if (res.success || !res.error) {
            showToast({
              title: 'Icon Injected',
              message: `Updated icon for ${targetApp.name}!`,
              type: 'success',
            });
          }
        } catch {
          showToast({
            title: 'Error',
            message: 'Could not apply icon to app.',
            type: 'error',
          });
        }
      }
    });

    const copyClipboardBtn = document.createElement('button');
    copyClipboardBtn.className =
      'py-2 px-3 rounded-lg bg-surface-container-lowest text-on-surface-variant hover:bg-surface-container text-caption font-semibold transition-colors border border-glass-border shadow-sm cursor-pointer text-center';
    copyClipboardBtn.textContent = 'Copy Image';
    copyClipboardBtn.addEventListener('click', async () => {
      const canvas = this.canvasGetter ? this.canvasGetter() : null;
      if (canvas) {
        await ExportService.copyCanvasImageToClipboard(canvas);
      }
    });

    actionsBar.appendChild(resetBtn);
    actionsBar.appendChild(copyClipboardBtn);
    actionsBar.appendChild(exportPngBtn);
    actionsBar.appendChild(export512Btn);
    actionsBar.appendChild(injectAppBtn);

    card.appendChild(presetsSection);
    card.appendChild(topRow);
    card.appendChild(colorRow);
    card.appendChild(slidersContainer);
    card.appendChild(symbolsWrapper);
    card.appendChild(actionsBar);

    this.container = card;

    // Reactivity
    this.unsub = $canvasState.subscribe((state) => {
      this.syncState(state, card);
    });

    return card;
  }

  private syncState(state: CanvasState, card: HTMLElement): void {
    const tabs = card.querySelectorAll<HTMLButtonElement>('[data-bg-type]');
    tabs.forEach((tab) => {
      if (tab.getAttribute('data-bg-type') === state.bgType) {
        tab.className =
          'px-3 py-1 rounded-full text-caption font-semibold transition-colors cursor-pointer bg-primary text-on-primary shadow-sm';
      } else {
        tab.className =
          'px-3 py-1 rounded-full text-caption font-semibold transition-colors cursor-pointer text-on-surface-variant hover:text-on-surface';
      }
    });

    const stop1 = state.gradientStops[0]?.color || '#4a7c59';
    const stop2 = state.gradientStops[1]?.color || '#39656d';
    const iconCol = state.iconColor || '#FFFFFF';

    if (this.stop1Input && this.stop1Input.value !== stop1) this.stop1Input.value = stop1;
    if (this.stop1Hex) this.stop1Hex.textContent = stop1.toUpperCase();

    if (this.stop2Input && this.stop2Input.value !== stop2) this.stop2Input.value = stop2;
    if (this.stop2Hex) this.stop2Hex.textContent = stop2.toUpperCase();

    if (this.iconColorInput && this.iconColorInput.value !== iconCol) this.iconColorInput.value = iconCol;
    if (this.iconColorHex) this.iconColorHex.textContent = iconCol.toUpperCase();

    if (this.angleRange && parseFloat(this.angleRange.value) !== state.gradientAngle) {
      this.angleRange.value = String(state.gradientAngle);
    }
    if (this.angleBadge) this.angleBadge.textContent = `${Math.round(state.gradientAngle)}°`;

    const shinePercent = Math.round((state.sheenIntensity ?? 0.3) * 100);
    if (this.shineRange && parseInt(this.shineRange.value) !== shinePercent) {
      this.shineRange.value = String(shinePercent);
    }
    if (this.shineBadge) this.shineBadge.textContent = `${shinePercent}%`;

    if (this.shadowBlurRange && parseFloat(this.shadowBlurRange.value) !== state.shadowBlur) {
      this.shadowBlurRange.value = String(state.shadowBlur);
    }
    if (this.shadowBlurBadge) this.shadowBlurBadge.textContent = `${Math.round(state.shadowBlur)}px`;

    const scalePercent = Math.round((state.iconSizeRatio ?? 0.48) * 100);
    if (this.scaleRange && parseInt(this.scaleRange.value) !== scalePercent) {
      this.scaleRange.value = String(scalePercent);
    }
    if (this.scaleBadge) this.scaleBadge.textContent = `${scalePercent}%`;

    if (this.strokeRange && parseFloat(this.strokeRange.value) !== state.iconStrokeWidth) {
      this.strokeRange.value = String(state.iconStrokeWidth);
    }
    if (this.strokeBadge) this.strokeBadge.textContent = `${state.iconStrokeWidth.toFixed(1)}px`;
  }

  private createColorInput(
    label: string,
    initialColor: string,
    onChange: (val: string) => void
  ): { wrapper: HTMLElement; input: HTMLInputElement; hexDisplay: HTMLElement } {
    const wrapper = document.createElement('div');
    wrapper.className =
      'flex flex-col gap-1 p-2 rounded-lg bg-surface-container-lowest border border-glass-border shadow-sm';

    const lbl = document.createElement('div');
    lbl.className = 'flex items-center justify-between';
    lbl.innerHTML = `
      <span class="text-[10px] font-semibold text-on-surface-variant">${label}</span>
      <span class="text-[9px] font-mono text-outline hex-code">${initialColor.toUpperCase()}</span>
    `;

    const hexDisplay = lbl.querySelector('.hex-code') as HTMLElement;

    const input = document.createElement('input');
    input.type = 'color';
    input.value = initialColor;
    input.className = 'w-full h-6 rounded-md cursor-pointer p-0';
    input.addEventListener('input', (e) => {
      const val = (e.target as HTMLInputElement).value;
      if (hexDisplay) hexDisplay.textContent = val.toUpperCase();
      onChange(val);
    });

    wrapper.appendChild(lbl);
    wrapper.appendChild(input);
    return { wrapper, input, hexDisplay };
  }

  private createRangeControl(
    label: string,
    min: number,
    max: number,
    step: number,
    initialValue: number,
    formatValue: (val: number) => string,
    onChange: (val: number) => void
  ): { wrapper: HTMLElement; input: HTMLInputElement; badge: HTMLElement } {
    const wrapper = document.createElement('div');
    wrapper.className = 'flex flex-col gap-1';

    const header = document.createElement('div');
    header.className = 'flex justify-between items-center mb-1';
    header.innerHTML = `
      <label class="font-label-md text-caption text-on-surface-variant">${label}</label>
      <span class="font-label-md text-caption text-primary value-badge">${formatValue(initialValue)}</span>
    `;

    const badge = header.querySelector('.value-badge') as HTMLElement;

    const input = document.createElement('input');
    input.type = 'range';
    input.min = String(min);
    input.max = String(max);
    input.step = String(step);
    input.value = String(initialValue);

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
