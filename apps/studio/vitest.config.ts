import tailwindcss from '@tailwindcss/vite';
import { defineConfig } from 'vitest/config';
import { chrome } from '../../vitest.chrome.ts';

export default defineConfig({
  // As the app is built: styled with Tailwind, and told which commit it is.
  plugins: [tailwindcss()],
  optimizeDeps: { include: ['@grainular/router'] },
  define: { BUILD_COMMIT: JSON.stringify('abc123') },
  test: { include: ['test/**/*.test.ts'], browser: chrome },
});
