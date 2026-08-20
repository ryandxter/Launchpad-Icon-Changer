import { BaseComponent } from '../Common/BaseComponent';
import { AppCard } from './AppCard';
import {
  $filteredApps,
  $isLoadingApps,
  $explorerLayout,
  selectSingleApp,
  toggleAppSelection,
  selectAppRange,
} from '@/stores/appStore';
import type { MacApp } from '@/types/app';

/**
 * AppGrid Component
 * Standalone grid/list layout viewport rendering MacApp card items with GPU containment
 * and reactive selection handling.
 */
export class AppGrid extends BaseComponent {
  private cardComponents: AppCard[] = [];
  private lastAnchorIndex: number | null = null;
  private canvasGetter?: () => HTMLCanvasElement | null;

  constructor(canvasGetter?: () => HTMLCanvasElement | null) {
    super();
    this.canvasGetter = canvasGetter;
  }

  public setCanvasGetter(getter: () => HTMLCanvasElement | null): void {
    this.canvasGetter = getter;
  }

  public getCardComponents(): AppCard[] {
    return this.cardComponents;
  }

  public render(): HTMLElement {
    const gridContainer = document.createElement('div');
    gridContainer.id = 'app-grid-container';
    gridContainer.className = 'w-full h-full overflow-y-auto p-4 md:p-6 no-scrollbar';
    gridContainer.style.contain = 'paint layout';

    this.container = gridContainer;

    this.subscribe($filteredApps, (apps) => {
      this.renderApps(apps);
    });

    this.subscribe($isLoadingApps, () => {
      this.renderApps($filteredApps.get());
    });

    this.subscribe($explorerLayout, () => {
      this.renderApps($filteredApps.get());
    });

    return gridContainer;
  }

  private renderApps(apps: readonly MacApp[] = []): void {
    if (!this.container) return;

    for (const card of this.cardComponents) {
      card.destroy();
    }
    this.cardComponents = [];
    this.container.innerHTML = '';

    const layout = $explorerLayout.get();
    if (layout === 'grid') {
      this.container.className = 'grid grid-cols-[repeat(auto-fill,minmax(210px,1fr))] gap-4 w-full h-full overflow-y-auto p-4 md:p-6 no-scrollbar';
    } else {
      this.container.className = 'flex flex-col gap-2.5 w-full h-full overflow-y-auto p-4 md:p-6 no-scrollbar';
    }

    if ($isLoadingApps.get()) {
      this.container.innerHTML = `
        <div class="col-span-full py-16 flex flex-col items-center justify-center gap-2 text-center text-zinc-400">
          <div class="w-6 h-6 rounded-full border-2 border-white/20 border-t-white animate-spin"></div>
          <span class="text-xs">Scanning applications...</span>
        </div>
      `;
      return;
    }

    if (!apps || apps.length === 0) {
      this.container.innerHTML = `
        <div class="col-span-full py-10 flex flex-col items-center justify-center gap-1.5 text-center p-4 rounded-lg bg-zinc-900/50 border border-white/10">
          <span class="material-symbols-outlined text-zinc-500 text-[28px]">search_off</span>
          <span class="text-xs font-semibold text-zinc-200">No apps found</span>
        </div>
      `;
      return;
    }

    for (let i = 0; i < apps.length; i++) {
      const app = apps[i];
      if (!app) continue;

      const card = new AppCard(app, layout, (e) => this.handleCardClick(app, i, e));
      this.cardComponents.push(card);
      this.container.appendChild(card.render());
    }
  }

  private handleCardClick(app: MacApp, index: number, event: MouseEvent): void {
    if (event.shiftKey && this.lastAnchorIndex !== null) {
      selectAppRange(this.lastAnchorIndex, index);
    } else if (event.metaKey || event.ctrlKey) {
      toggleAppSelection(app.path);
      this.lastAnchorIndex = index;
    } else {
      selectSingleApp(app.path);
      this.lastAnchorIndex = index;
    }
  }

  public override destroy(): void {
    for (const card of this.cardComponents) {
      card.destroy();
    }
    this.cardComponents = [];
    super.destroy();
  }
}
