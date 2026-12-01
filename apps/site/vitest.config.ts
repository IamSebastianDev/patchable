import tailwindcss from '@tailwindcss/vite';
import { defineConfig } from 'vitest/config';
import { chrome } from '../../vitest.chrome.ts';

export default defineConfig({
  plugins: [tailwindcss()],
  test: {
    projects: [
      {
        test: {
          name: 'node',
          include: ['test/**/*.test.ts'],
          exclude: ['test/**/*.browser.test.ts'],
        },
      },
      {
        extends: true,
        test: { name: 'browser', include: ['test/**/*.browser.test.ts'], browser: chrome },
      },
    ],
  },
});
