import { expect, test } from 'vitest';
import { mountWorkshop } from '../fixtures/mount-workshop.js';

test('gives a meter the colour picked for it', async () => {
  const { editor, part, all } = mountWorkshop();
  part('add-meter').click();
  await expect.poll(() => all('[data-part="meter"] .led-lamp')).toHaveLength(1);
  const lamp = () => all('[data-part="meter"] .led-lamp')[0]!;
  expect(lamp().getAttribute('data-color')).toBe('theme');
  const meter = editor.model().controls().at(-1)!;

  if (meter.kind === 'meter') meter.color.set('teal');

  expect(editor.spec().controls.at(-1)).toMatchObject({ kind: 'meter', color: 'teal' });
  await expect.poll(() => lamp().getAttribute('data-color')).toBe('teal');
});

test('draws a meter in the style picked for it', async () => {
  const { editor, part, input, change } = mountWorkshop();
  part('add-meter').click();
  await expect.poll(() => input('style')).toBeTruthy();
  expect(part('meter').dataset['look']).toBe('full');

  change(input('style'), 'circular');

  expect(editor.spec().controls.at(-1)).toMatchObject({ kind: 'meter', style: 'circular' });
  await expect.poll(() => part('meter').dataset['look']).toBe('circular');
});
