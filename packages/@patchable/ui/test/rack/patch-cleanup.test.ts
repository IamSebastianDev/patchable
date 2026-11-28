import { expect, test, vi } from 'vitest';
import { mountRack } from '../fixtures/mount-rack.js';

const found = (selector: string) => document.querySelector<HTMLElement>(selector);

test('renames and deletes a saved patch from the list, but not a fixed one', async () => {
  const { find, memory } = mountRack();
  memory.patches.set([
    { id: 'intro', name: 'INTRO', fixed: true },
    { id: 'one', name: 'Drone' },
  ]);
  find('[data-part="open-patch"]').click();
  await vi.waitUntil(() => found('[data-rename="Drone"]'));
  expect(found('[data-rename="INTRO"]')).toBeNull();

  found('[data-rename="Drone"]')!.click();
  await vi.waitUntil(() => found('[data-part="patch-name"]'));
  const field = document.querySelector<HTMLInputElement>('[data-part="patch-name"]')!;
  field.value = 'Hum';
  field.form!.requestSubmit();
  await vi.waitUntil(() => found('[data-delete="Hum"]'));

  found('[data-delete="Hum"]')!.click();
  await vi.waitUntil(() => found('[data-answer="confirm"]'));
  found('[data-answer="confirm"]')!.click();

  await expect.poll(() => memory.patches().map(({ name }) => name)).toEqual(['INTRO']);
  document.querySelectorAll('dialog').forEach((dialog) => dialog.close());
});
