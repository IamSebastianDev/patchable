import { expect, test } from 'vitest';
import { factories } from '../src/registry.factory.js';
import type { NodeType } from '../src/registry.manifest.js';
import { offline, SAMPLE_RATE } from './fixtures/offline.js';

type Played = {
  readonly type: NodeType;
  readonly params?: Readonly<Record<string, number | string>>;
  /** What each input is fed, as a value over time in seconds. */
  readonly feed: Readonly<Record<string, (time: number) => number>>;
  readonly out?: string;
};

/** Renders a tenth of a second of a node, and reads it at the times asked. */
const play = async ({ type, params, feed, out = 'out' }: Played, times: readonly number[]) => {
  const context = offline();
  const node = factories[type](context, params);

  Object.entries(feed).forEach(([port, at]) => {
    const buffer = new AudioBuffer({ length: context.length, sampleRate: SAMPLE_RATE });
    buffer.copyToChannel(
      Float32Array.from({ length: context.length }, (_, index) => at(index / SAMPLE_RATE)),
      0,
    );
    const source = new AudioBufferSourceNode(context, { buffer });
    node.inputs[port]!.connect!(source);
    source.start();
  });
  node.outputs[out]!.connect(context.destination);
  await node.ready;

  const samples = (await context.startRendering()).getChannelData(0);

  return times.map((time) => Math.round(samples[Math.round(time * SAMPLE_RATE)]! * 100) / 100);
};

const constant = (value: number) => () => value;
/** On for the first half of each period. */
const pulses = (period: number) => (time: number) => Number(time % period < period / 2);

test.each([
  ['clip', 3, 1],
  ['fold', 1.5, 0.5],
  ['rectify', -0.5, 0.5],
  ['step', 0.2, 1],
  ['step', -0.2, 0],
])('shaper %s turns %d into %d', async (curve, given, expected) => {
  const shaped = await play(
    { type: 'shaper', params: { curve }, feed: { in: constant(given) } },
    [0.05],
  );

  expect(shaped).toEqual([expected]);
});

test('sample and hold keeps what was there at the trigger', async () => {
  const feed = { in: (time: number) => time * 10, trigger: pulses(0.04) };

  expect(await play({ type: 'sampleHold', feed }, [0.03, 0.05, 0.07])).toEqual([0, 0.4, 0.4]);
});

test('slew moves no faster than it is let', async () => {
  const given = { type: 'slew', params: { rise: 0.1 }, feed: { in: constant(1) } } as const;

  expect(await play(given, [0.025, 0.05, 0.09])).toEqual([0.25, 0.5, 0.9]);
});

test('clock divider lets every second and fourth pulse through', async () => {
  const feed = { clock: pulses(0.02) };
  const middles = [0.005, 0.025, 0.045, 0.065, 0.085];

  expect(await play({ type: 'clockDivider', feed, out: 'div2' }, middles)).toEqual([1, 0, 1, 0, 1]);
  expect(await play({ type: 'clockDivider', feed, out: 'div4' }, middles)).toEqual([1, 0, 0, 0, 1]);
});

test('quantiser snaps pitch down into its scale', async () => {
  // Four semitones, an E, which C minor has not.
  const given = { type: 'quantiser', params: { scale: 'min' }, feed: { in: constant(4 / 12) } };

  expect(await play({ ...given, type: 'quantiser' }, [0.05])).toEqual([0.25]);
});

// Each of these once kept the audio thread looking for a note forever.
test.each([
  ['not a number', Number.NaN, 0],
  ['endless', Number.POSITIVE_INFINITY, 0],
  ['too large to count down from', 1e30, 1e30],
])('quantiser gets through input that is %s', async (_, given, expected) => {
  const played = await play(
    { type: 'quantiser', params: { scale: 'min' }, feed: { in: constant(given) } },
    [0.05],
  );

  expect(played[0]).toBeCloseTo(expected, -25);
});

// Each of the four ways two gates can be, one after the other.
const first = (time: number) => Number(time % 0.04 >= 0.02);
const second = (time: number) => Number(time >= 0.04);

test.each([
  ['and', [0, 0, 0, 1]],
  ['or', [0, 1, 1, 1]],
  ['xor', [0, 1, 1, 0]],
])('logic %s of two gates, and its opposite', async (mode, expected) => {
  const given = { type: 'logic', params: { mode }, feed: { a: first, b: second } } as const;
  const middles = [0.01, 0.03, 0.05, 0.07];

  expect(await play(given, middles)).toEqual(expected);
  expect(await play({ ...given, out: 'not' }, middles)).toEqual(expected.map((on) => 1 - on));
});

test('logic with one gate inverts it at not', async () => {
  const given = { type: 'logic', feed: { a: first }, out: 'not' } as const;

  expect(await play(given, [0.01, 0.03])).toEqual([1, 0]);
});

test('selector lets one through, and moves on with each step', async () => {
  const feed = { a: constant(0.1), b: constant(0.2), step: (time: number) => Number(time > 0.05) };

  expect(await play({ type: 'selector', feed }, [0.02, 0.08])).toEqual([0.1, 0.2]);
});

test.each([
  ['left', -1, 0.5],
  ['right', -1, 0],
  ['right', 1, 0.5],
])('pan sends a signal to the %s at %d as %d', async (out, position, expected) => {
  const given = {
    type: 'pan',
    params: { pan: position },
    feed: { in: constant(0.5) },
    out,
  } as const;

  expect(await play(given, [0.05])).toEqual([expected]);
});

test('reverb passes the dry signal and rings on after it', async () => {
  const feed = { in: (time: number) => Number(time < 0.02) };
  const [dry] = await play({ type: 'reverb', params: { mix: 0 }, feed }, [0.01]);
  const [after] = await play({ type: 'reverb', params: { mix: 0 }, feed }, [0.06]);

  expect([dry, after]).toEqual([1, 0]);
});
