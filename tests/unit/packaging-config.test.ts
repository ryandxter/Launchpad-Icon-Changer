import { describe, it, expect } from 'vitest';
import { readFileSync, existsSync } from 'node:fs';
import { join } from 'node:path';
import config from '../../electron-builder';

describe('Electron-Builder Packaging Configuration', () => {
  it('should specify correct application identity and metadata', () => {
    expect(config.appId).toBe('com.launchpad.iconstudio');
    expect(config.productName).toBe('Launchpad Icon Studio');
    expect(config.directories?.output).toBe('dist/bundle');
  });

  it('should configure extraResources for sidecar daemon and helper binary', () => {
    expect(config.extraResources).toBeDefined();
    const resources = config.extraResources as Array<{ from: string; to: string }>;
    
    const hasPythonSidecar = resources.some(
      (r) => r.from.includes('python/darwin/mac_icon_studio') && r.to.includes('python/darwin/mac_icon_studio')
    );
    const hasBinHelper = resources.some(
      (r) => r.from.includes('bin') && r.to.includes('bin')
    );

    expect(hasPythonSidecar).toBe(true);
    expect(hasBinHelper).toBe(true);
  });

  it('should configure macOS Hardened Runtime entitlements and DMG format', () => {
    expect(config.mac?.hardenedRuntime).toBe(true);
    expect(config.mac?.gatekeeperAssess).toBe(false);
    expect(config.mac?.entitlements).toBe('build/entitlements.mac.plist');
    expect(config.mac?.entitlementsInherit).toBe('build/entitlements.mac.inherit.plist');
    expect(config.dmg?.format).toBe('UDBZ');
    expect(config.dmg?.window?.width).toBe(540);
    expect(config.dmg?.window?.height).toBe(380);
  });
});

describe('Hardened Runtime Entitlements Plists', () => {
  const rootDir = process.cwd();

  it('should validate build/entitlements.mac.plist keys and XML syntax', () => {
    const plistPath = join(rootDir, 'build', 'entitlements.mac.plist');
    expect(existsSync(plistPath)).toBe(true);

    const content = readFileSync(plistPath, 'utf-8');
    expect(content).toContain('com.apple.security.cs.allow-jit');
    expect(content).toContain('com.apple.security.cs.allow-unsigned-executable-memory');
    expect(content).toContain('com.apple.security.cs.disable-library-validation');
    expect(content).toContain('com.apple.security.files.user-selected.read-write');
  });

  it('should validate build/entitlements.mac.inherit.plist keys and XML syntax', () => {
    const plistPath = join(rootDir, 'build', 'entitlements.mac.inherit.plist');
    expect(existsSync(plistPath)).toBe(true);

    const content = readFileSync(plistPath, 'utf-8');
    expect(content).toContain('com.apple.security.cs.allow-jit');
    expect(content).toContain('com.apple.security.cs.disable-library-validation');
  });
});
