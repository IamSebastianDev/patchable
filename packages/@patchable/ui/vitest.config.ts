import tailwindcss from '@tailwindcss/vite';
import { defineConfig } from 'vitest/config';
import { chrome } from '../../../vitest.chrome.ts';

export default defineConfig({
  // The components are styled with Tailwind, so tests see them as a browser would.
  plugins: [tailwindcss()],
  test: { include: ['test/**/*.test.ts'], browser: chrome },
});
