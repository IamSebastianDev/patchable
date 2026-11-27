import { expect, test } from 'vitest';
import { grab } from '../fixtures/drag.js';
import { mountRack } from '../fixtures/mount-rack.js';

/** Clicks the page at a point. */
const clickAt = (target: Element, { x, y }: { x: number; y: number }) => {
  const at = { clientX: x, clientY: y, bubbles: true };
  target.dispatchEvent(new PointerEvent('pointerdown', at));
  window.dispatchEvent(new PointerEvent('pointerup', at));
};

/** Clicks the middle of the patched cable, on whatever is drawn under it. */
const clickCable = (find: (selector: string) => Element) => {
  const path = find('path[data-cable="out.l"]');
  if (!(path instanceof SVGPathElement)) throw new Error('expected a path');

  const middle = path.getPointAtLength(path.getTotalLength() / 2);
  const point = middle.matrixTransform(path.getScreenCTM()!);
  clickAt(find('[data-part="stage"]'), point);
};

/** The cable that is patched, not the one in the hand. */
const mounted = () => {
  const rack = mountRack();
  const stroke = () => getComputedStyle(rack.find('[data-part="cable"]')).stroke;

  return { ...rack, stroke, picked: () => rack.find('[data-part="picked-cable"]') };
};

const swatch = (group: string, color: string) =>
  `[data-part="${group}-cable"] [data-cable-color="${color}"]`;

test('draws cables in the usual colour of the rack, with a plug at each end', () => {
  const { find, all, stroke } = mounted();
  expect(stroke()).toBe('rgb(165, 90, 44)');
  expect(all('.cable')[0]!.querySelectorAll('[data-part="plug"]')).toHaveLength(2);

  find(swatch('usual', 'teal')).click();

  expect(stroke()).toBe('rgb(31, 111, 108)');
});

test('gives a clicked cable a colour of its own, which the usual leaves alone', () => {
  const { find, stroke, picked, cables, cableColor } = mounted();
  expect(picked().hidden).toBe(true);

  clickCable(find);
  expect(picked().hidden).toBe(false);
  find(swatch('picked', 'plum')).click();
  cableColor.set('teal');

  expect([stroke(), cables()[0]!.color]).toEqual(['rgb(95, 53, 102)', 'plum']);
});

test('unplugs the clicked cable, and lets go of it on a click elsewhere', () => {
  const { find, picked, cables } = mounted();
  clickCable(find);

  clickAt(find('[data-part="stage"]'), { x: 5000, y: 5000 });
  expect(picked().hidden).toBe(true);

  clickCable(find);
  find('[data-part="unplug"]').click();
  expect([cables(), picked().hidden]).toEqual([[], true]);
});

test('never keeps the jack under a cable out of reach', () => {
  const { jack } = mounted();
  const target = jack('out', 'l');
  const { left, top, width, height } = target.getBoundingClientRect();

  const hit = document.elementFromPoint(left + width / 2, top + height / 2);

  expect(hit?.closest('[data-jack]')).toBe(target);
});

test('keeps a cable its own colour when it is moved to another jack', () => {
  const { find, jack, cables } = mounted();
  clickCable(find);
  find(swatch('picked', 'plum')).click();

  grab(jack('out', 'l')).dropOn(jack('out', 'r'));

  expect(cables()).toEqual([
    { from: { module: 'vco', jack: 'out' }, to: { module: 'out', jack: 'r' }, color: 'plum' },
  ]);
});
