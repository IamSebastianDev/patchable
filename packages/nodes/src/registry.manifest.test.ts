import { createValidator } from '@patchable/spec';
import { expect, test } from 'vitest';
import { manifests } from './registry.manifest.js';
import { voice } from './testing/voice.manifest.test.fixture.js';

test.each(Object.entries(manifests))('files %s under its own type', (key, { type }) => {
  expect(type).toBe(key);
});

test('a voice built from these nodes validates', () => {
  expect(createValidator(manifests)(voice).issues).toEqual([]);
});
