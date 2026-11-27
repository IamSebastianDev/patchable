import { defineConfig } from 'vitest/config';
import { chrome } from '../../vitest.chrome.ts';

export default defineConfig({
  test: { include: ['src/**/*.test.ts'], browser: chrome },
});
