import { expect, test } from 'vitest';
import { mountRack } from '../fixtures/mount-rack.js';

test('shows one section of the sidebar at a time, as the rail says', () => {
  const { find } = mountRack();
  const hidden = () =>
    ['setup', 'modules', 'patch'].map((name) => find(`[data-panel="${name}"]`).hidden);
  expect(hidden()).toEqual([false, true, true]);

  find('[data-section="patch"]').click();

  expect(hidden()).toEqual([true, true, false]);
});

test('folds the sidebar into the rail on the section in sight', () => {
  const { find } = mountRack();

  find('[data-section="setup"]').click();
  expect(find('[data-panel="setup"]').checkVisibility()).toBe(false);

  find('[data-section="setup"]').click();
  expect(find('[data-panel="setup"]').checkVisibility()).toBe(true);
});
