import { expect, test, vi } from 'vitest';
import { mountRack } from '../fixtures/mount-rack.js';

test('asks for the intro patch', async () => {
  const { find, memory } = mountRack();

  find('[data-part="intro-patch"]').click();

  await expect.poll(() => memory.intros).toHaveLength(1);
});

test('first asks what to do with changes that would be lost', async () => {
  const { find, memory } = mountRack();
  memory.unsaved.set(true);

  find('[data-part="intro-patch"]').click();
  await vi.waitUntil(() => document.querySelector('dialog')?.open);
  document.querySelector<HTMLElement>('[data-answer="cancel"]')!.click();
  await vi.waitUntil(() => !document.querySelector('dialog'));

  expect(memory.intros).toEqual([]);
});
