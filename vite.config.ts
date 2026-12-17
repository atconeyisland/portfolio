import { defineConfig } from 'vitest/config';

import react from '@vitejs/plugin-react';
export default defineConfig({
  base: '/portfolio/',
  plugins: [react()],
  test: { environment: 'node' },
  build: {
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (id.includes('/node_modules/three/')) return 'three-vendor';
        },
      },
    },
  },
});
