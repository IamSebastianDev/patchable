import { manifests } from '@patchable/nodes';
import { createValidator } from '@patchable/spec';
import { expect, test } from 'vitest';
import { addControl } from '../../src/transform/add-control.js';
import { moveControl } from '../../src/transform/move-control.js';
import { removeControl } from '../../src/transform/remove-control.js';
import { renameControl } from '../../src/transform/rename-control.js';
import { spec } from '../fixtures/spec.js';

const validate = createValidator(manifests);
const ids = ({ controls }: typeof spec) => controls.map(({ id }) => id);

test.each(['knob', 'input', 'output'] as const)('adds a valid %s with a free id', (part) => {
  const next = addControl(part)(addControl(part)(spec));

  expect(validate(next).issues).toEqual([]);
  expect(new Set(ids(next)).size).toBe(spec.controls.length + 2);
});

test('removes a control with its wires and the normals that used it', () => {
  const next = removeControl('l')(spec);

  expect(validate(next).issues).toEqual([]);
  expect(next.wires).toHaveLength(2);
  expect(next.controls.find(({ id }) => id === 'r')).not.toHaveProperty('normal');
});

test('renames a control everywhere it is used', () => {
  const next = renameControl({ from: 'l', to: 'left' })(spec);

  expect(validate(next).issues).toEqual([]);
  expect(next.wires[0]).toEqual(['left', 'amp.in']);
  expect(next.controls[2]).toMatchObject({ normal: 'left' });
});

test.each(['r', 'Not valid', ''])('refuses to rename a control to "%s"', (to) => {
  expect(renameControl({ from: 'l', to })(spec)).toBe(spec);
});

test('moves a control to half pixels without touching the others', () => {
  const next = moveControl({ id: 'amount', x: 10.4, y: 20.6 })(spec);

  expect(next.controls[0]).toMatchObject({ x: 10.5, y: 20.5 });
  expect(next.controls.slice(1)).toEqual(spec.controls.slice(1));
});

test('leaves the original spec alone', () => {
  const before = structuredClone(spec);
  removeControl('l')(addControl('knob')(spec));

  expect(spec).toEqual(before);
});
