import '@/styles/theme.css';
import '@/styles/tokens.css';
import '@/styles/animations.css';

import { initThemeListener } from '@/stores/themeStore';
import { startHealthMonitoring } from '@/services/healthMonitor';
import { loadApps } from '@/stores/appStore';
import { AmbientBackdrop } from '@/components/Shell/AmbientBackdrop';
import { AppContainer } from '@/components/Shell/AppContainer';
import { IslandNav } from '@/components/Navigation/IslandNav';
import { ToastSystem } from '@/components/Feedback/ToastSystem';
import { motionEngine } from '@/services/motionEngine';
import { initAllMagneticElements } from '@/utils/magnetic';
import { observeStaggeredCards } from '@/utils/scrollObserver';

/**
 * Launchpad Icon Studio - Modern Vite Engine Entry
 */
export function initApp(): void {
  console.log('🚀 Launchpad Icon Studio v2.0 - Kinetic Glass Engine Initialized');

  // 1. Initialize Auto Dark/Light theme synchronization
  initThemeListener();

  // 2. Mount Ambient Radial Mesh Lighting Backdrop
  const backdrop = new AmbientBackdrop();
  backdrop.mount(document.body);

  // 3. Mount Detached Floating Island Navigation
  const islandNav = new IslandNav();
  islandNav.mount(document.body);

  // 4. Mount Reactive Toast Feedback Portal
  const toastSystem = new ToastSystem();
  toastSystem.mount(document.body);

  // 5. Initialize Global Shortcuts
  const appContainer = new AppContainer();
  appContainer.initGlobalShortcuts();

  // 6. Initialize Lenis Momentum Smooth Scrolling Engine
  motionEngine.init();

  // 7. Initialize Magnetic Hover Physics on CTA buttons
  initAllMagneticElements(document, '.btn-primary, #nav-theme-toggle, #nav-refresh-dock');

  // 8. Observe and animate staggered cards
  observeStaggeredCards(document);

  // 9. Start background health telemetry for floating Island navbar
  startHealthMonitoring(3000);

  // 10. Kick off application scanning
  loadApps().then((apps) => {
    console.log(`✨ Loaded ${apps.length} applications from macOS system`);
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
