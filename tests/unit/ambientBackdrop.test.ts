import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import { AmbientBackdrop } from '@/components/Shell/AmbientBackdrop';
import { BaseComponent } from '@/components/Common/BaseComponent';
import { $resolvedTheme, setThemeMode } from '@/stores/themeStore';

describe('AmbientBackdrop Component', () => {
  let backdrop: AmbientBackdrop | null = null;
  let root: HTMLElement;

  beforeEach(() => {
    root = document.createElement('div');
    root.id = 'test-root';
    document.body.appendChild(root);
  });

  afterEach(() => {
    if (backdrop) {
      backdrop.destroy();
      backdrop = null;
    }
    if (root.parentNode) {
      root.parentNode.removeChild(root);
    }
  });

  it('should extend BaseComponent', () => {
    backdrop = new AmbientBackdrop();
    expect(backdrop).toBeInstanceOf(BaseComponent);
  });

  it('should render 3-layer ambient mesh layout with pulse glow and noise dither', () => {
    backdrop = new AmbientBackdrop();
    const el = backdrop.render();

    expect(el.id).toBe('ambient-backdrop');
    expect(el.getAttribute('aria-hidden')).toBe('true');
    expect(el.className).toContain('fixed inset-0 pointer-events-none');

    // Layer 1: Base Canvas Layer
    const baseLayer = el.querySelector('.transition-colors');
    expect(baseLayer).not.toBeNull();

    // Layer 2: Pulsing radial orbs layer
    const pulseLayer = el.querySelector('.animate-pulse-glow') as HTMLElement | null;
    expect(pulseLayer).not.toBeNull();
    const bg = pulseLayer?.style.backgroundImage || pulseLayer?.style.background || pulseLayer?.getAttribute('style') || '';
    expect(bg).toContain('radial-gradient');

    // Layer 3: Anti-Posterization micro-noise dither
    const noiseLayer = el.querySelector('.noise-layer');
    expect(noiseLayer).not.toBeNull();
  });

  it('should mount into DOM and cleanly unmount on destroy()', () => {
    backdrop = new AmbientBackdrop();
    backdrop.mount(root);

    expect(root.querySelector('#ambient-backdrop')).not.toBeNull();

    backdrop.destroy();
    expect(root.querySelector('#ambient-backdrop')).toBeNull();
  });

  it('should reactively adapt base color when theme updates', () => {
    backdrop = new AmbientBackdrop();
    const el = backdrop.render();
    root.appendChild(el);

    const baseLayer = el.querySelector('.transition-colors') as HTMLElement;
    expect(baseLayer).not.toBeNull();

    // Set to light theme
    setThemeMode('light');
    expect(baseLayer.style.backgroundColor).toMatch(/#f8f9fa|rgb\(248,\s*249,\s*250\)/);

    // Set to dark theme
    setThemeMode('dark');
    expect(baseLayer.style.backgroundColor).toMatch(/#09090b|rgb\(9,\s*9,\s*11\)/);
  });
});
