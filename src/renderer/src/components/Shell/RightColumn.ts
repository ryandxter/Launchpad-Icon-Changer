import { AgyGeneratorDrawer } from '../AI/AgyGeneratorDrawer';
import { DockSimulator } from '../Dock/DockSimulator';

/**
 * RightColumn Component
 * Encapsulates the AGY AI Generator Card and Live macOS Dock Preview Card in the Right Column.
 * Gracefully scrolls if screen height is constrained.
 */
export class RightColumn {
  private container: HTMLElement | null = null;
  private aiGenerator: AgyGeneratorDrawer | null = null;
  private dockSimulator: DockSimulator | null = null;

  public render(): HTMLElement {
    const aside = document.createElement('aside');
    aside.id = 'right-sidebar-column';
    aside.className =
      'w-[320px] lg:w-[380px] flex flex-col gap-4 h-full min-h-0 overflow-y-auto shrink-0 select-none no-scrollbar';

    this.aiGenerator = new AgyGeneratorDrawer();
    const aiEl = this.aiGenerator.render();

    this.dockSimulator = new DockSimulator();
    const dockEl = this.dockSimulator.render();

    aside.appendChild(aiEl);
    aside.appendChild(dockEl);

    this.container = aside;
    return aside;
  }

  public getAIGenerator(): AgyGeneratorDrawer | null {
    return this.aiGenerator;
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
    this.aiGenerator?.destroy();
    this.dockSimulator?.destroy();
    if (this.container && this.container.parentNode) {
      this.container.parentNode.removeChild(this.container);
      this.container = null;
    }
  }
}
