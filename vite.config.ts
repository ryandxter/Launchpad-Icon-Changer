import { defineConfig } from 'vite';
import tailwindcss from '@tailwindcss/vite';
import { resolve } from 'path';

export default defineConfig({
  root: resolve(__dirname, 'web'),
  base: './',
  publicDir: resolve(__dirname, 'web/public'),
  plugins: [
    tailwindcss(),
  ],
  resolve: {
    alias: {
      '@': resolve(__dirname, 'web/src'),
    },
  },
  build: {
    outDir: resolve(__dirname, 'web/dist'),
    emptyOutDir: true,
    target: 'es2022',
    minify: 'esbuild',
    sourcemap: false,
    rollupOptions: {
      input: {
        main: resolve(__dirname, 'web/index.html'),
      },
      output: {
        manualChunks: (id) => {
          if (id.includes('node_modules')) {
            if (id.includes('lucide') || id.includes('@phosphor-icons')) {
              return 'vendor-icons';
            }
            if (id.includes('lenis') || id.includes('fuse.js') || id.includes('canvas-confetti')) {
              return 'vendor-utils';
            }
            if (id.includes('nanostores')) {
              return 'vendor-state';
            }
            return 'vendor-core';
          }
        },
      },
    },
  },
  server: {
    port: 5173,
    strictPort: false,
    proxy: {
      '/api': {
        target: 'http://127.0.0.1:8999',
        changeOrigin: true,
        secure: false,
      },
      '/lucide-icons.json': {
        target: 'http://127.0.0.1:8999',
        changeOrigin: true,
        secure: false,
      },
      '/favicon.png': {
        target: 'http://127.0.0.1:8999',
        changeOrigin: true,
      },
      '/favicon.ico': {
        target: 'http://127.0.0.1:8999',
        changeOrigin: true,
      },
    },
  },
  test: {
    root: resolve(__dirname),
    include: ['tests/unit/**/*.{test,spec}.ts'],
    environment: 'happy-dom',
    globals: true,
  },
});
