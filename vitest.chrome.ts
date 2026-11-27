import { playwright } from '@vitest/browser-playwright';

/**
 * Anything touching Web Audio is tested in a real browser: the installed Google
 * Chrome, headless. Shared so that every such package runs the same way.
 */
export const chrome = {
  enabled: true,
  headless: true,
  screenshotFailures: false,
  provider: playwright({ launchOptions: { channel: 'chrome' } }),
  instances: [{ browser: 'chromium' as const }],
};
