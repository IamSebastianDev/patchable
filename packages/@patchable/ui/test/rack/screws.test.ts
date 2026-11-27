import { expect, test } from 'vitest';
import { mountRack } from '../fixtures/mount-rack.js';
import { mountWorkshop } from '../fixtures/mount-workshop.js';

/** What is cut into, or onto, the head in the first hole of a panel. */
const head = (hole: HTMLElement) =>
  [getComputedStyle(hole, '::before').content, getComputedStyle(hole, '::after').inset].join(' ');

test('fills the holes of every panel with the screws of the rack', () => {
  const { all, find, screws } = mountRack();
  const hole = find('[data-module="vco"] [data-part="hole"]');
  expect(all('[data-module="vco"] [data-part="hole"]')).toHaveLength(4);
  const slit = head(hole);

  find('button[data-screws="phillips"]').click();

  expect(screws()).toBe('phillips');
  expect(find('[data-rail]').dataset['screws']).toBe('phillips');
  expect(head(hole)).not.toBe(slit);
});

test('leaves the holes empty on a module that is in no rack', async () => {
  const { find } = mountWorkshop();
  await expect.poll(() => find('[data-module="draft"] [data-part="hole"]')).toBeTruthy();
  const hole = find('[data-module="draft"] [data-part="hole"]');

  expect(getComputedStyle(hole, '::after').content).toBe('none');
  expect(getComputedStyle(hole).width).toBe('12px');
});
