import { defineConfig } from 'vitest/config';
import { chrome } from '../../vitest.chrome.ts';

export default defineConfig({
  test: {
    projects: [
      { test: { name: 'manifests', include: ['src/**/*.manifest.test.ts'] } },
      { test: { name: 'factories', include: ['src/**/*.factory.test.ts'], browser: chrome } },
    ],
  },
});
