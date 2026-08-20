/**
 * Global Drag Guard and Universal Dropzone Controller.
 * Prevents default Chromium file navigation and handles nested element drag flicker.
 */

/**
 * Initializes global window listeners to prevent Chromium from navigating to dropped file URLs.
 */
export function initGlobalDragGuard(): () => void {
  const preventNav = (e: DragEvent): void => {
    e.preventDefault();
  };

  window.addEventListener('dragover', preventNav, false);
  window.addEventListener('drop', preventNav, false);

  return () => {
    window.removeEventListener('dragover', preventNav);
    window.removeEventListener('drop', preventNav);
  };
}

/**
 * High-performance dropzone controller tracking drag counter to eliminate child-element flicker.
 */
export class DropzoneController {
  private dragEnterCount = 0;

  public attach(
    element: HTMLElement,
    onDrop: (file: File, nativePath: string) => void,
    onHighlightChange?: (isHighlighted: boolean) => void
  ): () => void {
    const handleDragEnter = (e: DragEvent): void => {
      e.preventDefault();
      e.stopPropagation();
      this.dragEnterCount++;
      if (this.dragEnterCount === 1) {
        element.classList.add('drop-highlight');
        onHighlightChange?.(true);
      }
    };

    const handleDragLeave = (e: DragEvent): void => {
      e.preventDefault();
      e.stopPropagation();
      this.dragEnterCount--;
      if (this.dragEnterCount <= 0) {
        this.dragEnterCount = 0;
        element.classList.remove('drop-highlight');
        onHighlightChange?.(false);
      }
    };

    const handleDragOver = (e: DragEvent): void => {
      e.preventDefault();
      e.stopPropagation();
      if (e.dataTransfer) {
        e.dataTransfer.dropEffect = 'copy';
      }
      if (this.dragEnterCount === 0) {
        this.dragEnterCount = 1;
        element.classList.add('drop-highlight');
        onHighlightChange?.(true);
      }
    };

    const handleDrop = (e: DragEvent): void => {
      e.preventDefault();
      e.stopPropagation();
      this.dragEnterCount = 0;
      element.classList.remove('drop-highlight');
      onHighlightChange?.(false);

      const file = e.dataTransfer?.files?.[0];
      if (file) {
        let nativePath = '';
        try {
          if (window.electronAPI?.getPathForFile) {
            nativePath = window.electronAPI.getPathForFile(file);
          } else if ((file as unknown as { path?: string }).path) {
            nativePath = (file as unknown as { path?: string }).path || '';
          }
        } catch {
          nativePath = (file as unknown as { path?: string }).path || '';
        }
        onDrop(file, nativePath);
      }
    };

    element.addEventListener('dragenter', handleDragEnter);
    element.addEventListener('dragleave', handleDragLeave);
    element.addEventListener('dragover', handleDragOver);
    element.addEventListener('drop', handleDrop);

    return () => {
      element.removeEventListener('dragenter', handleDragEnter);
      element.removeEventListener('dragleave', handleDragLeave);
      element.removeEventListener('dragover', handleDragOver);
      element.removeEventListener('drop', handleDrop);
    };
  }
}
