import { expect, test } from 'vitest';
import { mountRack } from '../fixtures/mount-rack.js';

test('shows one section of the sidebar at a time, as the rail says', () => {
  const { find } = mountRack();
  const hidden = () =>
    ['modules', 'setup', 'patch'].map((name) => find(`[data-panel="${name}"]`).hidden);
  expect(hidden()).toEqual([false, true, true]);

  find('[data-section="patch"]').click();

  expect(hidden()).toEqual([true, true, false]);
});
