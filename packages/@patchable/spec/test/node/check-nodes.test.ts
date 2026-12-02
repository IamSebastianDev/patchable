import { expect, test } from 'vitest';
import { codes } from '../fixtures/codes.js';

const withNode = (node: object) => ({
  id: 'Test:x',
  name: 'x',
  creator: 'Test',
  controls: [],
  nodes: [node],
  wires: [],
});

test.each(['nope', 'constructor', '__proto__'])('rejects the node type %s', (type) => {
  expect(codes(withNode({ id: 'n', type }))).toEqual(['unknown-node-type']);
});

test.each<Record<string, number | string>>([
  { nope: 1 },
  { in: 1 },
  { frequency: 'high' },
  { type: 'notch' },
  { toString: 1 },
])('rejects the params %j', (params) => {
  expect(codes(withNode({ id: 'f', type: 'filter', params }))).toEqual(['invalid-param']);
});

test('enforces a manifest range on params', () => {
  const node = { id: 'g', type: 'gain', params: { gain: 11 } };

  expect(codes(withNode(node))).toEqual(['invalid-param']);
});
