import { expect, test } from 'vitest';
import { mountRack } from '../fixtures/mount-rack.js';

const settle = () => new Promise((resolve) => setTimeout(resolve, 400));

// A hinted layer is stretched when zoomed, and stays blurred until it is let go.
test('lets go of the layer of the rack for a moment after a zoom, not after a pan', async () => {
  const { find } = mountRack();
  await expect.poll(() => find('[data-world]')).toBeTruthy();
  const world = find('[data-world]');
  const hint = () => getComputedStyle(world).willChange;
  const scroll = (also: WheelEventInit) =>
    find('[data-part="stage"]').dispatchEvent(
      new WheelEvent('wheel', { deltaY: -20, bubbles: true, cancelable: true, ...also }),
    );
  /** The hint as it was each time the mark was put on or taken off. */
  const seen: string[] = [];
  const watched = new MutationObserver(() => seen.push(hint()));
  // The rack is fitted to the stage as it comes on, which is a zoom too.
  await settle();
  watched.observe(world, { attributeFilter: ['data-redraw'] });

  scroll({});
  await settle();
  expect(seen).toEqual([]);

  scroll({ ctrlKey: true });
  await expect.poll(() => seen).toEqual(['auto', 'transform']);
  watched.disconnect();
});
