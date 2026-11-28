import { expect, test } from 'vitest';
import { legendOpen } from '../../src/shared/shortcut-legend.component.js';
import { mountRack } from '../fixtures/mount-rack.js';

test('opens and closes the legend by its button and by ?, and says how it was left', async () => {
  legendOpen.set(true);
  const { find } = mountRack();
  const details = () => find('details.legend');
  await expect.poll(() => details()?.hasAttribute('open')).toBe(true);

  find('[data-part="legend-toggle"]').click();
  await expect.poll(() => legendOpen()).toBe(false);
  window.dispatchEvent(new KeyboardEvent('keydown', { key: '?' }));

  await expect.poll(() => details().hasAttribute('open')).toBe(true);
  expect(legendOpen()).toBe(true);
});
