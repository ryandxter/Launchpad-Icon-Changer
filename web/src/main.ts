import '@/styles/theme.css';
import '@/styles/tokens.css';
import '@/styles/animations.css';

import { initThemeListener } from '@/stores/themeStore';
import { startHealthMonitoring } from '@/services/healthMonitor';
import { loadApps } from '@/stores/appStore';

/**
 * Launchpad Icon Studio - Modern Vite Engine Entry
 */
export function initApp(): void {
  console.log('🚀 Launchpad Icon Studio v2.0 - Vite Engine Initialized');

  // 1. Initialize Auto Dark/Light theme synchronization
  initThemeListener();

  // 2. Start background health telemetry for floating Island navbar
  startHealthMonitoring(3000);

  // 3. Kick off application scanning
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
