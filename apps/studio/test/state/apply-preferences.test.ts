import { expect, test } from 'vitest';
import { applyPreferences } from '../../src/state/apply-preferences.js';
import { preferences } from '../../src/state/preferences.js';
import { rack } from '../../src/state/rack.js';

test('keeps the rack as loud as is liked', () => {
  applyPreferences();

  preferences.volume.set(0.25);

  expect(rack.volume()).toBe(0.25);
});
