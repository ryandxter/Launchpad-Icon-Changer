/**
 * Theme mode and color tokens.
 */

export type ThemeMode = 'system' | 'dark' | 'light';
export type ResolvedTheme = 'dark' | 'light';

export interface ThemeState {
  mode: ThemeMode;
  resolved: ResolvedTheme;
}
