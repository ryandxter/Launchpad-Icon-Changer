import { BaseComponent } from '../Common/BaseComponent';
import { $resolvedTheme } from '@/stores/themeStore';

/**
 * AmbientBackdrop Component
 * Renders hardware-accelerated ambient light background with pure monochrome radial mesh gradients,
 * breathing pulse animation, and SVG micro-noise dither layer to eliminate banding.
 */
export class AmbientBackdrop extends BaseComponent {
  public render(): HTMLElement {
    const container = document.createElement('div');
    container.id = 'ambient-backdrop';
    container.className = 'fixed inset-0 pointer-events-none overflow-hidden z-[-1] select-none';
    container.setAttribute('aria-hidden', 'true');

    // Layer 1: Base Canvas Layer
    const baseLayer = document.createElement('div');
    baseLayer.className = 'absolute inset-0 bg-[#09090b] dark:bg-[#09090b] light:bg-[#f8f9fa] transition-colors duration-500';

    // Layer 2: Pulsing Radial Orbs Layer
    const gradientOrbs = document.createElement('div');
    gradientOrbs.className = 'absolute inset-0 animate-pulse-glow';
    gradientOrbs.setAttribute(
      'style',
      'background-image: radial-gradient(circle at 15% 15%, var(--ambient-orb-primary) 0%, transparent 45%), ' +
      'radial-gradient(circle at 85% 45%, var(--ambient-orb-secondary) 0%, transparent 50%), ' +
      'radial-gradient(circle at 50% 90%, var(--ambient-orb-tertiary) 0%, transparent 40%);'
    );

    // Layer 3: Anti-Posterization Micro-Noise Dither Layer
    const noise = document.createElement('div');
    noise.className = 'absolute inset-0 opacity-[0.018] mix-blend-overlay noise-layer';
    noise.style.backgroundImage = `url("data:image/svg+xml,%3Csvg viewBox='0 0 200 200' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='noiseFilter'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.8' numOctaves='3' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23noiseFilter)'/%3E%3C/svg%3E")`;

    baseLayer.appendChild(gradientOrbs);
    baseLayer.appendChild(noise);
    container.appendChild(baseLayer);

    this.subscribe($resolvedTheme, (theme) => {
      if (theme === 'dark') {
        baseLayer.style.backgroundColor = '#09090b';
      } else {
        baseLayer.style.backgroundColor = '#f8f9fa';
      }
    });

    this.container = container;
    return container;
  }
}

