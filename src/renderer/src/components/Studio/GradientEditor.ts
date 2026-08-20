import { BaseComponent } from '../Common/BaseComponent';
import {
  $canvasState,
  addGradientStop,
  removeGradientStop,
  updateGradientStop,
  setActiveStopIndex,
} from '@/stores/canvasStore';
import type { CanvasState, GradientStop } from '@/types/canvas';

/**
 * GradientEditor Component
 * Multi-stop gradient track editor with draggable stop pins, color swatch,
 * hex input, opacity alpha slider, and stop addition / deletion.
 */
export class GradientEditor extends BaseComponent {
  private trackBar: HTMLElement | null = null;
  private pinsContainer: HTMLElement | null = null;
  private colorInput: HTMLInputElement | null = null;
  private hexInput: HTMLInputElement | null = null;
  private alphaSlider: HTMLInputElement | null = null;
  private alphaBadge: HTMLElement | null = null;
  private deleteBtn: HTMLButtonElement | null = null;
  private isDragging = false;

  public render(): HTMLElement {
    const container = document.createElement('div');
    container.className = 'flex flex-col gap-2.5 w-full select-none';

    // Header with Stop Count & Delete Action
    const header = document.createElement('div');
    header.className = 'flex items-center justify-between';
    header.innerHTML = `
      <span class="text-[11px] font-semibold text-on-surface-variant uppercase tracking-wider">Gradient Stops</span>
      <div class="flex items-center gap-1.5">
        <span class="text-[10px] text-on-surface-variant/70 stops-hint">Click track to add</span>
        <button class="delete-stop-btn px-2 py-0.5 rounded text-[10px] font-semibold bg-surface-container text-error hover:bg-error/10 border border-glass-border transition-colors cursor-pointer disabled:opacity-40 disabled:pointer-events-none" title="Delete selected stop">
          Delete Stop
        </button>
      </div>
    `;
    this.deleteBtn = header.querySelector('.delete-stop-btn') as HTMLButtonElement;
    this.deleteBtn.addEventListener('click', () => {
      const state = $canvasState.get();
      if (state.gradientStops.length > 2) {
        removeGradientStop(state.activeStopIndex);
      }
    });

    // Gradient Track
    const trackWrapper = document.createElement('div');
    trackWrapper.className = 'relative w-full h-8 flex items-center cursor-pointer my-1';

    const track = document.createElement('div');
    track.className =
      'w-full h-6 rounded-lg border border-glass-border shadow-inner relative overflow-hidden gradient-track-bar';
    this.trackBar = track;

    const pinsOverlay = document.createElement('div');
    pinsOverlay.className = 'absolute inset-0 pointer-events-none pins-overlay';
    this.pinsContainer = pinsOverlay;

    trackWrapper.appendChild(track);
    trackWrapper.appendChild(pinsOverlay);

    // Track click to add stop
    this.addEventListener(trackWrapper, 'pointerdown', (e: Event) => {
      const pe = e as PointerEvent;
      if (this.isDragging) return;
      const target = pe.target as HTMLElement;
      if (target.closest('.gradient-pin')) return;

      const rect = trackWrapper.getBoundingClientRect();
      const clickX = pe.clientX - rect.left;
      const offset = Math.max(0, Math.min(1, clickX / rect.width));

      // Interpolate color or pick default vibrant color
      const state = $canvasState.get();
      const activeColor = state.gradientStops[state.activeStopIndex]?.color || '#8B5CF6';
      addGradientStop(offset, activeColor);
    });

    // Selected Stop Inspector Controls
    const controlsRow = document.createElement('div');
    controlsRow.className =
      'flex flex-wrap items-center justify-between gap-2 p-2.5 rounded-lg bg-surface-container-lowest border border-glass-border shadow-sm';

    // Color Swatch & Hex
    const colorGroup = document.createElement('div');
    colorGroup.className = 'flex items-center gap-2';

    const colorInput = document.createElement('input');
    colorInput.type = 'color';
    colorInput.className = 'w-7 h-7 rounded-md cursor-pointer border border-glass-border p-0 bg-transparent';
    colorInput.addEventListener('input', (e) => {
      const val = (e.target as HTMLInputElement).value;
      if (this.hexInput) this.hexInput.value = val.toUpperCase();
      const state = $canvasState.get();
      updateGradientStop(state.activeStopIndex, { color: val });
    });
    this.colorInput = colorInput;

    const hexInput = document.createElement('input');
    hexInput.type = 'text';
    hexInput.maxLength = 9;
    hexInput.className =
      'w-20 px-2 py-1 rounded bg-surface-container text-on-surface font-mono text-[11px] border border-glass-border focus:border-primary focus:outline-none uppercase';
    hexInput.addEventListener('change', (e) => {
      let val = (e.target as HTMLInputElement).value.trim();
      if (!val.startsWith('#')) val = '#' + val;
      if (/^#[0-9A-Fa-f]{6}$/.test(val) || /^#[0-9A-Fa-f]{8}$/.test(val) || /^#[0-9A-Fa-f]{3}$/.test(val)) {
        if (this.colorInput && val.length === 7) this.colorInput.value = val;
        const state = $canvasState.get();
        updateGradientStop(state.activeStopIndex, { color: val });
      }
    });
    this.hexInput = hexInput;

    colorGroup.appendChild(colorInput);
    colorGroup.appendChild(hexInput);

    // Alpha / Opacity Slider for Selected Stop
    const alphaGroup = document.createElement('div');
    alphaGroup.className = 'flex items-center gap-2 flex-1 max-w-[180px] justify-end';

    const alphaLabel = document.createElement('span');
    alphaLabel.className = 'text-[10px] font-semibold text-on-surface-variant';
    alphaLabel.textContent = 'Opacity';

    const alphaSlider = document.createElement('input');
    alphaSlider.type = 'range';
    alphaSlider.min = '0';
    alphaSlider.max = '100';
    alphaSlider.value = '100';
    alphaSlider.className = 'w-20';
    this.alphaSlider = alphaSlider;

    const alphaBadge = document.createElement('span');
    alphaBadge.className = 'text-[10px] font-mono text-on-surface-variant w-8 text-right';
    alphaBadge.textContent = '100%';
    this.alphaBadge = alphaBadge;

    alphaSlider.addEventListener('input', (e) => {
      const percent = parseInt((e.target as HTMLInputElement).value, 10);
      alphaBadge.textContent = `${percent}%`;
      const state = $canvasState.get();
      const currentStop = state.gradientStops[state.activeStopIndex];
      if (currentStop) {
        const hex = this.extractHexColor(currentStop.color);
        const alphaHex = Math.round((percent / 100) * 255)
          .toString(16)
          .padStart(2, '0');
        const finalColor = percent === 100 ? hex : `${hex}${alphaHex}`;
        updateGradientStop(state.activeStopIndex, { color: finalColor });
      }
    });

    alphaGroup.appendChild(alphaLabel);
    alphaGroup.appendChild(alphaSlider);
    alphaGroup.appendChild(alphaBadge);

    controlsRow.appendChild(colorGroup);
    controlsRow.appendChild(alphaGroup);

    container.appendChild(header);
    container.appendChild(trackWrapper);
    container.appendChild(controlsRow);

    this.container = container;

    // Reactively update gradient track and stop pins
    this.subscribe($canvasState, (state) => {
      this.syncState(state);
    });

    this.syncState($canvasState.get());

    return container;
  }

