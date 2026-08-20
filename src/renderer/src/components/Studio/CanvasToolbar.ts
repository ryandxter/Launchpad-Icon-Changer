import { BaseComponent } from '../Common/BaseComponent';
import {
  $canvasState,
  updateCanvasState,
  setBgType,
  setSolidColor,
  setIcon,
  setCustomImage,
  updateImageTransform,
  updateIconTransform,
  resetCanvasState,
} from '@/stores/canvasStore';
import { openModal } from '@/stores/uiStore';
import { ExportService } from '@/services/exportService';
import { injectIconApi } from '@/api/injectApi';
import { $selectedAppPaths, $apps } from '@/stores/appStore';
import { showToast } from '@/stores/toastStore';
import { GradientEditor } from './GradientEditor';
import { AngleDial } from './AngleDial';
import type { BackgroundType, GradientStop, CanvasState } from '@/types/canvas';

/**
 * CanvasToolbar Component
 * Complete controls panel for gradients, materials, dropped image transforms,
 * vector icon glyphs, and high-resolution export pipelines.
 */
export class CanvasToolbar extends BaseComponent {
  private canvasGetter?: () => HTMLCanvasElement | null;
  private gradientEditor: GradientEditor | null = null;
  private angleDial: AngleDial | null = null;

  // Sliders and badges
  private shineRange: HTMLInputElement | null = null;
  private shineBadge: HTMLElement | null = null;
  private shadowBlurRange: HTMLInputElement | null = null;
  private shadowBlurBadge: HTMLElement | null = null;
  private scaleRange: HTMLInputElement | null = null;
  private scaleBadge: HTMLElement | null = null;
  private strokeRange: HTMLInputElement | null = null;
  private strokeBadge: HTMLElement | null = null;
  private iconOffsetXRange: HTMLInputElement | null = null;
  private iconOffsetXBadge: HTMLElement | null = null;
  private iconOffsetYRange: HTMLInputElement | null = null;
  private iconOffsetYBadge: HTMLElement | null = null;
  private iconColorInput: HTMLInputElement | null = null;
  private iconColorHex: HTMLElement | null = null;

  // Image controls
  private imageControlsSection: HTMLElement | null = null;
  private gradientControlsSection: HTMLElement | null = null;
  private solidControlsSection: HTMLElement | null = null;
  private imageScaleRange: HTMLInputElement | null = null;
  private imageScaleBadge: HTMLElement | null = null;
  private imageOffsetXRange: HTMLInputElement | null = null;
  private imageOffsetXBadge: HTMLElement | null = null;
  private imageOffsetYRange: HTMLInputElement | null = null;
  private imageOffsetYBadge: HTMLElement | null = null;
  private imageBgInput: HTMLInputElement | null = null;
  private solidColorInput: HTMLInputElement | null = null;
  private solidColorHex: HTMLElement | null = null;

  constructor(canvasGetter?: () => HTMLCanvasElement | null) {
    super();
    this.canvasGetter = canvasGetter;
  }

