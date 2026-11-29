import * as v from 'valibot';
import { expect, test } from 'vitest';
import { colors } from '../../src/look/colors.js';
import { finishes } from '../../src/look/finishes.js';
import { ModuleSpecSchema } from '../../src/module/module-schema.js';

const bare = { name: 'Bare', controls: [], nodes: [], wires: [] };
const passes = (looks: object) => v.safeParse(ModuleSpecSchema, { ...bare, ...looks }).success;

test('takes any of the sixteen colours and three finishes, or none', () => {
  expect(colors).toHaveLength(16);
  expect(colors.every((color) => passes({ color }))).toBe(true);
  expect(finishes.every((finish) => passes({ finish }))).toBe(true);
  expect(passes({})).toBe(true);
});

test('refuses a colour or finish there is no drawing for', () => {
  expect(passes({ color: 'beige' })).toBe(false);
  expect(passes({ finish: 'chrome' })).toBe(false);
});

// A kind is in the format once it can be drawn and played, and not before.
test('refuses a control there is nothing to draw or play yet', () => {
  expect(passes({ controls: [{ id: 'view', kind: 'scope' }] })).toBe(false);
});
