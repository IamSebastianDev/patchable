import { expect, test } from 'vitest';
import { mountWorkshop } from '../fixtures/mount-workshop.js';

const knob = () => document.querySelector<HTMLElement>('.knob')!;
const body = () => getComputedStyle(knob().querySelector('.knob-body')!);

test('cuts a knob in the shape picked for it', () => {
  const { editor, find, change } = mountWorkshop();
  editor.select(editor.model().controls()[0]);
  expect(body().display).toBe('none');
  const style = find('[data-field="style"]');

  if (style instanceof HTMLSelectElement) change(style, 'pointer');

  expect(knob().dataset['style']).toBe('pointer');
  expect(body().clipPath).toContain('polygon');
  expect(editor.spec().controls[0]).toMatchObject({ style: 'pointer' });
});
