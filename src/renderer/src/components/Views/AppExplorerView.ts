import { BaseComponent } from '../Common/BaseComponent';
import { AppGrid } from '../Explorer/AppGrid';

/**
 * AppExplorerView Component
 * View controller wrapping AppGrid for high-performance application exploration,
 * multi-selection, and search filtering.
 */
export class AppExplorerView extends BaseComponent {
  private appGrid: AppGrid | null = null;
  private canvasGetter?: () => HTMLCanvasElement | null;

  constructor(canvasGetter?: () => HTMLCanvasElement | null) {
    super();
    this.canvasGetter = canvasGetter;
  }

  public setCanvasGetter(getter: () => HTMLCanvasElement | null): void {
    this.canvasGetter = getter;
  }

  public render(): HTMLElement {
    const viewContainer = document.createElement('div');
    viewContainer.id = 'view-app-explorer';
    viewContainer.className = 'w-full h-full flex flex-col min-h-0 min-w-0 p-3 md:p-5 overflow-hidden select-none';

    this.appGrid = new AppGrid(this.canvasGetter);
    const gridEl = this.appGrid.render();
    gridEl.classList.remove('w-[280px]', 'lg:w-[340px]', 'shrink-0');
    gridEl.classList.add('w-full', 'flex-1');

    viewContainer.appendChild(gridEl);
    this.container = viewContainer;
    return viewContainer;
  }

  public getAppGrid(): AppGrid | null {
    return this.appGrid;
  }

  public override destroy(): void {
    if (this.appGrid) {
      this.appGrid.destroy();
      this.appGrid = null;
    }
    super.destroy();
  }
}
