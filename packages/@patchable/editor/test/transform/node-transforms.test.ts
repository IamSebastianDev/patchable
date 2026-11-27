import { manifests } from '@patchable/nodes';
import { createValidator } from '@patchable/spec';
import { expect, test } from 'vitest';
import { addNode } from '../../src/transform/add-node.js';
import { moveNode } from '../../src/transform/move-node.js';
import { removeNode } from '../../src/transform/remove-node.js';
import { renameNode } from '../../src/transform/rename-node.js';
import { rewire } from '../../src/transform/rewire.js';
import { setParam } from '../../src/transform/set-param.js';
import { spec } from '../fixtures/spec.js';

const validate = createValidator(manifests);

test.each(Object.keys(manifests))('adds a valid %s node', (type) => {
  const next = addNode(type)(addNode(type)(spec));

  expect(validate(next).issues).toEqual([]);
  expect(next.nodes).toHaveLength(spec.nodes.length + 2);
});

test('removes a node with its wires', () => {
  const next = removeNode('amp')(spec);

  expect(next).toMatchObject({ nodes: [], wires: [] });
});

test('renames a node in every wire that uses it', () => {
  const next = renameNode({ from: 'amp', to: 'level' })(spec);

  expect(validate(next).issues).toEqual([]);
  expect(next.wires).toContainEqual(['level.out', 'out']);
});

test.each(['amp', 'No', ''])('refuses to rename a node to "%s"', (to) => {
  expect(renameNode({ from: 'amp', to })(spec)).toBe(spec);
});

test('sets a param and goes back to the default', () => {
  const set = setParam({ id: 'amp', name: 'gain', value: 0 })(spec);
  const cleared = setParam({ id: 'amp', name: 'gain', value: undefined })(set);

  expect(set.nodes[0]).toMatchObject({ params: { gain: 0 } });
  expect(cleared.nodes[0]).not.toHaveProperty('params');
});

test('moves a wire in one step, and never doubles one', () => {
  const moved = rewire({ remove: ['l', 'amp.in'], add: ['r', 'amp.in'] })(spec);

  expect(moved.wires).toContainEqual(['r', 'amp.in']);
  expect(moved.wires).not.toContainEqual(['l', 'amp.in']);
  expect(rewire({ add: ['r', 'amp.in'] })(moved).wires).toEqual(moved.wires);
});

test('places a node on half pixels', () => {
  expect(moveNode({ id: 'amp', x: 1.6, y: 2.2 })(spec).nodes[0]).toMatchObject({ x: 1.5, y: 2 });
});
