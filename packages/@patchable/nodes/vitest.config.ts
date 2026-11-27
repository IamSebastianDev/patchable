import { defineConfig } from 'vitest/config';
import { chrome } from '../../../vitest.chrome.ts';

export default defineConfig({
  test: {
    projects: [
      { test: { name: 'manifests', include: ['test/**/*.manifest.test.ts'] } },
      { test: { name: 'factories', include: ['test/**/*.factory.test.ts'], browser: chrome } },
    ],
  },
});
