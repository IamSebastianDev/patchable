import { instantiate } from '@patchable/runtime';
import { expect, test } from 'vitest';
import { wednesdayRedux } from '../../../src/rocket-to-the-moon/wednesday-redux/wednesday-redux.js';

const RATE = 8_000;
const MINOR = new Set([0, 2, 3, 5, 7, 8, 10]);

type Run = {
  readonly out: string;
  readonly seconds?: number;
  /** Knobs and switches, as set. */
  readonly set?: Readonly<Record<string, number>>;
  /** What an input jack is fed, over time in seconds. */
  readonly feed?: Readonly<Record<string, (time: number) => number>>;
};

/** What comes out of a jack. */
const run = async ({ out, seconds = 4, set = {}, feed = {} }: Run) => {
  const context = new OfflineAudioContext(1, RATE * seconds, RATE);
  const module = instantiate(wednesdayRedux, context);
  Object.entries(set).forEach(([control, value]) => module.set(control, value));
  Object.entries(feed).forEach(([jack, at]) => {
    const buffer = new AudioBuffer({ length: RATE * seconds, sampleRate: RATE });
    buffer.copyToChannel(
      Float32Array.from({ length: RATE * seconds }, (_, index) => at(index / RATE)),
      0,
    );
    const source = new AudioBufferSourceNode(context, { buffer });
    const inlet = module.inlet(jack);
    inlet.occupy();
    source.connect(inlet.node);
    source.start();
  });
  module.connect(out, context.destination);
  await module.ready;

  return (await context.startRendering()).getChannelData(0);
};

/** When a signal goes up, in samples. */
const rises = (signal: Float32Array) =>
  Array.from(signal.keys()).filter(
    (at) => signal[at]! > 0.5 && (at === 0 || signal[at - 1]! <= 0.5),
  );

/** How many notes eight seconds of the chance way hold with ! at a place. */
const sounded = async (density: number) =>
  rises(await run({ out: 'gate', seconds: 8, set: { density, way: 9 } })).length;

/** Five pulses a second. */
const clock = (time: number) => Number((time * 5) % 1 < 0.5);

/** One pulse, a little past a second in. */
const pulse = (time: number) => Number(time > 1.05 && time < 1.1);

// 120 beats a minute at four ticks to a beat is eight ticks a second.
test('keeps its own time', async () => {
  expect(rises(await run({ out: 'tick' }))).toHaveLength(32);
  expect(rises(await run({ out: 'beat' }))).toHaveLength(8);
});

test('plays the same loop for the same settings, over and over', async () => {
  const set = { density: 1 };
  const first = await run({ out: 'gate', seconds: 6, set });

  expect(await run({ out: 'gate', seconds: 6, set })).toEqual(first);
  // A loop of sixteen ticks lasts two seconds. The first time round starts from
  // silence, so it is the second and third that are alike.
  expect(first.slice(4 * RATE, 6 * RATE)).toEqual(first.slice(2 * RATE, 4 * RATE));
});

test('thins the line as ! is turned down', async () => {
  const [thin, half, full] = await Promise.all([sounded(0.15), sounded(0.6), sounded(1)]);

  expect(thin).toBeLessThan(half);
  expect(half).toBeLessThan(full);
});

// Slow enough that every slide has arrived by the time the note is read.
test.each(Array.from({ length: 10 }, (_, way) => way))(
  'way %i plays notes of the scale',
  async (way) => {
    const set = { way, tempo: 40, density: 1, x: 0.4, y: 0.6, scale: 1 };
    const [gate, note] = await Promise.all([
      run({ out: 'gate', seconds: 12, set }),
      run({ out: 'note', seconds: 12, set }),
    ]);
    const semitones = rises(gate)
      .map((at) => note[at + RATE / 5])
      .filter((value) => value !== undefined)
      .map((value) => Math.round(value * 12 * 100) / 100);

    expect(semitones.length).toBeGreaterThan(4);
    expect(semitones.filter((value) => !MINOR.has(((value % 12) + 12) % 12))).toEqual([]);
  },
);

test('takes a tick from each pulse at Clock', async () => {
  expect(rises(await run({ out: 'tick', feed: { clock } }))).toHaveLength(20);
});

test('goes back to the start of the loop at a pulse at Reset', async () => {
  const loops = rises(await run({ out: 'loop', feed: { reset: pulse } }));

  // At the start, and again at the reset in place of two seconds in.
  expect(loops.slice(0, 2).map((at) => Math.round((at / RATE) * 10) / 10)).toEqual([0, 1.1]);
});
