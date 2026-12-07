import { defineConfig } from 'vitest/config';
import react from '@vitejs/plugin-react';

// Configuración de Vitest para pruebas unitarias y de componentes en jsdom
export default defineConfig({
  plugins: [react()],
  test: {
    environment: 'jsdom',
    globals: true,
    setupFiles: './src/setupTests.ts',
    clearMocks: true,
  },
});
