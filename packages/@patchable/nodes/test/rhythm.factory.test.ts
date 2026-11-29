import { expect, test } from 'vitest';
import { factories } from '../src/registry.factory.js';
import { offline } from './fixtures/offline.js';

/** Two seconds of one output, at ten beats a second. */
const play = async (output: string, params: Readonly<Record<string, number>> = {}) => {
  const context = offline(2);
  const node = factories.rhythm(context, { rate: 600, ...params });
  node.outputs[output]!.connect(context.destination);
  await node.ready;

  return (await context.startRendering()).getChannelData(0);
};

const beats = (samples: Float32Array) =>
  samples.filter((value, at) => value > 0.5 && (at === 0 || samples[at - 1]! <= 0.5)).length;

test('keeps its time, four times as fast or slow as Range says', async () => {
  expect(beats(await play('t2'))).toBeCloseTo(20, -0.5);
  expect(beats(await play('t2', { range: 1 }))).toBeCloseTo(80, -1);
  expect(beats(await play('t2', { range: 2 }))).toBeCloseTo(5, -0.5);
});

test('keeps its tempo however much it jitters', async () => {
  expect(beats(await play('t2', { jitter: 1 }))).toBeGreaterThan(16);
});

test('gives each beat to one side by a coin that Bias weighs', async () => {
  // Each side is its own run of the dice, so only that both get some, not all.
  for (const side of [await play('t1'), await play('t3')]) {
    expect(beats(side)).toBeGreaterThan(2);
    expect(beats(side)).toBeLessThan(19);
  }
  expect(beats(await play('t3', { bias: 0 }))).toBe(0);
  expect(beats(await play('t1', { bias: 1 }))).toBe(0);
});

test.each([1, 2])('plays both sides as model %i', async (model) => {
  expect(beats(await play('t1', { model, bias: 0.5 }))).toBeGreaterThan(0);
  expect(beats(await play('t3', { model, bias: 0.5 }))).toBeGreaterThan(0);
});
