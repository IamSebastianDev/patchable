import { expect, test } from 'vitest';
import { applyPreferences } from '../../src/state/apply-preferences.js';
import { preferences } from '../../src/state/preferences.js';
import { rack } from '../../src/state/rack.js';

test('keeps the rack as loud as is liked', () => {
  applyPreferences();

  preferences.volume.set(0.25);

  expect(rack.volume()).toBe(0.25);
});
import { hoverHints } from '@patchable/ui';

test('applies saved hover choices and follows changes to them', () => {
  preferences.tooltips.set(false);
  preferences.hoverOverlays.set(false);
  applyPreferences();

  expect([hoverHints.tooltips(), hoverHints.overlays()]).toEqual([false, false]);
  preferences.tooltips.set(true);
  expect([hoverHints.tooltips(), hoverHints.overlays()]).toEqual([true, false]);
  preferences.hoverOverlays.set(true);
  expect([hoverHints.tooltips(), hoverHints.overlays()]).toEqual([true, true]);
});
