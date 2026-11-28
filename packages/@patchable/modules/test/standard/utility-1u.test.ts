import { instantiate } from '@patchable/runtime';
import { isUtility } from '@patchable/spec';
import { expect, test } from 'vitest';
import { att1u } from '../../src/utility/att-1u.js';
import { mult1u } from '../../src/utility/mult-1u.js';
import { out1u } from '../../src/utility/out-1u.js';
import { rnd1u } from '../../src/utility/rnd-1u.js';
import { slew1u } from '../../src/utility/slew-1u.js';
import { offline } from '../fixtures/offline.js';

test('are all 1U', () => {
  expect([mult1u, att1u, rnd1u, slew1u, out1u].every(isUtility)).toBe(true);
});

/** The level at the end of a second, of a steady voltage put through a module. */
const through = async (spec: typeof mult1u, out: string, set: Record<string, number> = {}) => {
  const context = offline();
  const module = instantiate(spec, context);
  Object.entries(set).forEach(([control, value]) => module.set(control, value));
  const source = new ConstantSourceNode(context, { offset: 0.5 });
  source.connect(module.inlet('in').node);
  source.start();
  module.connect(out, context.destination);
  await module.ready;

  return Math.round((await context.startRendering()).getChannelData(0).at(-1)! * 100) / 100;
};

test('the mult gives its input on every output', async () => {
  expect([await through(mult1u, 'one'), await through(mult1u, 'three')]).toEqual([0.5, 0.5]);
});

test('the attenuverter turns a signal upside down', async () => {
  expect(await through(att1u, 'out', { amount: -1 })).toBe(-0.5);
});

test('the slew arrives where its input is', async () => {
  expect(await through(slew1u, 'out', { time: 0.1 })).toBe(0.5);
});
