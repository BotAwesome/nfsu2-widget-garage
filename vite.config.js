import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { viteSingleFile } from 'vite-plugin-singlefile';

// One HTML file (dist/index.html) plus the background pictures from public/.
// `--mode release` builds release 1: only the NFSU 2 and anime tachos, simple editor only.
export default defineConfig(({ mode }) => ({
  base: './',
  plugins: [react(), viteSingleFile()],
  resolve: {
    alias: mode === 'release' ? [
      { find: /^\.\/boot-sets\.js$/, replacement: './boot-sets.release.js' },
      { find: /^\.\.\/lib\/sources\.js$/, replacement: '../lib/sources.release.js' },
    ] : [],
  },
  build: { chunkSizeWarningLimit: 2000 },
}));
