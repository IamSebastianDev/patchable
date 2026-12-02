import { expect, test } from 'vitest';
import { codes } from '../fixtures/codes.js';

test.each([
  { id: 'k', kind: 'knob', min: 1, max: 1, default: 1 },
  { id: 'k', kind: 'knob', min: 0, max: 1, default: 2 },
  { id: 'k', kind: 'knob', min: 0, max: 1, curve: 'exp', default: 0.5 },
  { id: 's', kind: 'switch', options: ['a', 'a'] },
  { id: 's', kind: 'switch', options: ['a', 'b'], labels: ['A'] },
  { id: 's', kind: 'switch', options: ['a', 'b'], default: 'c' },
])('rejects the inconsistent control %j', (control) => {
  const spec = {
    id: 'Test:x',
    name: 'x',
    creator: 'Test',
    controls: [control],
    nodes: [],
    wires: [],
  };

  expect(codes(spec)).toEqual(['invalid-control']);
});
