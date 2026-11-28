import { grain } from '@grainular/grains';
import { expect, test, vi } from 'vitest';
import { manageSounds } from '../../src/sounds/manage-sounds.js';
import { MANAGE } from '../../src/sounds/manage-event.js';
import '../../src/theme/theme.css';

const find = (selector: string) => document.querySelector<HTMLElement>(selector);

test('opens the library when asked, and deletes after asking once more', async () => {
  document.body.replaceChildren();
  const onDelete = vi.fn<(id: string) => Promise<void>>(async () => undefined);
  const stop = manageSounds({
    sounds: grain([{ id: 'one', name: 'Kick' }]),
    onRename: async () => undefined,
    onDelete,
    usedBy: () => ['“Beat”'],
  });

  window.dispatchEvent(new CustomEvent(MANAGE, { detail: 'sounds' }));
  await expect.poll(() => find('[data-sound="Kick"]')).toBeTruthy();
  find('[data-delete="Kick"]')!.click();

  await expect.poll(() => find('[data-answer="confirm"]')).toBeTruthy();
  expect(document.body.textContent).toContain('“Beat” would play nothing');
  expect(onDelete).not.toHaveBeenCalled();

  find('[data-answer="confirm"]')!.click();
  await expect.poll(() => onDelete.mock.calls).toEqual([['one']]);
  stop();
});
