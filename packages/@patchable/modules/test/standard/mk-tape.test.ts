import { instantiate } from '@patchable/runtime';
import { expect, test } from 'vitest';
import { mkTape } from '../../src/standard/mk-tape.js';

const RATE = 48_000;

type Options = {
  readonly settings?: Readonly<Record<string, number>>;
  readonly seconds?: number;
};

/** The echoes of a click of a thousandth of a second, played into the tape. */
const echoes = async ({ settings = {}, seconds = 1 }: Options = {}) => {
  const context = new OfflineAudioContext(1, RATE * seconds, RATE);
  const module = instantiate(mkTape, context);
  const set = { time: 0.2, wobble: 0, drive: 0, tone: 12_000, ...settings };
  Object.entries(set).forEach(([control, value]) => module.set(control, value));

  const click = context.createBuffer(1, RATE / 1000, RATE);
  click.getChannelData(0).fill(0.8);
  const source = new AudioBufferSourceNode(context, { buffer: click });
  source.connect(module.inlet('in').node);
  // Late enough for the knobs to be where they were put.
  source.start(0.05);
  module.connect('echoes', context.destination);
  await module.ready;

  return (await context.startRendering()).getChannelData(0);
};

/** The loudest there is within a hundredth of a second of a time. */
const around = (samples: Float32Array, at: number) =>
  Math.max(...samples.slice((at - 0.01) * RATE, (at + 0.01) * RATE).map(Math.abs));

test('echoes after its time, and again, each time weaker', async () => {
  const heard = await echoes();

  expect(around(heard, 0.15)).toBe(0);
  expect(around(heard, 0.25)).toBeGreaterThan(0.3);
  expect(around(heard, 0.45)).toBeGreaterThan(0.05);
  expect(around(heard, 0.45)).toBeLessThan(around(heard, 0.25));
});

test('has heads along the way when it has three', async () => {
  const heard = await echoes({ settings: { heads: 2 } });

  expect(around(heard, 0.116)).toBeGreaterThan(0.1);
  expect(around(heard, 0.182)).toBeGreaterThan(0.1);
});

test('stays within bounds however much it repeats', async () => {
  const heard = await echoes({ settings: { repeat: 1.2, drive: 1, time: 0.03 }, seconds: 4 });

  expect(heard.every((sample) => Number.isFinite(sample) && Math.abs(sample) <= 2)).toBe(true);
  // Still going at the end: past full, it keeps itself up.
  expect(around(heard, 3.9)).toBeGreaterThan(0.05);
});
