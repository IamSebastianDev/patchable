import { playwright } from '@vitest/browser-playwright';
import { defineConfig } from 'vitest/config';

// The runtime needs real Web Audio. Uses the installed Google Chrome.
export default defineConfig({
  test: {
    include: ['src/**/*.test.ts'],
    browser: {
      enabled: true,
      headless: true,
      screenshotFailures: false,
      provider: playwright({ launchOptions: { channel: 'chrome' } }),
      instances: [{ browser: 'chromium' }],
    },
  },
});
