import { BaseComponent } from '../Common/BaseComponent';
import { StudioWorkspace } from '../Studio/StudioWorkspace';

/**
 * CanvasStudioView Component
 * View controller wrapping StudioWorkspace for 1024×1024 Retina squircle canvas editing.
 */
export class CanvasStudioView extends BaseComponent {
  private workspace: StudioWorkspace | null = null;

  public render(): HTMLElement {
    const viewContainer = document.createElement('div');
    viewContainer.id = 'view-canvas-studio';
    viewContainer.className = 'w-full h-full flex flex-col min-h-0 min-w-0 p-3 md:p-5 overflow-hidden select-none';

    this.workspace = new StudioWorkspace();
    const workspaceEl = this.workspace.render();

    viewContainer.appendChild(workspaceEl);
    this.container = viewContainer;
    return viewContainer;
  }

  public getCanvas(): HTMLCanvasElement | null {
    return this.workspace?.getCanvas() || null;
  }

  public override destroy(): void {
    if (this.workspace) {
      this.workspace.destroy();
      this.workspace = null;
    }
    super.destroy();
  }
}
