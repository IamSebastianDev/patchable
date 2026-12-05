import { valueAt } from '@patchable/spec';
import { expect, test } from 'vitest';
import { sliph } from '../../../src/nada-instruments/sliph/sliph.js';
import { sliphPair } from '../../fixtures/sliph-pair.js';

type Receiver = ReturnType<typeof sliphPair>['first'];

const sameSignal = (actual: Float32Array, expected: Float32Array) =>
  expect(actual.every((sample, index) => Math.abs(sample - expected[index]!) < 1e-6)).toBe(true);

test.each([
  { routing: 0, cv: 0, amount: 0, output: 'out1' },
  { routing: 1, cv: 0, amount: 0, output: 'out2' },
  { routing: 0.5, cv: 0.5, amount: 1, output: 'out2' },
  { routing: 0.5, cv: 0.5, amount: -1, output: 'out1' },
] as const)(
  'routes Main to $output with Routing $routing and CV $cv × $amount',
  async ({ routing, cv, amount, output }) => {
    const { first, render } = sliphPair();
    first.input('in1', 0.3);
    first.input('in2', -0.15);
    first.input('routing_cv', cv);
    first.module.set('routing', routing);
    first.module.set('routing_amount', amount);
    const { first: samples } = await render();

    expect(samples[output].some((sample) => sample !== 0)).toBe(true);
    sameSignal(samples.main, samples[output]);
  },
);

test.each(['in1', 'in2'])('includes %s in the parallel Main blend', async (input) => {
  const { first, render } = sliphPair();
  first.input('in1', input === 'in1' ? 0.3 : 0);
  first.input('in2', input === 'in2' ? 0.3 : 0);
  first.module.set('routing', 0.5);
  const { first: samples } = await render();

  expect(samples.main.some((sample) => sample !== 0)).toBe(true);
});

const unpatched = (_receiver: Receiver) => {};
const patched = ({ input }: Receiver) => {
  input('in2', 0);
};
const unplugged = ({ input }: Receiver) => {
  input('in2', 0)();
};

test.each([
  { state: 'parallel', routing: 0.5, prepare: unpatched, feed: 'dry', sounds: true },
  { state: 'series', routing: 1, prepare: unpatched, feed: 'filtered', sounds: true },
  { state: 'patched', routing: 1, prepare: patched, feed: 'silent', sounds: false },
  { state: 'unplugged', routing: 1, prepare: unplugged, feed: 'filtered', sounds: true },
] as const)(
  'uses the expected second input when $state',
  async ({ routing, prepare, feed, sounds }) => {
    const { context, first, second, render } = sliphPair();
    first.input('in1', 0.3);
    first.module.set('routing', routing);
    prepare(first);

    // Compare the second core with the same core fed through an outside cable.
    // Different core responses and default settings cannot decide this assertion.
    const feeds = {
      dry: () => {
        second.input('in2', 0.3);
      },
      silent: () => {
        second.input('in2', 0);
      },
      filtered: () => {
        const signal = context.createGain();
        first.module.connect('out1', signal);
        second.connect('in2', signal);
      },
    };
    feeds[feed]();
    const samples = await render();

    expect(samples.first.out2.some((sample) => sample !== 0)).toBe(sounds);
    sameSignal(samples.first.out2, samples.second.out2);
  },
);

test('Shift follows the first cutoff and its CV, with unison at the second knob’s centre', async () => {
  const { first, second, render } = sliphPair();
  const frequency = sliph.controls
    .filter((control) => control.kind === 'knob')
    .find(({ id }) => id === 'frequency2')!;
  first.input('in1', 0.3);
  second.input('in1', 0.3);
  first.module.set('frequency1', 1100);
  first.module.set('frequency2', valueAt(frequency, 0.5));
  first.module.set('frequency_amount1', 0.5);
  first.module.set('shift', 1);
  first.input('frequency_cv1', 0.1);

  // Independent tuning and CV should reach the same second-core setting as
  // coupling. Neither the filter's waveform nor the knob's bounds are fixed.
  second.module.set('frequency2', 1100);
  second.module.set('frequency_amount2', 0.5);
  second.input('frequency_cv2', 0.1);
  const samples = await render();

  expect(samples.first.out2.some((sample) => sample !== 0)).toBe(true);
  sameSignal(samples.first.out2, samples.second.out2);
});

test.each([
  { knob: 'frequency1', base: 500, setting: 1000, jack: 'frequency_cv1', cv: 0.2 },
  { knob: 'frequency1', base: 500, setting: 1000, jack: 'voct1', cv: 1 },
  { knob: 'resonance1', base: 0.2, setting: 0.4, jack: 'resonance_cv1', cv: 0.2 },
  { knob: 'drive1', base: 0.4, setting: 0.5, jack: 'drive_cv1', cv: 0.4 },
  { knob: 'mode1', base: 0, setting: 0.5, jack: 'mode_cv1', cv: 0.5 },
])('maps $jack to the same setting as $knob', async ({ knob, base, setting, jack, cv }) => {
  const { context, first, second, render } = sliphPair();
  const oscillator = context.createOscillator();
  oscillator.type = 'sawtooth';
  oscillator.frequency.value = 137;
  first.connect('in1', oscillator);
  second.connect('in1', oscillator);
  oscillator.start();
  first.module.set(knob, base);
  first.input(jack, cv);
  second.module.set(knob, setting);
  const samples = await render();

  expect(samples.first.out1.some((sample) => sample !== 0)).toBe(true);
  sameSignal(samples.first.out1, samples.second.out1);
});
