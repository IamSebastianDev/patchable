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

/** Presses Space on an element, and says whether the page was kept from it. */
const space = (target: Element, init: KeyboardEventInit = {}) => {
  const event = new KeyboardEvent('keydown', {
    key: ' ',
    bubbles: true,
    cancelable: true,
    ...init,
  });
  target.dispatchEvent(event);

  return event.defaultPrevented;
};

test('switches the rack with Space, a focused button notwithstanding, but not in a field', () => {
  const { find, asked } = mountRack();
  expect(space(find('[data-part="unpatch"]'))).toBe(true);
  space(document.body, { repeat: true });
  const field = document.body.appendChild(document.createElement('input'));
  expect(space(field)).toBe(false);
  field.remove();

  expect(asked).toEqual(['power all']);
});

test('switches the rack with Space after an import, rather than asking for a file', () => {
  const { find, asked } = mountRack();

  expect(space(find('[data-part="import-patch"]'))).toBe(true);
  expect(asked).toEqual(['power all']);
});
