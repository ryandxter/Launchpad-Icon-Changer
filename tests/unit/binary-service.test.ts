import { describe, it, expect, vi } from 'vitest';

vi.mock('electron', () => ({
  app: {
    isPackaged: false,
    getAppPath: () => process.cwd(),
  },
}));

import { BinaryService } from '../../src/main/services/binary-service';

describe('BinaryService Resolver', () => {
  it('should resolve a valid executable for the Python sidecar', () => {
    const resolution = BinaryService.resolveSidecarExecutable();
    expect(resolution).toBeDefined();
    expect(typeof resolution.executable).toBe('string');
    expect(resolution.executable.length).toBeGreaterThan(0);
    expect(Array.isArray(resolution.argsPrefix)).toBe(true);
    expect(typeof resolution.isStandaloneBinary).toBe('boolean');
  });
});
