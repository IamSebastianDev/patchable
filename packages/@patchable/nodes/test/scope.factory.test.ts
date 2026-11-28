import { expect, test } from 'vitest';
import type { ScopeFrame } from '../src/scope/scope-frame.js';
import { factories } from '../src/registry.factory.js';
import { offline } from './fixtures/offline.js';

const isFrame = (told: unknown): told is ScopeFrame =>
  typeof told === 'object' && told !== null && 'points' in told;

/** Runs a scope on a sine of 100 Hz for a tenth of a second, and looks at what it saw. */
const watch = async (params: Readonly<Record<string, number>>) => {
  const context = offline();
  const node = factories.scope(context, params);
  const tone = new OscillatorNode(context, { frequency: 100 });
  node.inputs['a']!.connect!(tone);
  tone.start();
  node.outputs['trace']!.connect(context.destination);
  await node.ready;

  await context.startRendering();
  // A look is still on its way from the audio thread.
  await new Promise((resolve) => setTimeout(resolve, 200));

  const frame = node.frame!();
  if (!isFrame(frame)) throw new Error('The scope told nothing.');

  return frame;
};

const highest = (samples: Float32Array) => Math.round(Math.max(...samples) * 10) / 10;

test('takes down a sweep from where the signal rises through the trigger', async () => {
  const { points, filled, a, b } = await watch({ time: 0.02, trigger: 0 });

  expect([points, filled]).toEqual([256, 256]);
  expect(Math.abs(a![0]!)).toBeLessThan(0.1);
  // Rising: a little further on it is higher.
  expect(a![20]!).toBeGreaterThan(0.3);
  expect([highest(a!), b]).toEqual([1, undefined]);
});

test('sweeps by itself where the trigger is never reached', async () => {
  const { a } = await watch({ time: 0.002, trigger: 1 });

  expect(a).toBeDefined();
});

test('shows a slow sweep as far as it has got', async () => {
  const { points, filled } = await watch({ time: 1, trigger: 0 });

  expect(filled).toBeLessThan(points / 4);
  expect(filled).toBeGreaterThan(0);
});
