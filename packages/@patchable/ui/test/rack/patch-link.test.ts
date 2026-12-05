import { expect, test, vi } from 'vitest';
import { approveCode } from '../../src/rack/approve-code.js';

const find = (selector: string) => document.querySelector<HTMLElement>(selector);

test('shows code as text, and runs it only on a clear yes', async () => {
  const code = '<img src="x" data-part="smuggled">';
  const asked = approveCode([{ name: 'Stranger', code: [code] }]);
  await vi.waitUntil(() => find('[data-part="brought-code"] pre'));

  expect(find('[data-part="brought-code"] pre')!.textContent).toContain(code);
  expect(find('[data-part="smuggled"]')).toBeNull();
  find('[data-part="dialog-close"]')!.click();

  expect(await asked).toBe(false);
});

test('allows code once confirmed', async () => {
  const asked = approveCode([{ name: 'Stranger', code: ['out[0] = 1;'] }]);
  await vi.waitUntil(() => find('[data-answer="confirm"]'));
  find('[data-answer="confirm"]')!.click();

  expect(await asked).toBe(true);
});
