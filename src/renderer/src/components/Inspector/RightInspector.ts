import { BaseComponent } from '../Common/BaseComponent';
import { $isInspectorCollapsed } from '@/stores/uiStore';
import { AppMetaInspector } from './AppMetaInspector';
import { IconSizePreview } from './IconSizePreview';
import { DockSimulator } from '../Dock/DockSimulator';
import { AgyGeneratorDrawer } from '../AI/AgyGeneratorDrawer';

export class RightInspector extends BaseComponent {
  private metaInspector: AppMetaInspector | null = null;
  private sizePreview: IconSizePreview | null = null;
  private dockSimulator: DockSimulator | null = null;
  private agyDrawer: AgyGeneratorDrawer | null = null;

  public render(): HTMLElement {
    const aside = document.createElement('aside');
    aside.id = 'app-right-inspector';
    aside.className =
      'w-[340px] h-full bg-glass-bg/60 backdrop-blur-[40px] border-l border-glass-border flex flex-col gap-4 p-4 shrink-0 overflow-y-auto overflow-x-hidden no-scrollbar select-none transition-all duration-200 ease-spring-snappy';

    // 1. App Metadata Inspector Card
    this.metaInspector = this.registerChild(new AppMetaInspector());
    aside.appendChild(this.metaInspector.render());

    // 2. Static Native Size Previews Card (128px & 64px)
    this.sizePreview = this.registerChild(new IconSizePreview());
    aside.appendChild(this.sizePreview.render());

    // 3. Live macOS Dock Simulator Card
    this.dockSimulator = this.registerChild(new DockSimulator());
    aside.appendChild(this.dockSimulator.render());

    // 4. Quick AGY AI Generator Widget Card
    this.agyDrawer = this.registerChild(new AgyGeneratorDrawer());
    aside.appendChild(this.agyDrawer.render());

    this.container = aside;

    // Reactively toggle inspector collapsed state
    this.subscribe($isInspectorCollapsed, (collapsed) => {
      if (collapsed) {
        aside.classList.remove('w-[340px]', 'p-4');
        aside.classList.add('w-0', 'p-0', 'opacity-0', 'pointer-events-none', 'overflow-hidden');
      } else {
        aside.classList.remove('w-0', 'p-0', 'opacity-0', 'pointer-events-none', 'overflow-hidden');
        aside.classList.add('w-[340px]', 'p-4');
      }
    });

    return aside;
  }

  public getMetaInspector(): AppMetaInspector | null {
    return this.metaInspector;
  }

  public getDockSimulator(): DockSimulator | null {
    return this.dockSimulator;
  }

  public getAgyDrawer(): AgyGeneratorDrawer | null {
    return this.agyDrawer;
  }

  public override destroy(): void {
    this.metaInspector = null;
    if (this.dockSimulator) {
      this.dockSimulator.destroy();
      this.dockSimulator = null;
    }
    if (this.agyDrawer) {
      this.agyDrawer.destroy();
      this.agyDrawer = null;
    }
    super.destroy();
  }
}
