import { expect, test } from 'vitest';
import { mountRack } from '../fixtures/mount-rack.js';

const over = (element: Element, type: string) =>
  element.dispatchEvent(new PointerEvent(type, { bubbles: type === 'pointermove' }));

/** Whether each cable that is in the case steps back. */
const faded = () =>
  [...document.querySelectorAll<SVGElement>('svg.cable')]
    .filter((cable) => cable.querySelector('[data-cable]:not([data-cable=""])'))
    .map((cable) => cable.dataset['faded']);

test('dims the other modules while one is pointed at in the list', async () => {
  const { find } = mountRack();
  const dimmed = () => ['vco', 'out'].map((id) => find(`[data-slot="${id}"]`).dataset['dimmed']);

  over(find('[data-entry="out"]'), 'pointerenter');
  await expect.poll(dimmed).toEqual(['true', 'false']);
  over(find('[data-entry="out"]'), 'pointerleave');

  await expect.poll(dimmed).toEqual(['false', 'false']);
});

test('fades the cables that have nothing to do with the jack pointed at', async () => {
  const { jack, find, cables } = mountRack();
  cables.set([
    { from: { module: 'vco', jack: 'out' }, to: { module: 'out', jack: 'l' } },
    { from: { module: 'vco', jack: 'out' }, to: { module: 'out', jack: 'r' } },
  ]);
  await expect.poll(() => jack('out', 'l')).toBeTruthy();

  over(jack('out', 'r'), 'pointermove');

  await expect.poll(faded).toEqual(['true', 'false']);
  expect(find('[data-part="stage"]')).toBeTruthy();
});

test('says what a jack takes or gives', async () => {
  const { jack } = mountRack();
  await expect.poll(() => jack('out', 'l')).toBeTruthy();

  expect([jack('out', 'l').title, jack('vco', 'out').title]).toEqual(['Signal in', 'Signal out']);
});
