import { afterEach, expect, test, vi } from 'vitest';
import { userEvent } from 'vitest/browser';
import { showLoading } from '../../src/dialog/show-loading.js';

let finish = () => {};
const begin = () => {
  const loading = showLoading({ caption: 'Opening module', message: 'Downloading and preparing.' });
  finish = loading.close;
  return loading;
};

afterEach(() => finish());

test('closes on completion without aborting the work', async () => {
  const loading = begin();
  await vi.waitUntil(() => document.querySelector('dialog[open]'));

  loading.close();
  await Promise.resolve();

  expect(loading.signal.aborted).toBe(false);
  expect(document.querySelector('dialog[open]')).toBeNull();
});

const dismiss = {
  cancel: () => document.querySelector<HTMLButtonElement>('[data-answer="cancel"]')!.click(),
  close: () => document.querySelector<HTMLButtonElement>('[data-part="dialog-close"]')!.click(),
  backdrop: () => document.querySelector('dialog')!.click(),
  escape: () => userEvent.keyboard('{Escape}'),
};

test.each(['cancel', 'close', 'backdrop', 'escape'] as const)(
  'aborts when dismissed through %s',
  async (way) => {
    const loading = begin();
    await vi.waitUntil(() => document.querySelector('dialog[open]'));

    await dismiss[way]();

    await expect.poll(() => loading.signal.aborted).toBe(true);
    expect(document.querySelector('dialog[open]')).toBeNull();
  },
);
