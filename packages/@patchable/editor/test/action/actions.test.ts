import { manifests } from '@patchable/nodes';
import { expect, test } from 'vitest';
import { addControl } from '../../src/action/add-control.js';
import { addNode } from '../../src/action/add-node.js';
import { endRole } from '../../src/action/end-role.js';
import { removeControl } from '../../src/action/remove-control.js';
import { removeNode } from '../../src/action/remove-node.js';
import { rewire } from '../../src/action/rewire.js';
import { toSpec } from '../../src/model/to-spec.js';
import { everything } from '../fixtures/everything.js';
import { modelOf, validate } from '../fixtures/model-of.js';

const issues = (model: Parameters<typeof toSpec>[0]) => validate(toSpec(model)).issues;

test.each([
  'knob',
  'slider',
  'switch',
  'button',
  'display',
  'meter',
  'led',
  'label',
  'input',
  'output',
] as const)('adds a valid %s with a free id', (part) => {
  const { model } = modelOf(everything);

  const first = addControl({ model, part });
  const second = addControl({ model, part });

  expect(first.id()).not.toBe(second.id());
  expect(issues(model)).toEqual([]);
});

test.each(Object.values(manifests))('adds a valid $type node', (manifest) => {
  const { model } = modelOf(everything);

  addNode({ model, manifest });

  expect(issues(model)).toEqual([]);
});

test('removes a control with its wires and the normals that used it', () => {
  const { model, control } = modelOf(everything);

  removeControl(model, control('l'));
  removeControl(model, control('tune'));

  expect(issues(model)).toEqual([]);
  expect(model.wires()).toHaveLength(everything.wires.length - 1);
  expect(toSpec(model).controls.find(({ id }) => id === 'r')).not.toHaveProperty('normal');
});

test('removes a node with its wires', () => {
  const { model, node } = modelOf(everything);

  removeNode(model, node('amp'));

  expect(issues(model)).toEqual([]);
  expect(toSpec(model).wires).toEqual([
    ['tune', 'osc.frequency'],
    ['wave', 'osc.type'],
  ]);
});

test('moves a wire in one step, and never doubles one', () => {
  const { model, control, node } = modelOf(everything);
  const [first] = model.wires();
  const moved = { from: control('tune'), to: node('osc').ports['detune']! };

  rewire(model, { remove: first, add: moved });
  rewire(model, { add: { ...moved } });

  expect(model.wires()).toHaveLength(everything.wires.length);
  expect(toSpec(model).wires.at(-1)).toEqual(['tune', 'osc.detune']);
});

test('says which way wires go at an end', () => {
  const { control, node } = modelOf(everything);

  expect(endRole(control('l'))).toEqual({ role: 'source', type: 'sig' });
  expect(endRole(control('out'))).toEqual({ role: 'target', type: 'sig' });
  expect(endRole(node('osc').ports['type']!)).toMatchObject({ role: 'target', type: 'enum' });
});
