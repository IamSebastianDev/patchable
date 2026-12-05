import { expect, test } from 'vitest';
import { codes } from '../fixtures/codes.js';

const jack = (id: string, options: object = {}) => ({ id, kind: 'jack', dir: 'in', ...options });
const withControls = (...controls: object[]) => ({
  id: 'Test:x',
  name: 'x',
  creator: 'Test',
  controls,
  nodes: [],
  wires: [],
});

test('accepts one input normalled to another', () => {
  expect(codes(withControls(jack('l'), jack('r', { normal: 'l' })))).toEqual([]);
});

test('accepts chained input normals for a multiple with three groups', () => {
  expect(
    codes(withControls(jack('a'), jack('b', { normal: 'a' }), jack('c', { normal: 'b' }))),
  ).toEqual([]);
});

test('accepts a chain of unused outputs feeding the next output', () => {
  expect(
    codes(
      withControls(
        jack('a', { dir: 'out', normal: 'b' }),
        jack('b', { dir: 'out', normal: 'c' }),
        jack('c', { dir: 'out' }),
      ),
    ),
  ).toEqual([]);
});

test.each([
  ['a missing jack', [jack('r', { normal: 'l' })]],
  ['itself', [jack('r', { normal: 'r' })]],
  ['an output', [jack('l', { dir: 'out' }), jack('r', { normal: 'l' })]],
  ['from an output', [jack('l'), jack('r', { dir: 'out', normal: 'l' })]],
  ['an input loop', [jack('a', { normal: 'b' }), jack('b', { normal: 'a' })]],
  [
    'an output loop',
    [jack('a', { dir: 'out', normal: 'b' }), jack('b', { dir: 'out', normal: 'a' })],
  ],
])('rejects a normal to %s', (_, controls) => {
  expect(new Set(codes(withControls(...controls)))).toEqual(new Set(['invalid-normal']));
});
