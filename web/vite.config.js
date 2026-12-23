import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  build: {
    // El polyfill usa fetch(), que la CSP del servidor (connect-src 'none') bloquea.
    modulePreload: { polyfill: false },
  },
  test: { environment: 'node' },
});
