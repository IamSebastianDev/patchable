import { expect, test } from 'vitest';
import { mountWorkshop } from '../fixtures/mount-workshop.js';

const shiftPress = (element: Element) => {
  const at = { clientX: 100, clientY: 100, bubbles: true, shiftKey: true };
  element.dispatchEvent(new PointerEvent('pointerdown', at));
  window.dispatchEvent(new PointerEvent('pointerup', at));
};

test('colours every part chosen at once, which one undo takes back', async () => {
  const { editor, part, handle, press, find } = mountWorkshop();
  press(handle('tune'));
  shiftPress(handle('out'));
  await expect.poll(() => part('part-type').textContent?.trim()).toBe('2 parts');
  const colors = () => editor.spec().controls.flatMap((c) => ('color' in c && c.color) || []);

  find('[data-colors="light"] [data-swatch="rust"]').click();
  await expect.poll(colors).toEqual(['rust', 'rust']);

  editor.undo();
  await expect.poll(colors).toEqual([]);
});

test('moves all that is chosen together with the arrow keys', async () => {
  const { editor, handle, press, find } = mountWorkshop();
  press(handle('tune'));
  shiftPress(handle('out'));
  const places = () =>
    ['tune', 'out'].map((id) => editor.spec().controls.find((c) => c.id === id)?.x);
  const stage = find('[data-handle="out"]');

  stage.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true }));

  await expect.poll(places).toEqual([46, 46]);
});
