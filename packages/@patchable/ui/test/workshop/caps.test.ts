import { expect, test } from 'vitest';
import { mountWorkshop } from '../fixtures/mount-workshop.js';

const dial = () => document.querySelector<HTMLElement>('.knob-dial')!;
const cap = () => getComputedStyle(dial()).getPropertyValue('--color-knob').trim();

test('moulds a knob in the cap colour picked for it, and back again', () => {
  const { editor, find } = mountWorkshop();
  const knob = editor.model().controls()[0]!;
  const before = cap();
  editor.select(knob);

  find('[data-colors="cap"] [data-swatch="signal"]').click();

  expect(cap()).toBe('#b93a2f');
  expect(editor.spec().controls[0]).toMatchObject({ cap: 'signal' });
  find('[data-colors="cap"] [data-swatch="unset"]').click();
  expect(cap()).toBe(before);
  expect(editor.spec().controls[0]).not.toHaveProperty('cap');
});
