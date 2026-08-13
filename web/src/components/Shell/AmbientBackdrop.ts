/**
 * AmbientBackdrop Component
 * Renders multi-layer ambient radial mesh lighting and micro-noise texture.
 */

export class AmbientBackdrop {
  private element: HTMLElement | null = null;

  public render(): HTMLElement {
    const container = document.createElement('div');
    container.id = 'ambient-backdrop';
    container.className = 'fixed inset-0 pointer-events-none overflow-hidden z-0';
    container.setAttribute('aria-hidden', 'true');

    // Orb 1: Brand Purple Glow (Top Left)
    const orb1 = document.createElement('div');
    orb1.className =
      'absolute -top-32 -left-32 w-[600px] h-[600px] rounded-full bg-[radial-gradient(circle,var(--ambient-orb-purple)_0%,transparent_70%)] filter blur-[90px] animate-pulse-glow';

    // Orb 2: Studio Cyan Glow (Bottom Right)
    const orb2 = document.createElement('div');
    orb2.className =
      'absolute -bottom-32 -right-32 w-[600px] h-[600px] rounded-full bg-[radial-gradient(circle,var(--ambient-orb-cyan)_0%,transparent_70%)] filter blur-[90px] animate-pulse-glow';
    orb2.style.animationDelay = '-4s';

    // Orb 3: Subtle Emerald Accent Glow (Center Right)
    const orb3 = document.createElement('div');
    orb3.className =
      'absolute top-1/3 right-1/4 w-[450px] h-[450px] rounded-full bg-[radial-gradient(circle,var(--ambient-orb-emerald)_0%,transparent_70%)] filter blur-[100px] opacity-60';

    // Micro-noise texture layer (pure CSS SVG data URI)
    const noise = document.createElement('div');
    noise.className = 'absolute inset-0 opacity-[0.025] dark:opacity-[0.035] mix-blend-overlay';
    noise.style.backgroundImage = `url("data:image/svg+xml,%3Csvg viewBox='0 0 200 200' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='noiseFilter'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.8' numOctaves='3' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23noiseFilter)'/%3E%3C/svg%3E")`;

    container.appendChild(orb1);
    container.appendChild(orb2);
    container.appendChild(orb3);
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
}
