/**
 * AmbientBackdrop Component
 * Renders ambient light background with soft earthy green gradients and backdrop blur/saturation.
 */
export class AmbientBackdrop {
  private element: HTMLElement | null = null;

  public render(): HTMLElement {
    const container = document.createElement('div');
    container.id = 'ambient-backdrop';
    container.className = 'fixed inset-0 pointer-events-none overflow-hidden z-[-1] select-none';
    container.setAttribute('aria-hidden', 'true');

    // Ambient Light Background Layer
    const baseLayer = document.createElement('div');
    baseLayer.className = 'absolute inset-0 bg-cover bg-center bg-[#f8fbf2] dark:bg-[#0c140e] transition-colors duration-500';

    // Soft Radial Gradient Orbs
    const gradientOrbs = document.createElement('div');
    gradientOrbs.className = 'absolute inset-0 opacity-40 dark:opacity-30';
    gradientOrbs.style.background =
      'radial-gradient(circle at 20% 30%, #cce8d0 0%, transparent 40%), radial-gradient(circle at 80% 70%, #d5e8d1 0%, transparent 40%)';

    // Ambient Frosted Glass Refraction Filter
    const filterLayer = document.createElement('div');
    filterLayer.className = 'absolute inset-0 backdrop-saturate-[150%] backdrop-blur-[60px]';

    // Subtle micro-noise texture
    const noise = document.createElement('div');
    noise.className = 'absolute inset-0 opacity-[0.02] dark:opacity-[0.035] mix-blend-overlay';
    noise.style.backgroundImage = `url("data:image/svg+xml,%3Csvg viewBox='0 0 200 200' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='noiseFilter'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.8' numOctaves='3' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23noiseFilter)'/%3E%3C/svg%3E")`;

    baseLayer.appendChild(gradientOrbs);
    container.appendChild(baseLayer);
    container.appendChild(filterLayer);
    container.appendChild(noise);

    this.element = container;
    return container;
  }

  public mount(target: HTMLElement = document.body): void {
    if (!this.element) {
      this.render();
    }
    if (this.element && !target.contains(this.element)) {
      target.insertBefore(this.element, target.firstChild);
    }
  }

  public destroy(): void {
    if (this.element && this.element.parentNode) {
      this.element.parentNode.removeChild(this.element);
      this.element = null;
    }
  }
}
