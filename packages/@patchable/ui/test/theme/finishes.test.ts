import { expect, test } from 'vitest';
import { mountRack } from '../fixtures/mount-rack.js';

test('draws a module without a finish as machined', () => {
  const { find } = mountRack();
  const panel = find('[data-module="vco"]');

  expect(panel.dataset['finish']).toBe('machined');
  expect(getComputedStyle(panel).backgroundImage).toContain('data:image/svg+xml');
});

test('leaves a panel plain without that finish', () => {
  const { find } = mountRack();
  const panel = find('[data-module="vco"]');

  panel.dataset['finish'] = 'print';

  expect(getComputedStyle(panel).backgroundImage).toBe('none');
});
