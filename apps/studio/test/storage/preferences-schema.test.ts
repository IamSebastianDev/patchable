import * as v from 'valibot';
import { expect, test } from 'vitest';
import { PreferencesSchema } from '../../src/storage/preferences-schema.js';

test('keeps hints on for preferences saved before the choices existed', () => {
  const kept = v.parse(PreferencesSchema, { id: 'preferences', version: 1, volume: 0.4 });

  expect(kept).toMatchObject({ volume: 0.4, tooltips: true, hoverOverlays: true });
});

test('reads the two hover choices independently', () => {
  const kept = v.parse(PreferencesSchema, {
    id: 'preferences',
    version: 1,
    tooltips: false,
    hoverOverlays: true,
  });

  expect(kept).toMatchObject({ tooltips: false, hoverOverlays: true });
});
