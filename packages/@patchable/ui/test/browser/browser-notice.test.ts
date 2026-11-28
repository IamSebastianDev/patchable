import { expect, test, vi } from 'vitest';
import '../../src/theme/theme.css';
import { announceBrowser } from '../../src/browser/announce-browser.js';
import { isChrome } from '../../src/browser/is-chrome.js';

const named = (...brands: string[]) => ({
  userAgentData: { brands: brands.map((brand) => ({ brand })) },
});

test('knows Chrome from other browsers', () => {
  expect(isChrome(named('Chromium', 'Google Chrome'))).toBe(true);
  expect(isChrome(named('Chromium', 'Microsoft Edge'))).toBe(false);
  // Safari and Firefox name no brands at all.
  expect(isChrome({})).toBe(false);
});

test('recommends Chrome until it is closed', async () => {
  const closed = announceBrowser();
  await vi.waitUntil(() => document.querySelector('[data-answer="confirm"]'));
  expect(document.querySelector('dialog')?.textContent).toContain('Chrome');

  document.querySelector<HTMLElement>('[data-answer="confirm"]')!.click();

  await closed;
  expect(document.querySelector('dialog')).toBeNull();
});
