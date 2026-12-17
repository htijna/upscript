import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

const rootDir = fileURLToPath(new URL('.', import.meta.url));

export default defineConfig({
  plugins: [react(), tailwindcss()],
  build: {
    target: 'es2020',
    cssMinify: true,
    chunkSizeWarningLimit: 600,
    rollupOptions: {
      input: {
        main: resolve(rootDir, 'index.html'),
        services: resolve(rootDir, 'services/index.html'),
        internships: resolve(rootDir, 'internships/index.html'),
        portfolio: resolve(rootDir, 'portfolio/index.html'),
        about: resolve(rootDir, 'about/index.html'),
        contact: resolve(rootDir, 'contact/index.html'),
      },
      output: {
        manualChunks: {
          three: ['three'],
          react: ['react', 'react-dom'],
        },
      },
    },
  },
});
