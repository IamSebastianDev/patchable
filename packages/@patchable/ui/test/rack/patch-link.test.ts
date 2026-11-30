import { grain } from '@grainular/grains';
import { expect, test, vi } from 'vitest';
import { approveCode } from '../../src/rack/approve-code.js';
import { linkNotice } from '../../src/rack/link-notice.js';
import { mountRack } from '../fixtures/mount-rack.js';

const find = (selector: string) => document.querySelector<HTMLElement>(selector);

test('says when a copied link is long, or leaves sounds behind', () => {
  expect(linkNotice({ url: 'x'.repeat(900), left: 0 })).toBe('Link copied, 900 characters.');
  expect(linkNotice({ url: 'x'.repeat(2500), left: 1 })).toContain('chat apps');
  expect(linkNotice({ url: 'x', left: 1 })).toContain('Sounds of your own');
});

test('offers no link where none can be made', async () => {
  const rack = mountRack();

  await expect.poll(() => rack.find('[data-part="copy-link"]').hidden).toBe(true);
});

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

test('takes a patch that has arrived, and says why not where it is refused', async () => {
  const incoming = grain<string | undefined>('nonsense');
  const { memory } = mountRack({ incoming });

  await expect.poll(() => memory.imported).toEqual(['nonsense']);
  await vi.waitUntil(() => find('[data-part="notice"]'));
  expect(find('[data-part="notice"]')!.textContent).toContain('not a patch');
  expect(incoming()).toBeUndefined();
  find('[data-answer="ok"]')!.click();
});
