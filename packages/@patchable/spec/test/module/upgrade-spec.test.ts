import { expect, test } from 'vitest';
import { upgradeSpec } from '../../src/module/upgrade-spec.js';

test('reads an old title as the label, and leaves the rest', () => {
  expect(upgradeSpec({ name: 'Old', title: 'OLD' })).toEqual({ name: 'Old', label: 'OLD' });
  expect(upgradeSpec({ name: 'New' })).toEqual({ name: 'New' });
});
