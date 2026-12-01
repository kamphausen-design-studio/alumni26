/// <reference types="vitest/config" />
import react from '@vitejs/plugin-react';
import { defineConfig, type Plugin } from 'vite';
import { viteSingleFile } from 'vite-plugin-singlefile';

// Nur beim Entwickeln: Vite braucht eine Verbindung zum eigenen Server für das automatische Neuladen.
// Der Build und index.html behalten connect-src 'none'.
const devConnect: Plugin = {
  name: 'a26-dev-connect',
  apply: 'serve',
  transformIndexHtml: (html) => html.replace("connect-src 'none'", "connect-src 'self'"),
};

// SINGLE_FILE=1 baut eine einzige HTML-Datei, die sich ohne Server öffnen und weitergeben lässt.
export default defineConfig({
  base: './',
  plugins: [react(), devConnect, ...(process.env.SINGLE_FILE ? [viteSingleFile()] : [])],
  test: {
    environment: 'jsdom',
    globals: true,
    setupFiles: ['tests/setup.ts'],
    include: ['tests/**/*.test.{ts,tsx}'],
  },
});
