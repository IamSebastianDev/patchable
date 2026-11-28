import { expect, test } from 'vitest';
import { mountRack } from '../fixtures/mount-rack.js';

const pointer = (type: string, clientY: number) =>
  new PointerEvent(type, { clientY, bubbles: true });

const key = (name: string) => new KeyboardEvent('keydown', { key: name, bubbles: true });

test('turns up when dragged up, until the pointer is released', () => {
  const { tune, dial } = mountRack();

  dial().dispatchEvent(pointer('pointerdown', 200));
  window.dispatchEvent(pointer('pointermove', 150));
  const dragged = tune();
  window.dispatchEvent(pointer('pointerup', 150));
  window.dispatchEvent(pointer('pointermove', 0));

  expect(dragged).toBeGreaterThan(440);
  expect(tune()).toBe(dragged);
});

test('takes the focus on a drag, for the arrow keys, without showing a ring', () => {
  const { dial } = mountRack();

  dial().dispatchEvent(pointer('pointerdown', 200));
  window.dispatchEvent(pointer('pointerup', 200));

  expect(document.activeElement).toBe(dial());
  expect(dial().matches(':focus-visible')).toBe(false);
});

test('stops at the ends of its range', () => {
  const { tune, dial } = mountRack();

  dial().dispatchEvent(pointer('pointerdown', 200));
  window.dispatchEvent(pointer('pointermove', -2000));
  window.dispatchEvent(pointer('pointerup', -2000));

  expect(tune()).toBeCloseTo(2000);
});

test('moves with the arrow keys', () => {
  const { tune, dial } = mountRack();

  dial().dispatchEvent(key('ArrowUp'));
  expect(tune()).toBeGreaterThan(440);

  dial().dispatchEvent(key('ArrowDown'));
  expect(tune()).toBeCloseTo(440);
});

test('resets on double click', () => {
  const { tune, dial } = mountRack();
  tune.set(1000);

  dial().dispatchEvent(new MouseEvent('dblclick', { bubbles: true }));

  expect(tune()).toBe(440);
});

test('shows its value, however it was changed', () => {
  const { tune, find } = mountRack();
  tune.set(220.4);

  expect(find('[data-module="vco"] [data-part="knob-value"]')).toHaveProperty('value', '220');
});
