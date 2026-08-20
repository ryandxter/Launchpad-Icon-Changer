import { BaseComponent } from '../Common/BaseComponent';
import { MacosiconsGallery } from '../Gallery/MacosiconsGallery';

/**
 * CloudGalleryView Component
 * View controller wrapping MacosiconsGallery for 10,000+ community icons discovery.
 */
export class CloudGalleryView extends BaseComponent {
  private gallery: MacosiconsGallery | null = null;

  public render(): HTMLElement {
    const viewContainer = document.createElement('div');
    viewContainer.id = 'view-cloud-gallery';
    viewContainer.className = 'w-full h-full flex flex-col min-h-0 min-w-0 p-3 md:p-5 overflow-hidden select-none';

    this.gallery = new MacosiconsGallery();
    const galleryEl = this.gallery.render();

    viewContainer.appendChild(galleryEl);
    this.container = viewContainer;
    return viewContainer;
  }

  public getGallery(): MacosiconsGallery | null {
    return this.gallery;
  }

  public override destroy(): void {
    if (this.gallery) {
      this.gallery.destroy();
      this.gallery = null;
    }
    super.destroy();
  }
}
