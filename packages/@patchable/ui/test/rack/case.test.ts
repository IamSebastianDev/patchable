import { expect, test } from 'vitest';
import { mountRack } from '../fixtures/mount-rack.js';

const at = (x: number, y: number) => ({ clientX: x, clientY: y, bubbles: true });

/** How far down the page the middle of something is. */
const middle = (element: Element) => {
  const { top, height } = element.getBoundingClientRect();

  return top + height / 2;
};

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

  dragBy(find('[data-slot="vco"] [data-part="panel-title"]'), 150, 384);

  const slot = find('[data-slot="vco"]');
  expect([slot.style.left, slot.style.top]).toEqual(['150px', '384px']);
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

test('lays the rails behind the screw holes of the panels', () => {
  const { find, all } = mountRack();
  const [upper, lower] = all('[data-part="strip"]');
  const holes = [...find('[data-slot="vco"]').querySelectorAll('[data-part="hole"]')];

  expect(Math.abs(middle(upper!) - middle(holes[0]!))).toBeLessThanOrEqual(1);
  expect(Math.abs(middle(lower!) - middle(holes[2]!))).toBeLessThanOrEqual(1);
});

test('makes the case of what is picked', async () => {
  const { find } = mountRack();
  await expect.poll(() => find('[data-case-pick="metallic"]')).toBeTruthy();
  expect(find('[data-rail]').dataset['case']).toBe('wood');

  find('[data-case-pick="minimal"]').click();

  expect(find('[data-rail]').dataset['case']).toBe('minimal');
  expect(getComputedStyle(find('[data-rail]')).borderTopWidth).toBe('1px');
});

const dialog = () => document.querySelector('dialog[open]');

test('turns an empty row into a 1U row at once, by the button beside it', async () => {
  const { find, size } = mountRack();
  await expect.poll(() => find('[data-row-button="1"]')).toBeTruthy();
  size.set({ hp: 30, rows: 3 });
  await expect.poll(() => find('[data-row-button="2"]')).toBeTruthy();
  const tall = find('[data-rail]').offsetHeight;

  find('[data-row-button="2"]').click();

  await expect.poll(() => size().utility).toEqual([2]);
  expect(dialog()).toBeNull();
  await expect.poll(() => tall - find('[data-rail]').offsetHeight).toBe(380 - 117);
});

test('asks before converting a row with modules in it', async () => {
  const { find, size } = mountRack();
  await expect.poll(() => find('[data-row-button="0"]')).toBeTruthy();

  find('[data-row-button="0"]').click();
  await expect.poll(dialog).toBeTruthy();
  expect(dialog()!.textContent).toContain('will be removed');
  document.querySelector<HTMLElement>('[data-answer="cancel"]')!.click();

  await expect.poll(dialog).toBeNull();
  expect(size().utility).toBeUndefined();
});
