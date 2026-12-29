/// <reference types="vitest/config" />
import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';

export default defineConfig({
  plugins: [react(), tailwindcss()],
  test: {
    environment: 'jsdom',
    setupFiles: ['./src/test/setup.ts'],
    css: false,
    restoreMocks: true,
    // O padrão é 5 s. Com a suíte inteira nos 8 núcleos, os testes que digitam e tocam em muitos campos passam disso.
    testTimeout: 15_000,
  },
});