  public render(): HTMLElement {
    const card = document.createElement('div');
    card.id = 'canvas-toolbar-card';
    card.className =
      'bg-surface-container-lowest/50 border border-glass-border rounded-xl p-4 md:p-5 flex flex-col gap-4 shadow-sm w-full select-none';

    // 1. Curated Apple Pro Display XDR & Sequoia Presets Bar
    const presetsSection = document.createElement('div');
    presetsSection.className = 'flex items-center gap-1.5 overflow-x-auto pb-1 no-scrollbar';

    const presets: Array<{
      name: string;
      stops: GradientStop[];
      angle: number;
      bg: BackgroundType;
    }> = [
      {
        name: 'Deep Obsidian',
        angle: 180,
        bg: 'gradient-linear',
        stops: [
          { offset: 0, color: '#18181b' },
          { offset: 1, color: '#09090b' },
        ],
      },
      {
        name: 'Space Gray',
        angle: 135,
        bg: 'gradient-linear',
        stops: [
          { offset: 0, color: '#374151' },
          { offset: 1, color: '#111827' },
        ],
      },
      {
        name: 'Pure Titanium',
        angle: 135,
        bg: 'gradient-linear',
        stops: [
          { offset: 0, color: '#e5e7eb' },
          { offset: 1, color: '#4b5563' },
        ],
      },
      {
        name: 'Silver Foil',
        angle: 135,
        bg: 'gradient-linear',
        stops: [
          { offset: 0, color: '#f3f4f6' },
          { offset: 1, color: '#9ca3af' },
        ],
      },
      {
        name: 'Midnight Blue',
        angle: 145,
        bg: 'gradient-linear',
        stops: [
          { offset: 0, color: '#1e1b4b' },
          { offset: 1, color: '#0f172a' },
        ],
      },
      {
        name: 'Forest Jade',
        angle: 135,
        bg: 'gradient-linear',
        stops: [
          { offset: 0, color: '#14532d' },
          { offset: 1, color: '#064e3b' },
        ],
      },
      {
        name: 'Sunset Flame',
        angle: 135,
        bg: 'gradient-linear',
        stops: [
          { offset: 0, color: '#ea580c' },
          { offset: 1, color: '#c2410c' },
        ],
      },
      {
        name: 'Cyber Neon',
        angle: 135,
        bg: 'gradient-linear',
        stops: [
          { offset: 0, color: '#8b5cf6' },
          { offset: 1, color: '#06b6d4' },
        ],
      },
      {
        name: 'Frosted Glass',
        angle: 135,
        bg: 'glass',
        stops: [
          { offset: 0, color: '#ffffff' },
          { offset: 1, color: '#e4e4e7' },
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
          activeStopIndex: 0,
        });
      });
      presetsSection.appendChild(btn);
    }

    // 2. Background Type Mode Selector & Lucide Picker Trigger
    const topRow = document.createElement('div');
    topRow.className = 'flex flex-wrap items-center justify-between gap-2';

    const bgTabs = document.createElement('div');
    bgTabs.className =
      'flex items-center gap-1 p-1 rounded-full bg-surface-container border border-glass-border';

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
      <span>Choose Lucide Icon (1,500+)</span>
    `;
    chooseIconBtn.addEventListener('click', () => {
      openModal('lucide-picker');
    });

    topRow.appendChild(bgTabs);
    topRow.appendChild(chooseIconBtn);

    // 3. Dynamic Center Controls (Gradient / Solid / Image)
    const dynamicCenter = document.createElement('div');
    dynamicCenter.className = 'flex flex-col gap-3';

    // 3a. Gradient Controls (GradientEditor + AngleDial)
    const gradientWrapper = document.createElement('div');
    gradientWrapper.className = 'flex flex-col gap-3 gradient-controls';
    this.gradientEditor = this.registerChild(new GradientEditor());
    this.angleDial = this.registerChild(new AngleDial());

    gradientWrapper.appendChild(this.gradientEditor.render());
    gradientWrapper.appendChild(this.angleDial.render());
    this.gradientControlsSection = gradientWrapper;

    // 3b. Solid Color Controls
    const solidWrapper = document.createElement('div');
    solidWrapper.className = 'hidden flex-col gap-2 p-3 rounded-lg bg-surface-container border border-glass-border solid-controls';
    const solidHeader = document.createElement('div');
    solidHeader.className = 'flex items-center justify-between text-[11px] font-semibold text-on-surface-variant';
    solidHeader.innerHTML = `
      <span>Solid Background Color</span>
      <span class="font-mono text-outline solid-hex-code">#1E293B</span>
    `;
    this.solidColorHex = solidHeader.querySelector('.solid-hex-code') as HTMLElement;

    const solidColorInput = document.createElement('input');
    solidColorInput.type = 'color';
    solidColorInput.value = '#1E293B';
    solidColorInput.className = 'w-full h-8 rounded cursor-pointer p-0 bg-transparent';
    solidColorInput.addEventListener('input', (e) => {
      const val = (e.target as HTMLInputElement).value;
      if (this.solidColorHex) this.solidColorHex.textContent = val.toUpperCase();
      setSolidColor(val);
    });
    this.solidColorInput = solidColorInput;

    solidWrapper.appendChild(solidHeader);
    solidWrapper.appendChild(solidColorInput);
    this.solidControlsSection = solidWrapper;

    // 3c. Dropped Image Transformation Controls
    const imageWrapper = document.createElement('div');
    imageWrapper.className = 'hidden flex-col gap-3 p-3 rounded-lg bg-surface-container border border-glass-border image-controls';

    const imageHeader = document.createElement('div');
    imageHeader.className = 'flex items-center justify-between';
    imageHeader.innerHTML = `
      <span class="text-[11px] font-semibold text-on-surface uppercase tracking-wider">Smart Squircle Masking</span>
      <button class="reset-image-btn px-2 py-0.5 rounded text-[10px] font-semibold bg-surface-container-high text-on-surface hover:bg-surface-container-highest transition-colors cursor-pointer">
        Reset to Gradient
      </button>
    `;
    imageHeader.querySelector('.reset-image-btn')?.addEventListener('click', () => {
      setCustomImage(null);
    });

    const imgScaleObj = this.createRangeControl(
      'Image Scale',
      20,
      200,
      1,
      100,
      (val) => `${Math.round(val)}%`,
      (val) => {
        const state = $canvasState.get();
        updateImageTransform(val / 100, state.imageOffsetX, state.imageOffsetY);
      }
    );
    this.imageScaleRange = imgScaleObj.input;
    this.imageScaleBadge = imgScaleObj.badge;

    const imgOffsetXObj = this.createRangeControl(
      'Horizontal Offset (X)',
      -100,
      100,
      1,
      0,
      (val) => `${Math.round(val)}px`,
      (val) => {
        const state = $canvasState.get();
        updateImageTransform(state.imageScale, val, state.imageOffsetY);
      }
    );
    this.imageOffsetXRange = imgOffsetXObj.input;
    this.imageOffsetXBadge = imgOffsetXObj.badge;

    const imgOffsetYObj = this.createRangeControl(
      'Vertical Offset (Y)',
      -100,
      100,
      1,
      0,
      (val) => `${Math.round(val)}px`,
      (val) => {
        const state = $canvasState.get();
        updateImageTransform(state.imageScale, state.imageOffsetX, val);
      }
    );
    this.imageOffsetYRange = imgOffsetYObj.input;
    this.imageOffsetYBadge = imgOffsetYObj.badge;

    const imgBgRow = document.createElement('div');
    imgBgRow.className = 'flex items-center justify-between gap-2';
    imgBgRow.innerHTML = `
      <span class="text-[10px] font-semibold text-on-surface-variant">Underlay Background</span>
    `;
    const imgBgInput = document.createElement('input');
    imgBgInput.type = 'color';
    imgBgInput.value = '#000000';
    imgBgInput.className = 'w-7 h-7 rounded cursor-pointer p-0 bg-transparent';
    imgBgInput.addEventListener('input', (e) => {
      const val = (e.target as HTMLInputElement).value;
      updateCanvasState({ imageBgFill: val });
    });
    this.imageBgInput = imgBgInput;
    imgBgRow.appendChild(imgBgInput);

    const imgSlidersGrid = document.createElement('div');
    imgSlidersGrid.className = 'grid grid-cols-1 md:grid-cols-2 gap-2.5';
    imgSlidersGrid.appendChild(imgScaleObj.wrapper);
    imgSlidersGrid.appendChild(imgOffsetXObj.wrapper);
    imgSlidersGrid.appendChild(imgOffsetYObj.wrapper);
    imgSlidersGrid.appendChild(imgBgRow);

    imageWrapper.appendChild(imageHeader);
    imageWrapper.appendChild(imgSlidersGrid);
    this.imageControlsSection = imageWrapper;

    dynamicCenter.appendChild(gradientWrapper);
    dynamicCenter.appendChild(solidWrapper);
    dynamicCenter.appendChild(imageWrapper);

    // 4. Parameter Sliders (Shine, Drop Shadow, Icon Scale, Stroke Width, Offsets)
    const slidersSection = document.createElement('div');
    slidersSection.className = 'flex flex-col gap-3 pt-2 border-t border-glass-border';

    const initialState = $canvasState.get();

    // Glass Shine
    const shineObj = this.createRangeControl(
      'Glass Shine',
      0,
      100,
      1,
      Math.round((initialState.sheenIntensity ?? 0.4) * 100),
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
      initialState.shadowBlur ?? 24,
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

    // Vector Offset X
    const iconOffsetXObj = this.createRangeControl(
      'Icon Offset X',
      -100,
      100,
      1,
      initialState.iconOffsetX ?? 0,
      (val) => `${Math.round(val)}px`,
      (val) => {
        const s = $canvasState.get();
        updateIconTransform(s.iconSizeRatio, s.iconStrokeWidth, val, s.iconOffsetY);
      }
    );
    this.iconOffsetXRange = iconOffsetXObj.input;
    this.iconOffsetXBadge = iconOffsetXObj.badge;

    // Vector Offset Y
    const iconOffsetYObj = this.createRangeControl(
      'Icon Offset Y',
      -100,
      100,
      1,
      initialState.iconOffsetY ?? 0,
      (val) => `${Math.round(val)}px`,
      (val) => {
        const s = $canvasState.get();
        updateIconTransform(s.iconSizeRatio, s.iconStrokeWidth, s.iconOffsetX, val);
      }
    );
    this.iconOffsetYRange = iconOffsetYObj.input;
    this.iconOffsetYBadge = iconOffsetYObj.badge;

    // Icon Color Swatch
    const iconColorObj = this.createColorInput(
      'Icon Color',
      initialState.iconColor || '#FFFFFF',
      (color) => {
        updateCanvasState({ iconColor: color });
      }
    );
    this.iconColorInput = iconColorObj.input;
    this.iconColorHex = iconColorObj.hexDisplay;

    const slidersGrid = document.createElement('div');
    slidersGrid.className = 'grid grid-cols-1 md:grid-cols-2 gap-3';
    slidersGrid.appendChild(shineObj.wrapper);
    slidersGrid.appendChild(shadowObj.wrapper);
    slidersGrid.appendChild(scaleObj.wrapper);
    slidersGrid.appendChild(strokeObj.wrapper);
    slidersGrid.appendChild(iconOffsetXObj.wrapper);
    slidersGrid.appendChild(iconOffsetYObj.wrapper);
    slidersGrid.appendChild(iconColorObj.wrapper);

    slidersSection.appendChild(slidersGrid);

    // 5. Symbol Quick Picker Chips
    const symbolsWrapper = document.createElement('div');
    symbolsWrapper.className = 'flex flex-col gap-2 pt-2 border-t border-glass-border';

    const symbolsHeader = document.createElement('div');
    symbolsHeader.className =
      'flex items-center justify-between text-caption font-semibold text-on-surface-variant';
    symbolsHeader.innerHTML = `<span>Quick Symbols</span>`;

    const symbolsGrid = document.createElement('div');
    symbolsGrid.className = 'flex flex-wrap gap-1.5';

    const quickSymbols = [
      { name: 'terminal', symbol: '❯_', path: 'M4 17l6-6-6-6M12 19h8' },
      {
        name: 'sparkles',
        symbol: '✨',
        path: 'M9.937 15.5A2 2 0 0 0 8.5 14.063l-6.135-1.582a.5.5 0 0 1 0-.962L8.5 9.936A2 2 0 0 0 9.937 8.5l1.582-6.135a.5.5 0 0 1 .963 0L14.063 8.5A2 2 0 0 0 15.5 9.937l6.135 1.581a.5.5 0 0 1 0 .964L15.5 14.063a2 2 0 0 0-1.437 1.437l-1.582 6.135a.5.5 0 0 1-.963 0z',
      },
      { name: 'code', symbol: '💻', path: 'M16 18l6-6-6-6M8 6l-6 6 6 6' },
      {
        name: 'cpu',
        symbol: '⚡',
        path: 'M4 4h16v16H4zM9 9h6v6H9zM9 1v3M15 1v3M9 20v3M15 20v3M20 9h3M20 14h3M1 9h3M1 14h3',
      },
      {
        name: 'music',
        symbol: '🎵',
        path: 'M9 18V5l12-2v13M9 18a3 3 0 1 1-6 0 3 3 0 0 1 6 0zM21 16a3 3 0 1 1-6 0 3 3 0 0 1 6 0z',
      },
      {
        name: 'globe',
        symbol: '🌐',
        path: 'M12 2a10 10 0 1 0 10 10A10 10 0 0 0 12 2zm0 18a8 8 0 1 1 8-8 8 8 0 0 1-8 8zm-1-15.93a8 8 0 0 0-5.93 6.93h11.86A8 8 0 0 0 11 4.07z',
      },
      { name: 'shield', symbol: '🛡️', path: 'M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z' },
      {
        name: 'rocket',
        symbol: '🚀',
        path: 'M4.5 16.5c-1.5 1.26-2 5-2 5s3.74-.5 5-2c.71-.84.7-2.13-.09-2.91a2.18 2.18 0 0 0-2.91-.09zM12 15l-3-3a22 22 0 0 1 2-3.95A12.88 12.88 0 0 1 22 2c0 2.72-.78 7.5-6 11a22.35 22.35 0 0 1-4 2z',
      },
      {
        name: 'palette',
        symbol: '🎨',
        path: 'M12 2a10 10 0 0 0 0 20c1.66 0 3-1.34 3-3 0-.41-.17-.79-.44-1.06-.28-.28-.44-.65-.44-1.06 0-1.66 1.34-3 3-3h1.88c2.76 0 5-2.24 5-5 0-4.42-4.03-8-9-8z',
      },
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

    // 6. Complete Export Trio & Actions Toolbar Grid
    const actionsBar = document.createElement('div');
    actionsBar.className =
      'grid grid-cols-2 sm:grid-cols-4 gap-2 pt-2 border-t border-glass-border';

    const copyClipboardBtn = document.createElement('button');
    copyClipboardBtn.className =
      'py-2 px-3 rounded-lg bg-surface-container-lowest text-on-surface-variant hover:bg-surface-container text-caption font-semibold transition-colors border border-glass-border shadow-sm cursor-pointer text-center';
    copyClipboardBtn.textContent = 'Copy PNG';
    copyClipboardBtn.addEventListener('click', async () => {
      const canvas = this.canvasGetter ? this.canvasGetter() : null;
      if (canvas) {
        await ExportService.copyCanvasImageToClipboard(canvas);
      }
    });

    const exportIcnsBtn = document.createElement('button');
    exportIcnsBtn.className =
      'py-2 px-3 rounded-lg bg-surface-container-lowest text-on-surface-variant hover:bg-surface-container text-caption font-semibold transition-colors border border-glass-border shadow-sm cursor-pointer text-center';
    exportIcnsBtn.textContent = 'Export .ICNS';
    exportIcnsBtn.addEventListener('click', async () => {
      const canvas = this.canvasGetter ? this.canvasGetter() : null;
      if (canvas) {
        await ExportService.downloadIcnsPackage(canvas, 'AppIcon.icns');
      }
    });

    const exportPngBundleBtn = document.createElement('button');
    exportPngBundleBtn.className =
      'py-2 px-3 rounded-lg bg-surface-container-lowest text-on-surface-variant hover:bg-surface-container text-caption font-semibold transition-colors border border-glass-border shadow-sm cursor-pointer text-center';
    exportPngBundleBtn.textContent = 'PNG Bundle';
    exportPngBundleBtn.addEventListener('click', async () => {
      const canvas = this.canvasGetter ? this.canvasGetter() : null;
      if (canvas) {
        await ExportService.downloadPngBundle(canvas);
      }
    });

    const injectAppBtn = document.createElement('button');
    injectAppBtn.className =
      'py-2 px-3 rounded-lg bg-primary text-on-primary text-caption font-bold hover:opacity-90 transition-opacity shadow-sm cursor-pointer text-center';
    injectAppBtn.textContent = 'Inject to App';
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

    const export1024Btn = document.createElement('button');
    export1024Btn.className =
      'py-2 px-3 rounded-lg bg-surface-container-lowest text-on-surface-variant hover:bg-surface-container text-caption font-semibold transition-colors border border-glass-border shadow-sm cursor-pointer text-center';
    export1024Btn.textContent = 'Export 1024px';
    export1024Btn.addEventListener('click', () => {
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

    const resetBtn = document.createElement('button');
    resetBtn.className =
      'py-2 px-3 rounded-lg bg-surface-container-lowest text-on-surface-variant hover:bg-surface-container text-caption font-semibold transition-colors border border-glass-border shadow-sm cursor-pointer text-center col-span-2 sm:col-span-2';
    resetBtn.textContent = 'Reset Canvas';
    resetBtn.addEventListener('click', () => {
      resetCanvasState();
      showToast({
        title: 'Canvas Reset',
        message: 'Canvas restored to default state',
        type: 'info',
      });
    });

    actionsBar.appendChild(copyClipboardBtn);
    actionsBar.appendChild(exportIcnsBtn);
    actionsBar.appendChild(exportPngBundleBtn);
    actionsBar.appendChild(injectAppBtn);
    actionsBar.appendChild(export1024Btn);
    actionsBar.appendChild(export512Btn);
    actionsBar.appendChild(resetBtn);

    card.appendChild(presetsSection);
    card.appendChild(topRow);
    card.appendChild(dynamicCenter);
    card.appendChild(slidersSection);
    card.appendChild(symbolsWrapper);
    card.appendChild(actionsBar);

    this.container = card;

    // Reactively update toolbar controls
    this.subscribe($canvasState, (state) => {
      this.syncState(state, card);
    });

    this.syncState($canvasState.get(), card);

    return card;
  }

  private syncState(state: CanvasState, card: HTMLElement): void {
    // 1. Sync BG Tabs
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

    // 2. Toggle Dynamic Sections
    if (this.gradientControlsSection) {
      if (state.bgType === 'gradient-linear' || state.bgType === 'gradient-radial' || state.bgType === 'glass') {
        this.gradientControlsSection.classList.remove('hidden');
      } else {
        this.gradientControlsSection.classList.add('hidden');
      }
    }

    if (this.solidControlsSection) {
      if (state.bgType === 'solid') {
        this.solidControlsSection.classList.remove('hidden');
        this.solidControlsSection.classList.add('flex');
      } else {
        this.solidControlsSection.classList.add('hidden');
        this.solidControlsSection.classList.remove('flex');
      }
    }

    if (this.imageControlsSection) {
      if (state.bgType === 'image') {
        this.imageControlsSection.classList.remove('hidden');
        this.imageControlsSection.classList.add('flex');
      } else {
        this.imageControlsSection.classList.add('hidden');
        this.imageControlsSection.classList.remove('flex');
      }
    }

    // 3. Sync Slider Inputs
    const iconCol = state.iconColor || '#FFFFFF';
    if (this.iconColorInput && this.iconColorInput.value !== iconCol) {
      this.iconColorInput.value = iconCol;
    }
    if (this.iconColorHex) {
      this.iconColorHex.textContent = iconCol.toUpperCase();
    }

    const shinePercent = Math.round((state.sheenIntensity ?? 0.4) * 100);
    if (this.shineRange && parseInt(this.shineRange.value, 10) !== shinePercent) {
      this.shineRange.value = String(shinePercent);
    }
    if (this.shineBadge) {
      this.shineBadge.textContent = `${shinePercent}%`;
    }

    if (this.shadowBlurRange && parseFloat(this.shadowBlurRange.value) !== state.shadowBlur) {
      this.shadowBlurRange.value = String(state.shadowBlur);
    }
    if (this.shadowBlurBadge) {
      this.shadowBlurBadge.textContent = `${Math.round(state.shadowBlur)}px`;
    }

    const scalePercent = Math.round((state.iconSizeRatio ?? 0.48) * 100);
    if (this.scaleRange && parseInt(this.scaleRange.value, 10) !== scalePercent) {
      this.scaleRange.value = String(scalePercent);
    }
    if (this.scaleBadge) {
      this.scaleBadge.textContent = `${scalePercent}%`;
    }

    if (this.strokeRange && parseFloat(this.strokeRange.value) !== state.iconStrokeWidth) {
      this.strokeRange.value = String(state.iconStrokeWidth);
    }
    if (this.strokeBadge) {
      this.strokeBadge.textContent = `${state.iconStrokeWidth.toFixed(1)}px`;
    }

    if (this.iconOffsetXRange && parseFloat(this.iconOffsetXRange.value) !== state.iconOffsetX) {
      this.iconOffsetXRange.value = String(state.iconOffsetX ?? 0);
    }
    if (this.iconOffsetXBadge) {
      this.iconOffsetXBadge.textContent = `${Math.round(state.iconOffsetX ?? 0)}px`;
    }

    if (this.iconOffsetYRange && parseFloat(this.iconOffsetYRange.value) !== state.iconOffsetY) {
      this.iconOffsetYRange.value = String(state.iconOffsetY ?? 0);
    }
    if (this.iconOffsetYBadge) {
      this.iconOffsetYBadge.textContent = `${Math.round(state.iconOffsetY ?? 0)}px`;
    }

    // Image Sliders Sync
    const imgScalePercent = Math.round((state.imageScale ?? 1.0) * 100);
    if (this.imageScaleRange && parseInt(this.imageScaleRange.value, 10) !== imgScalePercent) {
      this.imageScaleRange.value = String(imgScalePercent);
    }
    if (this.imageScaleBadge) {
      this.imageScaleBadge.textContent = `${imgScalePercent}%`;
    }

    if (this.imageOffsetXRange && parseFloat(this.imageOffsetXRange.value) !== state.imageOffsetX) {
      this.imageOffsetXRange.value = String(state.imageOffsetX ?? 0);
    }
    if (this.imageOffsetXBadge) {
      this.imageOffsetXBadge.textContent = `${Math.round(state.imageOffsetX ?? 0)}px`;
    }

    if (this.imageOffsetYRange && parseFloat(this.imageOffsetYRange.value) !== state.imageOffsetY) {
      this.imageOffsetYRange.value = String(state.imageOffsetY ?? 0);
    }
    if (this.imageOffsetYBadge) {
      this.imageOffsetYBadge.textContent = `${Math.round(state.imageOffsetY ?? 0)}px`;
    }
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
    input.className = 'w-full h-6 rounded-md cursor-pointer p-0 bg-transparent';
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
}

