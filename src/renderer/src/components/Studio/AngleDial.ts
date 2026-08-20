import { BaseComponent } from '../Common/BaseComponent';
import { $canvasState, updateCanvasState } from '@/stores/canvasStore';
import type { CanvasState } from '@/types/canvas';

/**
 * AngleDial Component
 * Tactile draggable rotary angle dial (0°–360°) with synchronized range slider
 * and numeric degree badge for gradient angle orientation.
 */
export class AngleDial extends BaseComponent {
  private dialEl: HTMLElement | null = null;
  private needleEl: HTMLElement | null = null;
  private angleBadge: HTMLElement | null = null;
  private angleSlider: HTMLInputElement | null = null;
  private isDragging = false;

  public render(): HTMLElement {
    const container = document.createElement('div');
    container.className = 'flex items-center gap-3.5 w-full select-none';

    // Rotary Dial Circle
    const dial = document.createElement('div');
    dial.className =
      'w-14 h-14 rounded-full bg-zinc-900 border border-white/15 shadow-inner relative flex items-center justify-center cursor-grab active:cursor-grabbing shrink-0 transition-transform duration-75 angle-dial';
    dial.setAttribute('role', 'slider');
    dial.setAttribute('aria-label', 'Gradient Angle Dial');
    dial.setAttribute('aria-valuemin', '0');
    dial.setAttribute('aria-valuemax', '360');

    // Dial Needle Indicator
    const needle = document.createElement('div');
    needle.className =
      'absolute top-1 left-1/2 -translate-x-1/2 w-1.5 h-5 bg-white rounded-full origin-bottom shadow-sm angle-needle pointer-events-none';
    this.needleEl = needle;

    // Center Pivot Dot
    const pivot = document.createElement('div');
    pivot.className = 'w-2.5 h-2.5 rounded-full bg-white/40 shadow-inner pointer-events-none z-10';

    dial.appendChild(needle);
    dial.appendChild(pivot);
    this.dialEl = dial;

    // Dial Drag Pointer Interaction
    this.addEventListener(dial, 'pointerdown', (e: Event) => {
      const pe = e as PointerEvent;
      this.isDragging = true;
      dial.setPointerCapture(pe.pointerId);
      this.handlePointerAngle(pe.clientX, pe.clientY);

      const onMove = (moveEv: PointerEvent): void => {
        this.handlePointerAngle(moveEv.clientX, moveEv.clientY);
      };

      const onUp = (upEv: PointerEvent): void => {
        dial.removeEventListener('pointermove', onMove as EventListener);
        dial.removeEventListener('pointerup', onUp as EventListener);
        try {
          dial.releasePointerCapture(upEv.pointerId);
        } catch {
          // Ignored
        }
        this.isDragging = false;
      };

      dial.addEventListener('pointermove', onMove as EventListener);
      dial.addEventListener('pointerup', onUp as EventListener);
    });

    // Angle Slider & Badge Controls
    const controlsWrapper = document.createElement('div');
    controlsWrapper.className = 'flex flex-col gap-1.5 flex-1 min-w-0';

    const header = document.createElement('div');
    header.className = 'flex items-center justify-between';
    header.innerHTML = `
      <span class="text-[11px] font-semibold text-on-surface-variant">Angle & Direction</span>
      <span class="px-2 py-0.5 rounded bg-surface-container text-[11px] font-mono font-semibold text-primary angle-badge">135°</span>
    `;
    this.angleBadge = header.querySelector('.angle-badge') as HTMLElement;

    const slider = document.createElement('input');
    slider.type = 'range';
    slider.min = '0';
    slider.max = '360';
    slider.step = '1';
    slider.value = '135';
    slider.className = 'w-full';
    slider.addEventListener('input', (e) => {
      const val = parseFloat((e.target as HTMLInputElement).value);
      updateCanvasState({ gradientAngle: val });
    });
    this.angleSlider = slider;

    controlsWrapper.appendChild(header);
    controlsWrapper.appendChild(slider);

    container.appendChild(dial);
    container.appendChild(controlsWrapper);

    this.container = container;

    // Reactively update dial & slider
    this.subscribe($canvasState, (state) => {
      this.syncState(state);
    });

    this.syncState($canvasState.get());

    return container;
  }

  private handlePointerAngle(clientX: number, clientY: number): void {
    if (!this.dialEl) return;
    const rect = this.dialEl.getBoundingClientRect();
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2;
    const dx = clientX - cx;
    const dy = clientY - cy;

    let deg = (Math.atan2(dy, dx) * 180) / Math.PI + 90;
    if (deg < 0) deg += 360;
    const angle = Math.round(deg % 360);
    updateCanvasState({ gradientAngle: angle });
  }

  private syncState(state: CanvasState): void {
    const angle = state.gradientAngle ?? 135;

    if (this.needleEl) {
      this.needleEl.style.transform = `translateX(-50%) rotate(${angle}deg)`;
      this.needleEl.style.transformOrigin = '50% 100%';
    }

    if (this.angleBadge) {
      this.angleBadge.textContent = `${Math.round(angle)}°`;
    }

    if (this.angleSlider && parseFloat(this.angleSlider.value) !== angle) {
      this.angleSlider.value = String(angle);
    }
  }
}
