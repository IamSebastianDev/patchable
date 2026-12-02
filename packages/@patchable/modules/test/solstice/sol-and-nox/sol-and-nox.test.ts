import { instantiate } from '@patchable/runtime';
import { expect, test } from 'vitest';
import { solAndNox } from '../../../src/solstice/sol-and-nox/sol-and-nox.js';

const RATE = 48_000;

type Run = {
  readonly out: string;
  readonly set?: Readonly<Record<string, number>>;
  /** What an input jack is held at. */
  readonly hold?: Readonly<Record<string, number>>;
  /** How often the mode button is pressed before listening. */
  readonly presses?: number;
};

/** A second of what leaves a jack, once the mode is chosen and things settled. */
const run = async ({ out, set = {}, hold = {}, presses = 0 }: Run) => {
  const context = new OfflineAudioContext(1, RATE * 2, RATE);
  const module = instantiate(solAndNox, context);
  Object.entries(set).forEach(([control, value]) => module.set(control, value));
  Object.entries(hold).forEach(([jack, offset]) => {
    const source = new ConstantSourceNode(context, { offset });
    const inlet = module.inlet(jack);
    inlet.occupy();
    source.connect(inlet.node);
    source.start();
  });
  module.connect(out, context.destination);
  await module.ready;

  // Each press is taken down and let go in turn, a few blocks apart.
  const moments = Array.from({ length: presses * 2 }, (_, step) => {
    const suspended = context.suspend(((step + 1) * 1024) / RATE);

    return { suspended, down: Number(step % 2 === 0) };
  });
  const rendering = context.startRendering();
  // One press follows another, so they are waited for in turn.
  /* oxlint-disable no-await-in-loop */
  for (const { suspended, down } of moments) {
    await suspended;
    module.set('mode', down);
    await context.resume();
  }
  /* oxlint-enable no-await-in-loop */
  const samples = (await rendering).getChannelData(0).slice(RATE);
  module.dispose();

  return samples;
};

/** Cycles in a second, counted where the signal turns upwards through nothing. */
const cycles = (samples: Float32Array) =>
  samples.reduce((count, value, at) => count + Number(value > 0 && (samples[at - 1] ?? 1) <= 0), 0);

/** One wave of Sol alone, at full level. */
const only = (wave: string) => ({ mix_a_ramp: 0, [`mix_a_${wave}`]: 1 });

const loudness = (samples: Float32Array) =>
  Math.sqrt(samples.reduce((sum, value) => sum + value * value, 0) / samples.length);

test('sweeps from C1 by its knob while nothing is at V/Oct', async () => {
  expect(cycles(await run({ out: 'out_a', set: { pitch_a: 0 } }))).toBeCloseTo(33, -1);
  expect(cycles(await run({ out: 'out_a', set: { pitch_a: 0.5 } }))).toBeCloseTo(262, -1);
});

test('plays middle C at 0 V/Oct, and an octave up at 1', async () => {
  expect(cycles(await run({ out: 'out_a', hold: { voct_a: 0 } }))).toBeCloseTo(262, -1);
  expect(cycles(await run({ out: 'out_a', hold: { voct_a: 1 } }))).toBeCloseTo(523, -1);
});

test('has the sub an octave under the ramp', async () => {
  expect(cycles(await run({ out: 'out_a', set: only('sub'), hold: { voct_a: 0 } }))).toBeCloseTo(
    131,
    -1,
  );
});

test('has Nox follow Sol, by knob or by jack', async () => {
  expect(cycles(await run({ out: 'out_b', set: { lfo: 0 } }))).toBeCloseTo(262, -1);
  expect(cycles(await run({ out: 'out_b', set: { lfo: 0 }, hold: { voct_a: 1 } }))).toBeCloseTo(
    523,
    -1,
  );
  expect(
    cycles(await run({ out: 'out_b', set: { lfo: 0 }, hold: { voct_a: 1, voct_b: 0 } })),
  ).toBeCloseTo(262, -1);
});

test('is silent at the pulse with no width, and sounds in the middle', async () => {
  expect(loudness(await run({ out: 'out_a', set: { ...only('pulse'), width_a: 0 } }))).toBeLessThan(
    0.05,
  );
  expect(
    loudness(await run({ out: 'out_a', set: { ...only('pulse'), width_a: 0.5 } })),
  ).toBeGreaterThan(0.8);
});

test('holds Nox to the pitch of Sol in hard sync, whatever its knob', async () => {
  const synced = await run({
    out: 'out_b',
    set: { pitch_b: 0.4, lfo: 0, mix_b_ramp: 1 },
    presses: 3,
  });
  // Fifteen periods of Sol are 2752 samples, near enough to a whole number.
  const same = synced
    .slice(0, 4000)
    .filter((value, at) => Math.abs(value - synced[at + 2752]!) < 0.1);

  expect(same.length).toBeGreaterThan(3800);
});

/** What the fine tuning does to Sol: the knob is turned on the second layer, or the first. */
const turned = async (layer: number) => {
  const context = new OfflineAudioContext(1, RATE * 2, RATE);
  const module = instantiate(solAndNox, context);
  module.set('tweak', layer);
  module.connect('out_a', context.destination);
  await module.ready;

  const suspended = context.suspend(1024 / RATE);
  const rendering = context.startRendering();
  await suspended;
  module.set('pitch_a', 1);
  await context.resume();
  const samples = (await rendering).getChannelData(0).slice(RATE);
  module.dispose();

  return samples;
};

// The knob starts at C4. Turned all the way, it is C7 plainly, and on the second layer a
// fifth of an octave above where it was.
test('gives a knob its second setting after a press, leaving the first', async () => {
  expect(cycles(await turned(0))).toBeCloseTo(2093, -2);
  expect(cycles(await turned(1))).toBeCloseTo(301, -1);
});

test.each([0, 1, 2, 3])('puts out only numbers in mode %i, at the extremes', async (presses) => {
  const mix = await run({
    out: 'mix',
    set: { pitch_b: 1, width_a: 1, width_b: 1, lfo: 1, mix_a_pulse: 1, mix_b_sub: 1 },
    hold: { width_cv_a: 1 },
    presses,
  });

  expect(mix.every((value) => Number.isFinite(value) && Math.abs(value) < 4)).toBe(true);
  expect(loudness(mix)).toBeGreaterThan(0.05);
});
