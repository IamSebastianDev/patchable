import { expect, test } from 'vitest';
import { mountWorkshop } from '../fixtures/mount-workshop.js';

test('shows the part itself on its card, in the colours of the module', async () => {
  const { editor, part, find, all } = mountWorkshop();
  find('[data-section="design"]').click();
  await expect.poll(() => part('add-led')).toBeTruthy();
  const card = find('[data-card="led"]');
  const sample = () => card.querySelector<HTMLElement>('[data-sample="led"]');
  // Nothing is drawn for a card that is not open.
  expect(all('[data-sample]')).toEqual([]);

  editor.model().color.set('chalk');
  part('add-led').parentElement!.dispatchEvent(new PointerEvent('pointerenter'));

  await expect.poll(() => sample()?.dataset['color']).toBe('chalk');
  expect(card.textContent).toContain('Lights with the signal');
  expect(sample()!.querySelector('[data-part="led"]')).toBeTruthy();
});

test('adds the part on a click', async () => {
  const { part, editor } = mountWorkshop();
  await expect.poll(() => part('add-meter')).toBeTruthy();
  const before = editor.spec().controls.length;

  part('add-meter').click();

  expect(editor.spec().controls).toHaveLength(before + 1);
  expect(editor.spec().controls.at(-1)?.kind).toBe('meter');
});
