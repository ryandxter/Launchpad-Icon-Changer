import { createServer } from 'node:net';

/**
 * Discovers an available ephemeral port allocated by the OS kernel.
 */
export async function getAvailablePort(preferredPort = 0): Promise<number> {
  return new Promise((resolve, reject) => {
    const server = createServer();
    
    server.unref();
    
    server.on('error', (err) => {
      server.close();
      reject(err);
    });

    server.listen({ port: preferredPort, host: '127.0.0.1' }, () => {
      const address = server.address();
      if (!address || typeof address === 'string') {
        server.close();
        reject(new Error('Failed to obtain server address'));
        return;
      }

      const port = address.port;
      server.close(() => {
        resolve(port);
      });
    });
  });
}
