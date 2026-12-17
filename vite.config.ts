import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  // Default keeps the GitHub Pages project URL working. Set ACADEMY_BASE=/ when the
  // academy is served from its own domain (see docs/DOMAIN-AR.md).
  base: process.env.ACADEMY_BASE || '/ADEL-ABBADY-ACADEMY-PLUS/',
  plugins: [react()],
  server: { host: '0.0.0.0', allowedHosts: ['.e2b.app'] },
  preview: { host: '0.0.0.0', allowedHosts: ['.e2b.app'] },
});
