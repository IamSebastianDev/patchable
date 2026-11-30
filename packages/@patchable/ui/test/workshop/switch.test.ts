import { expect, test } from 'vitest';
import { mountWorkshop } from '../fixtures/mount-workshop.js';

test('configures a rotary switch and keeps its options in the module', async () => {
  const { editor, part, input, change } = mountWorkshop();
  part('add-switch').click();
  await Promise.resolve();

  expect(input('options').value).toBe('off, on');
  change(input('appearance'), 'rotary');
  change(input('options'), 'sine, triangle, sawtooth, square');
  change(input('labels'), 'Sine, Tri, Saw, Square');
  change(input('default'), 'sawtooth');
  change(input('size'), '24');
  await Promise.resolve();

  expect(editor.spec().controls.at(-1)).toMatchObject({
    kind: 'switch',
    appearance: 'rotary',
    options: ['sine', 'triangle', 'sawtooth', 'square'],
    labels: ['Sine', 'Tri', 'Saw', 'Square'],
    default: 'sawtooth',
    size: 24,
  });
  const picker = part('rotary-value');
  await expect
    .poll(() => picker instanceof HTMLSelectElement && picker.selectedOptions[0]?.text)
    .toBe('Saw');
  expect(editor.issues()).toEqual([]);
});
