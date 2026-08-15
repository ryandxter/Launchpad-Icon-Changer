import '@/styles/theme.css';
import '@/styles/tokens.css';
import '@/styles/animations.css';

import { initThemeListener } from '@/stores/themeStore';
import { startHealthMonitoring } from '@/services/healthMonitor';
import { loadApps } from '@/stores/appStore';
import { getSidecarConnection } from '@/api/client';
import { $activeTab } from '@/stores/uiStore';
import { AmbientBackdrop } from '@/components/Shell/AmbientBackdrop';
import { AppContainer } from '@/components/Shell/AppContainer';
import { IslandNav } from '@/components/Navigation/IslandNav';
import { RightColumn } from '@/components/Shell/RightColumn';
import { ToastSystem } from '@/components/Feedback/ToastSystem';
import { StudioWorkspace } from '@/components/Studio/StudioWorkspace';
import { AppGrid } from '@/components/Explorer/AppGrid';
import { MacosiconsGallery } from '@/components/Gallery/MacosiconsGallery';
import { ApiPlaygroundDrawer } from '@/components/Playground/ApiPlaygroundDrawer';
import { MaintenanceHub } from '@/components/System/MaintenanceHub';
import { motionEngine } from '@/services/motionEngine';
import { initAllMagneticElements } from '@/utils/magnetic';
import { observeStaggeredCards } from '@/utils/scrollObserver';

declare global {
  interface Window {
    __STUDIO_INITIALIZED__?: boolean;
    __STUDIO_CLEANUP_FN__?: () => void;
  }
}

/**
 * Launchpad Icon Studio - 3-Column Studio Workbench Entry
 */
export function initApp(): void {
  // If previously initialized in dev/HMR, clean up prior listeners and intervals
  if (window.__STUDIO_CLEANUP_FN__) {
    try {
      window.__STUDIO_CLEANUP_FN__();
    } catch {
      // ignore cleanup errors
    }
  }

  console.log('[Engine] Icon Studio v2.0 - 3-Column Studio Workbench Initialized');
  window.__STUDIO_INITIALIZED__ = true;

  const root = document.getElementById('app') || document.body;
  root.innerHTML = '';

  // 1. Initialize Auto Dark/Light theme synchronization
  initThemeListener();

  // 2. Mount Ambient Radial Mesh Lighting Backdrop
  const backdrop = new AmbientBackdrop();
  backdrop.mount(root);

  // 3. Mount Sticky Top Navigation Bar
  const topNav = new IslandNav();
  topNav.mount(root);

  // 4. Main 3-Column Studio Layout Container
  const mainWrapper = document.createElement('main');
  mainWrapper.id = 'main-workspace-container';
  mainWrapper.className =
    'flex-1 flex flex-row overflow-hidden p-3 md:p-5 gap-3 md:gap-5 max-w-container-max mx-auto w-full h-[calc(100vh-4rem)]';

  // 4a. Center Studio Canvas Workspace (Instantiate first to share canvas getter)
  const workspace = new StudioWorkspace();
  const workspaceEl = workspace.render();

  // 4b. Left Column: Installed Applications Selection & Batch Manager
  const appGrid = new AppGrid(() => workspace.getCanvas());
  const appGridEl = appGrid.render();

  // 4c. Right Column: AGY AI Generator & Live macOS Dock Preview
  const rightColumn = new RightColumn();
  const rightColumnEl = rightColumn.render();

  // 4d. macOSIcons 10,000+ Community Gallery (View for gallery tab)
  const gallery = new MacosiconsGallery();
  const galleryEl = gallery.render();
  galleryEl.classList.add('hidden');

  // Append 3 columns to Main Layout
  mainWrapper.appendChild(appGridEl);
  mainWrapper.appendChild(workspaceEl);
  mainWrapper.appendChild(rightColumnEl);
  mainWrapper.appendChild(galleryEl);

  root.appendChild(mainWrapper);

  // Reactivity: Switch tabs between 3-Column Studio Workbench vs Cloud Gallery
  const unsubs: Array<() => void> = [];
  const tabUnsub = $activeTab.subscribe((tab) => {
    if (tab === 'studio') {
      appGridEl.classList.remove('hidden');
      workspaceEl.classList.remove('hidden');
      rightColumnEl.classList.remove('hidden');
      galleryEl.classList.add('hidden');
    } else {
      appGridEl.classList.add('hidden');
      workspaceEl.classList.add('hidden');
      rightColumnEl.classList.add('hidden');
      galleryEl.classList.remove('hidden');
    }
  });
  unsubs.push(tabUnsub);

  // 5. Mount Developer REST API Playground Drawer Modal
  const playgroundDrawer = new ApiPlaygroundDrawer();
  playgroundDrawer.mount(root);
  const handleOpenPlayground = () => playgroundDrawer.open();
  window.addEventListener('open-api-playground', handleOpenPlayground);

  // 6. Mount System Diagnostics & Maintenance Hub Modal
  const maintenanceHub = new MaintenanceHub();
  maintenanceHub.mount(root);
  const handleOpenMaintenance = () => maintenanceHub.open();
  window.addEventListener('open-maintenance-hub', handleOpenMaintenance);

  // 7. Mount Reactive Toast Feedback Portal
  const toastSystem = new ToastSystem();
  toastSystem.mount(root);

  // 8. Initialize Global Shortcuts
  const appContainer = new AppContainer();
  appContainer.initGlobalShortcuts();

  // 9. Initialize Lenis Smooth Scrolling Engine
  motionEngine.init();

  // 10. Initialize Magnetic Hover Physics
  initAllMagneticElements(
    document,
    '.btn-primary, #nav-theme-toggle, #nav-refresh-dock, #nav-shutdown-btn, #btn-batch-autofetch'
  );

  // 11. Observe staggered card animations
  observeStaggeredCards(document);

  // 12. Start background health telemetry
  startHealthMonitoring(3000);

  // Register teardown callback
  window.__STUDIO_CLEANUP_FN__ = () => {
    window.removeEventListener('open-api-playground', handleOpenPlayground);
    window.removeEventListener('open-maintenance-hub', handleOpenMaintenance);
    appContainer.destroy();
    unsubs.forEach((fn) => fn());
  };

  // 13. Kick off application scanning after sidecar handshake
  getSidecarConnection().then(async () => {
    try {
      const apps = await loadApps();
      console.log(`[Apps] Loaded ${apps.length} applications from macOS system`);
    } catch (err) {
      console.error('[Apps] Initial application scan failed:', err);
    }
  });
}

// Auto-run on DOM ready
if (typeof document !== 'undefined') {
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initApp);
  } else {
    initApp();
  }
}
