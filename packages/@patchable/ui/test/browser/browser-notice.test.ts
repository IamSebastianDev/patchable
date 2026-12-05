import { expect, test, vi } from 'vitest';
import '../../src/theme/theme.css';
import { announceBrowser } from '../../src/browser/announce-browser.js';

test('recommends Chrome until it is closed', async () => {
  const closed = announceBrowser();
  await vi.waitUntil(() => document.querySelector('[data-answer="confirm"]'));
  expect(document.querySelector('dialog')?.textContent).toContain('Chrome');

  document.querySelector<HTMLElement>('[data-answer="confirm"]')!.click();

  await closed;
  expect(document.querySelector('dialog')).toBeNull();
});
