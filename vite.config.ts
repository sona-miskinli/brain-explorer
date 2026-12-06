import react from '@vitejs/plugin-react';
import { defineConfig } from 'vitest/config';

// https://vite.dev/config/ and https://vitest.dev/config/
export default defineConfig(({ command }) => ({
  plugins: [react()],
  // GitHub Pages serves the site from https://sona-miskinli.github.io/brain-explorer/,
  // so the production build needs that sub-path. The dev server stays at the root.
  base: command === 'build' ? '/brain-explorer/' : '/',
  test: {
    include: ['tests/**/*.test.{ts,tsx}'],
  },
}));
