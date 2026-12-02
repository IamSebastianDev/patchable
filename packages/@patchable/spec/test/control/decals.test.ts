import { expect, test } from 'vitest';
import { createValidator } from '../../src/validation/create-validator.js';
import { manifests } from '../fixtures/manifests.js';

const validate = createValidator(manifests);
const decal = { id: 'dot', kind: 'decal', shape: 'circle', size: 30, turn: 45 };
const module = (extra: object) => ({
  id: 'Test:Printed',
  name: 'Printed',
  creator: 'Test',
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

const image = { id: 'art', kind: 'image', source: 'data:image/png;base64,iVBORw0KGgo=' };

test('takes a colour for a decal', () => {
  expect(validate(module({ controls: [{ ...decal, color: 'signal' }] })).ok).toBe(true);
  expect(validate(module({ controls: [{ ...decal, color: '#ff0000' }] })).ok).toBe(false);
});

test('takes an image only as data it carries itself', () => {
  expect(validate(module({ controls: [image] })).ok).toBe(true);
  [
    'https://example.test/a.png',
    'data:image/svg+xml;base64,PHN2Zz4=',
    'data:image/png;base64,',
  ].forEach((source) =>
    expect(validate(module({ controls: [{ ...image, source }] })).ok).toBe(false),
  );
});

test('takes a way to blend what is printed', () => {
  expect(validate(module({ controls: [{ ...image, blend: 'multiply' }] })).ok).toBe(true);
  expect(validate(module({ controls: [{ ...decal, blend: 'dissolve' }] })).ok).toBe(false);
});

test('takes a label, and no name on a control itself', () => {
  const label = { id: 'name', kind: 'label', text: 'Out', plate: true, color: 'teal', size: 12 };
  const named = { id: 'out', kind: 'jack', dir: 'out', label: 'Out' };

  expect(validate(module({ controls: [label] })).ok).toBe(true);
  expect(validate(module({ controls: [{ ...label, text: undefined }] })).ok).toBe(false);
  expect(validate(module({ controls: [named] })).ok).toBe(false);
  expect(validate(module({ controls: [label], wires: [['name', 'name']] })).ok).toBe(false);
});
