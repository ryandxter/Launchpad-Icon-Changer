import { atom } from 'nanostores';
import type { ThemeMode, ResolvedTheme } from '@/types/theme';

const STORAGE_KEY = 'launchpad_theme_preference';

function getInitialMode(): ThemeMode {
  if (typeof window === 'undefined' || !window.localStorage) {
    return 'system';
  }
  const stored = localStorage.getItem(STORAGE_KEY);
  if (stored === 'dark' || stored === 'light' || stored === 'system') {
    return stored as ThemeMode;
  }
  return 'system';
}

function resolveSystemTheme(): ResolvedTheme {
  if (typeof window !== 'undefined' && window.matchMedia && window.matchMedia('(prefers-color-scheme: light)').matches) {
    return 'light';
  }
  return 'dark';
}

export const $themeMode = atom<ThemeMode>(getInitialMode());
export const $resolvedTheme = atom<ResolvedTheme>(
  getInitialMode() === 'system' ? resolveSystemTheme() : (getInitialMode() as ResolvedTheme)
);

export function applyTheme(): void {
  if (typeof document === 'undefined') return;

  const mode = $themeMode.get();
  const resolved: ResolvedTheme = mode === 'system' ? resolveSystemTheme() : mode;

  $resolvedTheme.set(resolved);

  const root = document.documentElement;
  if (resolved === 'dark') {
    root.classList.add('dark');
    root.classList.remove('light');
    root.style.colorScheme = 'dark';
  } else {
    root.classList.add('light');
    root.classList.remove('dark');
    root.style.colorScheme = 'light';
  }
}

export function setThemeMode(mode: ThemeMode): void {
  $themeMode.set(mode);
  if (typeof window !== 'undefined' && window.localStorage) {
    localStorage.setItem(STORAGE_KEY, mode);
  }
  applyTheme();
}

export function initThemeListener(): () => void {
  applyTheme();

  if (typeof window === 'undefined' || !window.matchMedia) {
    return () => {};
  }

  const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)');
  const listener = () => {
    if ($themeMode.get() === 'system') {
      applyTheme();
    }
  };

  if (mediaQuery.addEventListener) {
    mediaQuery.addEventListener('change', listener);
    return () => mediaQuery.removeEventListener('change', listener);
  } else if ('addListener' in mediaQuery) {
    // Legacy Safari support
    (mediaQuery as { addListener: (cb: () => void) => void }).addListener(listener);
    return () => (mediaQuery as { removeListener: (cb: () => void) => void }).removeListener(listener);
  }

  return () => {};
}
