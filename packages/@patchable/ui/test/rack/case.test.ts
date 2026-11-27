import { expect, test } from 'vitest';
import { mountRack } from '../fixtures/mount-rack.js';

const at = (x: number, y: number) => ({ clientX: x, clientY: y, bubbles: true });

/** Drags something by this far. */
const dragBy = (target: Element, x: number, y: number) => {
  target.dispatchEvent(new PointerEvent('pointerdown', at(100, 100)));
  window.dispatchEvent(new PointerEvent('pointerup', at(100 + x, 100 + y)));
};

test('draws a case of so many HP and rows, with two strips to a row', () => {
  const { find, all, size } = mountRack();
  expect([find('[data-rail]').style.width, all('[data-part="strip"]').length]).toEqual([
    '450px',
    4,
  ]);

  size.set({ hp: 40, rows: 3 });

  expect([find('[data-rail]').style.width, all('[data-part="strip"]').length]).toEqual([
    '600px',
    6,
  ]);
});

test('carries a module by its panel to another place, cables following', () => {
  const { find, all } = mountRack();
  const cable = () => all('[data-part="cable"]')[0]!.getAttribute('d');
  const before = cable();

  dragBy(find('[data-slot="vco"] [data-part="panel-title"]'), 150, 414);

  const slot = find('[data-slot="vco"]');
  expect([slot.style.left, slot.style.top]).toEqual(['150px', '426px']);
  expect(cable()).not.toBe(before);
});

test('does not carry a module by one of its controls', () => {
  const { find, dial } = mountRack();

  dragBy(dial(), 150, 0);

  expect(find('[data-slot="vco"]').style.left).toBe('0px');
});

test('asks for a size from its fields', () => {
  const { find, size } = mountRack();
  const hp = find('[data-field="hp"]');
  if (!(hp instanceof HTMLInputElement)) throw new Error('expected an input');

  hp.value = '60';
  hp.dispatchEvent(new Event('change', { bubbles: true }));

  expect(size()).toEqual({ hp: 60, rows: 2 });
});
