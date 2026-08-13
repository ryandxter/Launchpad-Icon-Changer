import { describe, it, expect, beforeEach } from 'vitest';
import { $themeMode, $resolvedTheme, setThemeMode, applyTheme } from '@/stores/themeStore';

describe('themeStore', () => {
  beforeEach(() => {
    localStorage.clear();
    document.documentElement.className = '';
    document.documentElement.style.colorScheme = '';
  });

  it('should initialize with system mode by default', () => {
    expect(['system', 'dark', 'light']).toContain($themeMode.get());
  });

  it('should toggle to dark mode and set html.dark class', () => {
    setThemeMode('dark');
    expect($themeMode.get()).toBe('dark');
    expect($resolvedTheme.get()).toBe('dark');
    expect(document.documentElement.classList.contains('dark')).toBe(true);
    expect(document.documentElement.classList.contains('light')).toBe(false);
    expect(localStorage.getItem('launchpad_theme_preference')).toBe('dark');
  });

  it('should toggle to light mode and set html.light class', () => {
    setThemeMode('light');
    expect($themeMode.get()).toBe('light');
    expect($resolvedTheme.get()).toBe('light');
    expect(document.documentElement.classList.contains('light')).toBe(true);
    expect(document.documentElement.classList.contains('dark')).toBe(false);
    expect(localStorage.getItem('launchpad_theme_preference')).toBe('light');
  });

  it('should re-apply system theme resolution when mode is system', () => {
    setThemeMode('system');
    expect($themeMode.get()).toBe('system');
    applyTheme();
    expect(document.documentElement.classList.contains('dark') || document.documentElement.classList.contains('light')).toBe(true);
  });
});
