import { expect, test } from 'vitest';
import { mountRack } from '../fixtures/mount-rack.js';

test('draws a module without a finish as machined, screws and all', () => {
  const { find } = mountRack();
  const panel = find('[data-module="vco"]');

  expect(panel.dataset['finish']).toBe('machined');
  expect(getComputedStyle(panel).backgroundImage).toContain('data:image/svg+xml');
  expect(getComputedStyle(find('[data-part="screw"]')).display).toBe('block');
});

test('leaves a panel plain without that finish', () => {
  const { find } = mountRack();
  const panel = find('[data-module="vco"]');

  panel.dataset['finish'] = 'print';

  expect(getComputedStyle(panel).backgroundImage).toBe('none');
  expect(getComputedStyle(find('[data-module="vco"] [data-part="screw"]')).display).toBe('none');
});
