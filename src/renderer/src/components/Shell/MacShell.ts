import { BaseComponent } from '../Common/BaseComponent';
import { AmbientBackdrop } from './AmbientBackdrop';
import { HeaderBar } from './HeaderBar';
import { NavSidebar } from '../Sidebar/NavSidebar';
import { MainViewportRouter } from './MainViewportRouter';
import { RightInspector } from '../Inspector/RightInspector';
import { ApiPlaygroundDrawer } from '../Playground/ApiPlaygroundDrawer';
import { MaintenanceHub } from '../System/MaintenanceHub';
import { DoctorModal } from '../Modals/DoctorModal';
import { AgyGeneratorModal } from '../Modals/AgyGeneratorModal';
import { IconPreviewModal } from '../Modals/IconPreviewModal';
import { ToastSystem } from '../Feedback/ToastSystem';
import { setSidebarCollapsed, openModal } from '@/stores/uiStore';

export class MacShell extends BaseComponent {
  private headerBar: HeaderBar | null = null;
  private navSidebar: NavSidebar | null = null;
  private router: MainViewportRouter | null = null;
  private rightInspector: RightInspector | null = null;
  private playgroundDrawer: ApiPlaygroundDrawer | null = null;
  private maintenanceHub: MaintenanceHub | null = null;
  private doctorModal: DoctorModal | null = null;
  private agyGeneratorModal: AgyGeneratorModal | null = null;
  private iconPreviewModal: IconPreviewModal | null = null;
  private toastSystem: ToastSystem | null = null;
  private backdrop: AmbientBackdrop | null = null;

  public render(): HTMLElement {
    const root = document.createElement('div');
    root.id = 'mac-shell-root';
    root.className = 'w-screen h-screen flex flex-col overflow-hidden select-none bg-app-bg text-on-surface';

    // 1. Ambient Lighting Backdrop
    this.backdrop = new AmbientBackdrop();
    this.backdrop.mount(root);

    // 2. Frameless Header Bar (52px with 84px traffic clearance)
    this.headerBar = this.registerChild(new HeaderBar());
    root.appendChild(this.headerBar.render());

    // 3. Middle 3-Pane Row Container (calc(100vh - 52px))
    const middleRow = document.createElement('div');
    middleRow.id = 'mac-shell-viewport';
    middleRow.className = 'w-full h-[calc(100vh-52px)] flex flex-row min-h-0 overflow-hidden relative z-10';

    // 3a. Navigation Sidebar (Left)
    this.navSidebar = this.registerChild(new NavSidebar());
    middleRow.appendChild(this.navSidebar.render());

    // 3b. Main Viewport Virtual Router (Center)
    this.router = this.registerChild(new MainViewportRouter());
    middleRow.appendChild(this.router.render());

    // 3c. Companion Right Inspector (Right)
    this.rightInspector = this.registerChild(new RightInspector());
    middleRow.appendChild(this.rightInspector.render());

    root.appendChild(middleRow);

    // 4. Modals & Drawers
    this.playgroundDrawer = this.registerChild(new ApiPlaygroundDrawer());
    this.playgroundDrawer.mount(root);

    this.maintenanceHub = this.registerChild(new MaintenanceHub());
    this.maintenanceHub.mount(root);

    this.doctorModal = this.registerChild(new DoctorModal());
    this.doctorModal.mount(root);

    this.agyGeneratorModal = this.registerChild(new AgyGeneratorModal());
    this.agyGeneratorModal.mount(root);

    this.iconPreviewModal = this.registerChild(new IconPreviewModal());
    this.iconPreviewModal.mount(root);

    this.toastSystem = this.registerChild(new ToastSystem());
    this.toastSystem.mount(root);

    // 5. Custom Event Listeners for Modals
    const handleOpenPlayground = () => {
      this.playgroundDrawer?.open();
      openModal('api-playground');
    };
    const handleOpenMaintenance = () => {
      this.maintenanceHub?.open();
      openModal('system-doctor');
    };

    this.addEventListener(window, 'open-api-playground', handleOpenPlayground);
    this.addEventListener(window, 'open-maintenance-hub', handleOpenMaintenance);

    // 6. Responsive Window Resize Handler (< 1100px auto-collapses sidebar)
    const handleResize = () => {
      if (typeof window !== 'undefined' && window.innerWidth < 1100) {
        setSidebarCollapsed(true);
      }
    };
    this.addEventListener(window, 'resize', handleResize);

    // Check initial window size if running in browser
    if (typeof window !== 'undefined' && window.innerWidth < 1100) {
      setSidebarCollapsed(true);
    }

    this.container = root;
    return root;
  }

  public getHeaderBar(): HeaderBar | null {
    return this.headerBar;
  }

  public getNavSidebar(): NavSidebar | null {
    return this.navSidebar;
  }

  public getRouter(): MainViewportRouter | null {
    return this.router;
  }

  public getRightInspector(): RightInspector | null {
    return this.rightInspector;
  }

  public getDoctorModal(): DoctorModal | null {
    return this.doctorModal;
  }

  public getAgyGeneratorModal(): AgyGeneratorModal | null {
    return this.agyGeneratorModal;
  }

  public getIconPreviewModal(): IconPreviewModal | null {
    return this.iconPreviewModal;
  }

  public override destroy(): void {
    if (this.backdrop) {
      this.backdrop.destroy();
      this.backdrop = null;
    }
    this.headerBar = null;
    this.navSidebar = null;
    this.router = null;
    this.rightInspector = null;
    this.playgroundDrawer = null;
    this.maintenanceHub = null;
    this.doctorModal = null;
    this.agyGeneratorModal = null;
    this.iconPreviewModal = null;
    this.toastSystem = null;
    super.destroy();
  }
}
