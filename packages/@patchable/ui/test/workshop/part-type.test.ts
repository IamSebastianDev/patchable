import { expect, test } from 'vitest';
import { mountWorkshop } from '../fixtures/mount-workshop.js';

test('says what kind of part is selected', async () => {
  const { editor, part, handle, press } = mountWorkshop();
  const shown = () => part('part-type').textContent?.trim();
  expect(shown()).toBe('module');

  press(handle('tune'));
  await expect.poll(shown).toBe('knob');
  press(handle('out'));
  await expect.poll(shown).toBe('output jack');

  editor.insert('gain');
  await expect.poll(shown).toBe('gain');
});
