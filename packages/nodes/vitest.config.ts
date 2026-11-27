import { playwright } from '@vitest/browser-playwright';
import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    projects: [
      {
        test: {
          name: 'manifests',
          include: ['src/manifests/**/*.test.ts'],
        },
      },
      {
        // Factories need real Web Audio. Uses the installed Google Chrome.
        test: {
          name: 'factories',
          include: ['src/factories/**/*.test.ts'],
          browser: {
            enabled: true,
            headless: true,
            screenshotFailures: false,
            provider: playwright({ launchOptions: { channel: 'chrome' } }),
            instances: [{ browser: 'chromium' }],
          },
        },
      },
    ],
  },
});
