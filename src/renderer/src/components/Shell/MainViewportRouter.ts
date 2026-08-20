import { BaseComponent } from '../Common/BaseComponent';
import { $activeView, type StudioView } from '@/stores/uiStore';
import { AppExplorerView } from '../Views/AppExplorerView';
import { CanvasStudioView } from '../Views/CanvasStudioView';
import { CloudGalleryView } from '../Views/CloudGalleryView';
import { BatchWorkbenchView } from '../Views/BatchWorkbenchView';

export class MainViewportRouter extends BaseComponent {
  private views: Map<StudioView, { instance: BaseComponent; element: HTMLElement }> = new Map();

  public render(): HTMLElement {
    const main = document.createElement('main');
    main.id = 'main-viewport-router';
    main.className = 'flex-1 flex flex-col min-w-0 min-h-0 h-full overflow-hidden relative select-none';

    // 1. Instantiate view controllers
    const studio = this.registerChild(new CanvasStudioView());
    const explorer = this.registerChild(new AppExplorerView(() => studio.getCanvas()));
    const gallery = this.registerChild(new CloudGalleryView());
    const batch = this.registerChild(new BatchWorkbenchView(() => studio.getCanvas()));

    const explorerEl = explorer.render();
    const studioEl = studio.render();
    const galleryEl = gallery.render();
    const batchEl = batch.render();

    this.views.set('explorer', { instance: explorer, element: explorerEl });
    this.views.set('studio', { instance: studio, element: studioEl });
    this.views.set('gallery', { instance: gallery, element: galleryEl });
    this.views.set('batch', { instance: batch, element: batchEl });

    // 2. Append all views to DOM with hidden/transition styling
    for (const [, { element }] of this.views) {
      element.classList.add('hidden', 'w-full', 'h-full', 'transition-opacity', 'duration-150');
      main.appendChild(element);
    }

    this.container = main;

    // 3. Initialize view visibility with current $activeView
    this.switchView($activeView.get());

    // 4. Reactively switch views
    this.subscribe($activeView, (targetView) => {
      this.switchView(targetView);
    });

    return main;
  }

  private switchView(targetView: StudioView): void {
    for (const [key, { element }] of this.views) {
      if (key === targetView) {
        element.classList.remove('hidden');
        // Trigger opacity transition cleanly
        element.classList.add('opacity-100');
        element.classList.remove('opacity-0');
      } else {
        element.classList.add('hidden', 'opacity-0');
        element.classList.remove('opacity-100');
      }
    }
  }

  public getViewInstance<T extends BaseComponent>(view: StudioView): T | null {
    const entry = this.views.get(view);
    return entry ? (entry.instance as T) : null;
  }

  public override destroy(): void {
    this.views.clear();
    super.destroy();
  }
}
