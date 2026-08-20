import '@/styles/theme.css';
import '@/styles/tokens.css';
import '@/styles/animations.css';

import { initThemeListener } from '@/stores/themeStore';
import { startHealthMonitoring } from '@/services/healthMonitor';
import { loadApps } from '@/stores/appStore';
import { getSidecarConnection } from '@/api/client';
import { MacShell } from '@/components/Shell/MacShell';
import { AppContainer } from '@/components/Shell/AppContainer';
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
 * Launchpad Icon Studio - macOS Sequoia 3-Pane Adaptive Desktop Studio Entry
 */
export function initApp(): void {
  // If previously initialized in dev/HMR, clean up prior shell and listeners
  if (window.__STUDIO_CLEANUP_FN__) {
    try {
      window.__STUDIO_CLEANUP_FN__();
    } catch {
      // ignore cleanup errors
    }
  }

  console.log('[Engine] Launchpad Icon Studio v3.0 - macOS Sequoia Shell Initialized');
  window.__STUDIO_INITIALIZED__ = true;

  const root = document.getElementById('app') || document.body;
  root.innerHTML = '';

  // 1. Initialize Auto Dark/Light theme synchronization
  initThemeListener();

  // 2. Instantiate and mount macOS Sequoia 3-Pane Shell
  const macShell = new MacShell();
  macShell.mount(root);

  // 3. Initialize Global Keyboard Shortcut Engine
  const appContainer = new AppContainer();
  appContainer.initGlobalShortcuts();

  // 4. Initialize Lenis Smooth Scrolling Engine
  motionEngine.init();

  // 5. Initialize Magnetic Physics on interactive header & sidebar buttons
  initAllMagneticElements(
    document,
    '#btn-toggle-sidebar, #btn-toggle-inspector, #header-theme-toggle, #header-refresh-dock, #header-search-pill, #btn-sidebar-collapse-footer'
  );

  // 6. Observe staggered card animations
  observeStaggeredCards(document);

  // 7. Start background health telemetry
  startHealthMonitoring(3000);

  // 8. Register HMR & teardown callback
  window.__STUDIO_CLEANUP_FN__ = () => {
    appContainer.destroy();
    macShell.destroy();
  };

  // 9. Kick off application scanning after sidecar handshake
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
