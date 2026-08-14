import '@/styles/theme.css';
import '@/styles/tokens.css';
import '@/styles/animations.css';

import { initThemeListener } from '@/stores/themeStore';
import { startHealthMonitoring } from '@/services/healthMonitor';
import { loadApps } from '@/stores/appStore';
import { $activeTab } from '@/stores/uiStore';
import { AmbientBackdrop } from '@/components/Shell/AmbientBackdrop';
import { AppContainer } from '@/components/Shell/AppContainer';
import { IslandNav } from '@/components/Navigation/IslandNav';
import { ToastSystem } from '@/components/Feedback/ToastSystem';
import { StudioWorkspace } from '@/components/Studio/StudioWorkspace';
import { AppGrid } from '@/components/Explorer/AppGrid';
import { MacosiconsGallery } from '@/components/Gallery/MacosiconsGallery';
import { AgyGeneratorDrawer } from '@/components/AI/AgyGeneratorDrawer';
import { ApiPlaygroundDrawer } from '@/components/Playground/ApiPlaygroundDrawer';
import { MaintenanceHub } from '@/components/System/MaintenanceHub';
import { motionEngine } from '@/services/motionEngine';
import { initAllMagneticElements } from '@/utils/magnetic';
import { observeStaggeredCards } from '@/utils/scrollObserver';

/**
 * Launchpad Icon Studio - Modern Vite Engine Entry
 */
export function initApp(): void {
  console.log('[Engine] Launchpad Icon Studio v2.0 - Kinetic Glass Engine Initialized');

  // Hide legacy fallback static container if present
  const legacyApp = document.querySelector('.app-container');
  if (legacyApp) {
    (legacyApp as HTMLElement).style.display = 'none';
  }

  // 1. Initialize Auto Dark/Light theme synchronization
  initThemeListener();

  // 2. Mount Ambient Radial Mesh Lighting Backdrop
  const backdrop = new AmbientBackdrop();
  backdrop.mount(document.body);

  // 3. Mount Detached Floating Island Navigation
  const islandNav = new IslandNav();
  islandNav.mount(document.body);

  // 4. Main Views Container
  const mainWrapper = document.createElement('main');
  mainWrapper.id = 'main-workspace-container';
  mainWrapper.className = 'w-full min-h-screen pb-20 pt-2 flex flex-col gap-6';

  // 4a. Studio Canvas Workspace & Dock Simulator
  const workspace = new StudioWorkspace();
  const workspaceEl = workspace.render();

  // 4b. Installed Applications Grid Explorer
  const appGrid = new AppGrid(() => {
    return document.querySelector('#squircle-canvas') as HTMLCanvasElement | null;
  });
  const appGridEl = appGrid.render();

  // 4c. System Maintenance & SQLite Cleaner Hub
  const maintenance = new MaintenanceHub();
  const maintenanceEl = maintenance.render();

  // 4d. macOSIcons Cloud Explorer
  const gallery = new MacosiconsGallery();
  const galleryEl = gallery.render();

  mainWrapper.appendChild(workspaceEl);
  mainWrapper.appendChild(appGridEl);
  mainWrapper.appendChild(maintenanceEl);
  mainWrapper.appendChild(galleryEl);

  document.body.appendChild(mainWrapper);

  // Reactivity: Switch tabs between Studio Workspace + Grid vs Cloud Gallery
  $activeTab.subscribe((tab) => {
    if (tab === 'studio') {
      workspaceEl.classList.remove('hidden');
      appGridEl.classList.remove('hidden');
      maintenanceEl.classList.remove('hidden');
      galleryEl.classList.add('hidden');
    } else {
      workspaceEl.classList.add('hidden');
      appGridEl.classList.add('hidden');
      maintenanceEl.classList.add('hidden');
      galleryEl.classList.remove('hidden');
    }
  });

  // 5. Mount AGY AI Generator Sliding Drawer Portal
  const aiDrawer = new AgyGeneratorDrawer();
  aiDrawer.mount(document.body);

  // 6. Mount Developer REST API Playground Drawer Portal
  const playgroundDrawer = new ApiPlaygroundDrawer();
  playgroundDrawer.mount(document.body);
  window.addEventListener('open-api-playground', () => {
    playgroundDrawer.open();
  });

  // 7. Mount Reactive Toast Feedback Portal
  const toastSystem = new ToastSystem();
  toastSystem.mount(document.body);

  // 8. Initialize Global Shortcuts
  const appContainer = new AppContainer();
  appContainer.initGlobalShortcuts();

  // 9. Initialize Lenis Momentum Smooth Scrolling Engine
  motionEngine.init();

  // 10. Initialize Magnetic Hover Physics on CTA buttons
  initAllMagneticElements(document, '.btn-primary, #nav-theme-toggle, #nav-refresh-dock, #nav-ai-generate, #nav-api-playground');

  // 11. Observe and animate staggered cards
  observeStaggeredCards(document);

  // 12. Start background health telemetry for floating Island navbar
  startHealthMonitoring(3000);

  // 13. Kick off application scanning
  loadApps().then((apps) => {
    console.log(`[Apps] Loaded ${apps.length} applications from macOS system`);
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
