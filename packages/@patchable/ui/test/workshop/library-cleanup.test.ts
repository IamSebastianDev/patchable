import { expect, test, vi } from 'vitest';
import { mountWorkshop } from '../fixtures/mount-workshop.js';

const SLOW = { timeout: 5000 };
const answer = () => document.querySelector<HTMLElement>('[data-answer="confirm"]');

test('deletes a saved module after saying what uses it', async () => {
  const { editor, part, library, deleted } = mountWorkshop();
  library.set([{ id: 'one', spec: { ...editor.spec(), name: 'Mine' } }]);
  part('open').click();
  await vi.waitUntil(() => document.querySelector('[data-delete="Mine"]'), SLOW);

  document.querySelector<HTMLElement>('[data-delete="Mine"]')!.click();
  await vi.waitUntil(answer, SLOW);
  expect(document.body.textContent).toContain('It is used by “Drone”.');
  answer()!.click();

  await expect.poll(() => deleted).toEqual(['one']);
  document.querySelectorAll('dialog').forEach((dialog) => dialog.close());
});

test('saves what is open as a copy of its own', async () => {
  const { editor, part, library } = mountWorkshop();
  const { name } = editor.spec();

  part('save-copy').click();
  await expect.poll(() => library().map(({ spec }) => spec.name)).toEqual([`${name} copy`]);
  part('save-copy').click();

  await expect.poll(() => library()).toHaveLength(2);
});
