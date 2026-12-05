import { playwright } from '@vitest/browser-playwright';

/**
 * DOM behavior, layouts and Web Audio integration use the installed Google Chrome,
 * headless. Shared so that every browser test runs the same way.
 */
export const chrome = {
  enabled: true,
  headless: true,
  screenshotFailures: false,
  provider: playwright({ launchOptions: { channel: 'chrome' } }),
  instances: [{ browser: 'chromium' as const }],
};
