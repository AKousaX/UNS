import { defineConfig } from 'vite';

export default defineConfig({
  base: './',
  build: {
    rollupOptions: {
      output: {
        manualChunks(id) {
          const path = id.replaceAll('\\', '/');
          if (path.includes('/node_modules/@firebase/firestore/')) return 'firebase-firestore';
          if (path.includes('/node_modules/@firebase/auth/')) return 'firebase-auth';
        },
      },
    },
  },
});
