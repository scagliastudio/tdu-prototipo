import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { resolve } from 'node:path';

export default defineConfig({
  base: './',
  plugins: [react()],
  build: {
    minify: false,
    rollupOptions: { input: { index: resolve(__dirname, 'index.html'), sitio: resolve(__dirname, 'sitio.html') } }
  }
});
