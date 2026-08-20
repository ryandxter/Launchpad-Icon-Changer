import { describe, it, expect } from 'vitest';
import * as fs from 'fs';
import * as path from 'path';

describe('Design Tokens & Doppelrand Geometry CSS', () => {
  const tokensPath = path.resolve(__dirname, '../../src/renderer/src/styles/tokens.css');
  const themePath = path.resolve(__dirname, '../../src/renderer/src/styles/theme.css');
  const animationsPath = path.resolve(__dirname, '../../src/renderer/src/styles/animations.css');

  const tokensCss = fs.readFileSync(tokensPath, 'utf-8');
  const themeCss = fs.readFileSync(themePath, 'utf-8');
  const animationsCss = fs.readFileSync(animationsPath, 'utf-8');

  it('should define Pure Monochrome Minimal dark mode tokens', () => {
    expect(tokensCss).toContain('--bg-app: #09090b');
    expect(tokensCss).toContain('--bg-surface: #121215');
    expect(tokensCss).toContain('--bg-surface-elevated: #18181b');
    expect(tokensCss).toContain('--bg-card: rgba(24, 24, 27, 0.75)');
    expect(tokensCss).toContain('--color-primary: #ffffff');
    expect(tokensCss).toContain('--color-on-primary: #09090b');
    expect(tokensCss).toContain('--border-hairline: rgba(255, 255, 255, 0.08)');
    expect(tokensCss).toContain('--border-glass: rgba(255, 255, 255, 0.12)');
    expect(tokensCss).toContain('--shadow-inset-sheen: inset 0 1px 1px 0 rgba(255, 255, 255, 0.15)');
    expect(tokensCss).toContain('--shadow-glass: 0 8px 32px rgba(0, 0, 0, 0.50)');
    expect(tokensCss).toContain('--shadow-toast: 0 16px 40px -8px rgba(0, 0, 0, 0.65)');
  });

  it('should define Pure Monochrome Minimal light mode tokens', () => {
    expect(tokensCss).toContain('html.light');
    expect(tokensCss).toContain('--bg-app: #f8f9fa');
    expect(tokensCss).toContain('--bg-surface: #ffffff');
    expect(tokensCss).toContain('--color-primary: #09090b');
    expect(tokensCss).toContain('--color-on-primary: #ffffff');
    expect(tokensCss).toContain('--border-hairline: rgba(0, 0, 0, 0.06)');
    expect(tokensCss).toContain('--border-glass: rgba(0, 0, 0, 0.10)');
    expect(tokensCss).toContain('--shadow-inset-sheen: inset 0 1px 1px 0 rgba(255, 255, 255, 0.90)');
  });

  it('should define Doppelrand double-bezel utility classes', () => {
    expect(tokensCss).toContain('.doppel-card {');
    expect(tokensCss).toContain('.doppel-card-interactive {');
    expect(tokensCss).toContain('.doppel-pill {');
    expect(tokensCss).toContain('.doppel-input {');
    expect(tokensCss).toContain('contain: paint layout;');
    expect(tokensCss).toContain('box-shadow: var(--shadow-inset-sheen), var(--shadow-glass);');
  });

  it('should define macOS drag regions and traffic clearance', () => {
    expect(tokensCss).toContain('.app-drag-region {');
    expect(tokensCss).toContain('-webkit-app-region: drag;');
    expect(tokensCss).toContain('.app-no-drag {');
    expect(tokensCss).toContain('-webkit-app-region: no-drag;');
    expect(tokensCss).toContain('.traffic-light-clearance {');
  });

  it('should define Apple spring easing curves in theme.css', () => {
    expect(themeCss).toContain('--ease-spring: cubic-bezier(0.32, 0.72, 0, 1);');
    expect(themeCss).toContain('--ease-spring-snappy: cubic-bezier(0.16, 1, 0.3, 1);');
    expect(themeCss).toContain('--ease-spring-bounce: cubic-bezier(0.34, 1.56, 0.64, 1);');
  });

  it('should define hardware-accelerated animations and reduced-motion fallback in animations.css', () => {
    expect(animationsCss).toContain('@keyframes pulse-glow {');
    expect(animationsCss).toContain('.animate-pulse-glow {');
    expect(animationsCss).toContain('@keyframes toast-slide-in {');
    expect(animationsCss).toContain('@keyframes toast-slide-out {');
    expect(animationsCss).toContain('@keyframes progress-countdown {');
    expect(animationsCss).toContain('.animate-toast-enter {');
    expect(animationsCss).toContain('.animate-toast-exit {');
    expect(animationsCss).toContain('.transition-spring {');
    expect(animationsCss).toContain('.transition-spring-snappy {');
    expect(animationsCss).toContain('@media (prefers-reduced-motion: reduce) {');
  });
});