  private extractHexColor(colorStr: string): string {
    if (colorStr.startsWith('#')) {
      return colorStr.slice(0, 7);
    }
    return '#8B5CF6';
  }

  private extractAlphaPercent(colorStr: string): number {
    if (colorStr.startsWith('#') && colorStr.length === 9) {
      const alphaVal = parseInt(colorStr.slice(7, 9), 16);
      return Math.round((alphaVal / 255) * 100);
    }
    return 100;
  }

  private syncState(state: CanvasState): void {
    if (!this.trackBar || !this.pinsContainer) return;

    // 1. Render Track Background
    const sortedStops = [...(state.gradientStops || [])].sort((a, b) => a.offset - b.offset);
    const cssStops = sortedStops.map((s) => `${s.color} ${Math.round(s.offset * 100)}%`).join(', ');
    this.trackBar.style.background = `linear-gradient(to right, ${cssStops})`;

    // 2. Render Draggable Stop Pins
    this.pinsContainer.innerHTML = '';
    sortedStops.forEach((stop, index) => {
      const pin = document.createElement('div');
      const isSelected = index === state.activeStopIndex;
      pin.className = `gradient-pin absolute top-1/2 -translate-y-1/2 w-4 h-7 -translate-x-1/2 rounded cursor-grab active:cursor-grabbing border-2 pointer-events-auto transition-transform flex items-end justify-center pb-0.5 shadow-md ${
        isSelected
          ? 'border-white ring-2 ring-white scale-110 z-20'
          : 'border-white/80 hover:scale-105 z-10'
      }`;
      pin.style.left = `${stop.offset * 100}%`;
      pin.style.backgroundColor = stop.color;

      // Inner dot
      const dot = document.createElement('div');
      dot.className = 'w-1.5 h-1.5 rounded-full bg-white/90 shadow-sm';
      pin.appendChild(dot);

      // Pin pointer drag events
      this.addEventListener(pin, 'pointerdown', (e: Event) => {
        const pe = e as PointerEvent;
        pe.stopPropagation();
        this.isDragging = true;
        setActiveStopIndex(index);
        pin.setPointerCapture(pe.pointerId);

        const onMove = (moveEv: PointerEvent): void => {
          if (!this.trackBar) return;
          const rect = this.trackBar.getBoundingClientRect();
          const newOffset = Math.max(0, Math.min(1, (moveEv.clientX - rect.left) / rect.width));
          updateGradientStop(index, { offset: newOffset });
        };

        const onUp = (upEv: PointerEvent): void => {
          pin.removeEventListener('pointermove', onMove as EventListener);
          pin.removeEventListener('pointerup', onUp as EventListener);
          try {
            pin.releasePointerCapture(upEv.pointerId);
          } catch {
            // Ignored
          }
          this.isDragging = false;
        };

        pin.addEventListener('pointermove', onMove as EventListener);
        pin.addEventListener('pointerup', onUp as EventListener);
      });

      this.pinsContainer?.appendChild(pin);
    });

    // 3. Sync Controls for Active Stop
    const activeStop = sortedStops[state.activeStopIndex] || sortedStops[0];
    if (activeStop) {
      const hex = this.extractHexColor(activeStop.color);
      const alpha = this.extractAlphaPercent(activeStop.color);

      if (this.colorInput && this.colorInput.value !== hex) {
        this.colorInput.value = hex;
      }
      if (this.hexInput && this.hexInput.value !== activeStop.color.toUpperCase()) {
        this.hexInput.value = activeStop.color.toUpperCase();
      }
      if (this.alphaSlider && parseInt(this.alphaSlider.value, 10) !== alpha) {
        this.alphaSlider.value = String(alpha);
      }
      if (this.alphaBadge) {
        this.alphaBadge.textContent = `${alpha}%`;
      }
    }

    // 4. Update Delete Button State (disabled if 2 stops or fewer)
    if (this.deleteBtn) {
      this.deleteBtn.disabled = sortedStops.length <= 2;
    }
  }
}
