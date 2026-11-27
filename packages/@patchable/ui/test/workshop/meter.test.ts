import { expect, test } from 'vitest';
import { mountWorkshop } from '../fixtures/mount-workshop.js';

test('draws a meter in the style picked for it', async () => {
  const { editor, part, input, change } = mountWorkshop();
  part('add-meter').click();
  await expect.poll(() => input('style')).toBeTruthy();
  expect(part('meter').dataset['look']).toBe('full');

  change(input('style'), 'circular');

  expect(editor.spec().controls.at(-1)).toMatchObject({ kind: 'meter', style: 'circular' });
  await expect.poll(() => part('meter').dataset['look']).toBe('circular');
});
