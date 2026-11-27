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
  const cable = () => rack.find('.cable');
  const stroke = () => getComputedStyle(rack.find('[data-part="cable"]')).stroke;

  return { ...rack, cable, stroke, picked: () => rack.find('[data-part="picked-cable"]') };
};

test('draws cables as the rack usually has them', () => {
  const { find, cable, stroke } = mounted();
  expect([cable().dataset['material'], stroke()]).toEqual(['plastic', 'rgb(165, 90, 44)']);

  find('[data-part="usual-cable"] [data-material-pick="braided"]').click();
  find('[data-part="usual-cable"] [data-cable-color="teal"]').click();

  expect([cable().dataset['material'], stroke()]).toEqual(['braided', 'rgb(31, 111, 108)']);
});

test('gives a clicked cable a look of its own, which the usual leaves alone', () => {
  const { find, cable, picked, cables, look } = mounted();
  expect(picked().hidden).toBe(true);

  clickCable(find);
  expect(picked().hidden).toBe(false);
  find('[data-part="picked-cable"] [data-material-pick="abstract"]').click();
  look.set({ material: 'rubber', color: 'plum' });

  expect([cable().dataset['material'], cable().dataset['color']]).toEqual(['abstract', 'plum']);
  expect(cables()[0]!.look).toEqual({ material: 'abstract' });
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

test('keeps a cable its own look when it is moved to another jack', () => {
  const { find, jack, cables } = mounted();
  clickCable(find);
  find('[data-part="picked-cable"] [data-material-pick="abstract"]').click();

  grab(jack('out', 'l')).dropOn(jack('out', 'r'));

  expect(cables()).toEqual([
    {
      from: { module: 'vco', jack: 'out' },
      to: { module: 'out', jack: 'r' },
      look: { material: 'abstract' },
    },
  ]);
});

test('ends in a plug at each jack, and a plain dot when abstract', () => {
  const { find, all } = mounted();
  const plugs = () => all('.cable')[0]!.querySelectorAll('[data-part="plug"]');
  const collar = () => getComputedStyle(plugs()[0]!.querySelector('.plug-collar')!).display;
  expect(plugs()).toHaveLength(2);
  expect(collar()).not.toBe('none');

  find('[data-part="usual-cable"] [data-material-pick="abstract"]').click();

  expect(collar()).toBe('none');
});
