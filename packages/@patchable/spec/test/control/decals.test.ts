import { expect, test } from 'vitest';
import { createValidator } from '../../src/validation/create-validator.js';
import { manifests } from '../fixtures/manifests.js';

const validate = createValidator(manifests);
const decal = { id: 'dot', kind: 'decal', shape: 'circle', size: 30, turn: 45 };
const module = (extra: object) => ({
  name: 'Printed',
  controls: [decal],
  nodes: [],
  wires: [],
  ...extra,
});

test('takes a decal of a known shape', () => {
  expect(validate(module({})).ok).toBe(true);
  expect(validate(module({ controls: [{ ...decal, shape: 'blob' }] })).ok).toBe(false);
});

test('has nothing there to wire to', () => {
  const wired = module({ wires: [['dot', 'dot']] });

  expect(validate(wired).ok).toBe(false);
});
