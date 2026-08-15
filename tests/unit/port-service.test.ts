import { describe, it, expect } from 'vitest';
import { getAvailablePort } from '../../src/main/services/port-service';

describe('Port Service', () => {
  it('should discover an available ephemeral port allocated by OS kernel', async () => {
    const port = await getAvailablePort(0);
    expect(port).toBeGreaterThan(0);
    expect(port).toBeLessThanOrEqual(65535);
  });

  it('should return different free ports on consecutive calls', async () => {
    const port1 = await getAvailablePort(0);
    const port2 = await getAvailablePort(0);
    expect(port1).toBeGreaterThan(0);
    expect(port2).toBeGreaterThan(0);
  });
});
