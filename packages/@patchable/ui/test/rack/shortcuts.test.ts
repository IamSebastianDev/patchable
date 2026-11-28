import { expect, test } from 'vitest';
import { mountRack } from '../fixtures/mount-rack.js';

const press = (key: string, with_: KeyboardEventInit = {}) =>
  document.body.dispatchEvent(new KeyboardEvent('keydown', { key, bubbles: true, ...with_ }));

test('undoes and redoes by key, and offers the same from the list', () => {
  const { find, asked } = mountRack();

  press('z', { metaKey: true });
  press('z', { metaKey: true, shiftKey: true });
  find('[data-duplicate="vco"]').click();
  find('[data-reset="vco"]').click();
  find('[data-part="reset-all"]').click();
  find('[data-part="unpatch"]').click();

  expect(asked).toEqual(['undo', 'redo', 'duplicate vco', 'reset vco', 'reset all', 'unpatch']);
});

test('takes out the module picked in the list on Delete', () => {
  const { find, modules } = mountRack();
  find('[data-module-row="out"]').click();

  press('Delete');

  expect(modules().map(({ id }) => id)).toEqual(['vco', 'psu']);
});
