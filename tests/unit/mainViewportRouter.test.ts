import { describe, it, expect, beforeEach } from 'vitest';
import { MainViewportRouter } from '@/components/Shell/MainViewportRouter';
import { $activeView, setActiveView } from '@/stores/uiStore';
import { AppExplorerView } from '@/components/Views/AppExplorerView';
import { CloudGalleryView } from '@/components/Views/CloudGalleryView';
import { BatchWorkbenchView } from '@/components/Views/BatchWorkbenchView';

describe('MainViewportRouter Component', () => {
  let router: MainViewportRouter;
  let element: HTMLElement;

  beforeEach(() => {
    document.body.innerHTML = '';
    setActiveView('explorer');

    router = new MainViewportRouter();
    element = router.render();
    document.body.appendChild(element);
  });

  it('should instantiate and cache all 3 core view controller instances in DOM', () => {
    expect(element.id).toBe('main-viewport-router');

    const explorerEl = element.querySelector('#view-app-explorer');
    const galleryEl = element.querySelector('#view-cloud-gallery');
    const batchEl = element.querySelector('#view-batch-workbench');

    expect(explorerEl).not.toBeNull();
    expect(galleryEl).not.toBeNull();
    expect(batchEl).not.toBeNull();

    expect(router.getViewInstance<AppExplorerView>('explorer')).toBeInstanceOf(AppExplorerView);
    expect(router.getViewInstance<CloudGalleryView>('gallery')).toBeInstanceOf(CloudGalleryView);
    expect(router.getViewInstance<BatchWorkbenchView>('batch')).toBeInstanceOf(BatchWorkbenchView);
  });

  it('should toggle view visibility reactively based on $activeView without unmounting DOM', () => {
    const explorerEl = element.querySelector('#view-app-explorer') as HTMLElement;
    const galleryEl = element.querySelector('#view-cloud-gallery') as HTMLElement;
    const batchEl = element.querySelector('#view-batch-workbench') as HTMLElement;

    // Initially explorer is active
    expect(explorerEl.classList.contains('hidden')).toBe(false);
    expect(galleryEl.classList.contains('hidden')).toBe(true);
    expect(batchEl.classList.contains('hidden')).toBe(true);

    // Switch to gallery
    setActiveView('gallery');
    expect(explorerEl.classList.contains('hidden')).toBe(true);
    expect(galleryEl.classList.contains('hidden')).toBe(false);
    expect(batchEl.classList.contains('hidden')).toBe(true);

    // Switch to batch
    setActiveView('batch');
    expect(explorerEl.classList.contains('hidden')).toBe(true);
    expect(galleryEl.classList.contains('hidden')).toBe(true);
    expect(batchEl.classList.contains('hidden')).toBe(false);

    // Switch back to explorer
    setActiveView('explorer');
    expect(explorerEl.classList.contains('hidden')).toBe(false);
    expect(galleryEl.classList.contains('hidden')).toBe(true);
    expect(batchEl.classList.contains('hidden')).toBe(true);
  });

  it('should tear down cleanly on destroy', () => {
    router.destroy();
    expect(document.body.contains(element)).toBe(false);
    expect(router.getViewInstance('explorer')).toBeNull();
  });
});
