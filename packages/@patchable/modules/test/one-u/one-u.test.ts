import { instantiate } from '@patchable/runtime';
import { isUtility } from '@patchable/spec';
import { expect, test } from 'vitest';
import { oneUAtt } from '../../src/one-u/att/one-u-att.js';
import { oneUMult } from '../../src/one-u/mult/one-u-mult.js';
import { oneUOut } from '../../src/one-u/out/one-u-out.js';
import { oneURnd } from '../../src/one-u/rnd/one-u-rnd.js';
import { oneUSlew } from '../../src/one-u/slew/one-u-slew.js';
import { sequencer8x } from '../../src/one-u/sequencer-8x/sequencer-8x.js';
import { offline } from '../fixtures/offline.js';

test('are all 1U, from one maker', () => {
  const line = [oneUMult, oneUAtt, oneURnd, oneUSlew, oneUOut, sequencer8x];

  expect(line.every(isUtility)).toBe(true);
  expect(new Set(line.map(({ creator }) => creator))).toEqual(new Set(['1U']));
});

/** The level at the end of a second, of a steady voltage put through a module. */
const through = async (spec: typeof oneUMult, out: string, set: Record<string, number> = {}) => {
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
  expect([await through(oneUMult, 'one'), await through(oneUMult, 'three')]).toEqual([0.5, 0.5]);
});

test('the attenuverter turns a signal upside down', async () => {
  expect(await through(oneUAtt, 'out', { amount: -1 })).toBe(-0.5);
});

test('the slew arrives where its input is', async () => {
  expect(await through(oneUSlew, 'out', { time: 0.1 })).toBe(0.5);
});

test('the output holds back what is too loud', async () => {
  const context = offline();
  const module = instantiate(oneUOut, context);
  module.set('volume', 1);
  const inlet = module.inlet('l');
  inlet.occupy();
  // A wave four times as large as full scale.
  const loud = new GainNode(context, { gain: 4 });
  const wave = new OscillatorNode(context, { frequency: 220 });
  wave.connect(loud).connect(inlet.node);
  wave.start();
  await module.ready;
  const samples = (await context.startRendering()).getChannelData(0);
  // Not the first tenth, which the limiter takes to settle.
  const peak = samples
    .subarray(samples.length / 10)
    .reduce((most, sample) => Math.max(most, Math.abs(sample)), 0);

  expect(peak).toBeGreaterThan(0.3);
  expect(peak).toBeLessThan(1);
});
