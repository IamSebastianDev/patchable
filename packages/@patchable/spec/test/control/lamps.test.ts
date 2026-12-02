import * as v from 'valibot';
import { expect, test } from 'vitest';
import { ControlSchema } from '../../src/control/control-schema.js';
import { checkLamps } from '../../src/control/check-lamps.js';

const controls = [
  { kind: 'led', id: 'red' },
  { kind: 'led', id: 'blue' },
] as const;

test('accepts one lamp or several, and checks every reference', () => {
  expect(
    v.safeParse(ControlSchema, { kind: 'button', id: 'pad', lamp: ['red', 'blue'] }).success,
  ).toBe(true);
  expect(v.safeParse(ControlSchema, { kind: 'button', id: 'pad', lamp: [] }).success).toBe(false);
  expect(
    checkLamps({
      id: 'Test:Lights',
      name: 'Lights',
      creator: 'Test',
      controls: [...controls, { kind: 'button', id: 'pad', lamp: ['red', 'blue'] }],
      nodes: [],
      wires: [],
    }),
  ).toEqual([]);
  const issues = checkLamps({
    id: 'Test:Lights',
    name: 'Lights',
    creator: 'Test',
    controls: [...controls, { kind: 'button', id: 'pad', lamp: ['red', 'missing'] }],
    nodes: [],
    wires: [],
  });
  expect(issues).toHaveLength(1);
  expect(issues[0]?.message).toContain('missing');
});
