import { instantiate } from '@patchable/runtime';
import type { ModuleSpec } from '@patchable/spec';
import { expect, test } from 'vitest';
import { tnyQnt } from '../../src/tny/qnt/tny-qnt.js';
import { tnyRnd } from '../../src/tny/rnd/tny-rnd.js';
import { tnySlew } from '../../src/tny/slew/tny-slew.js';
import { tnySwitch } from '../../src/tny/switch/tny-switch.js';
import { offline, SAMPLE_RATE } from '../fixtures/offline.js';

type Played = {
  readonly spec: ModuleSpec;
  readonly out: string;
  /** Knobs and switches, as set. */
  readonly set?: Readonly<Record<string, number>>;
  /** What each of these input jacks is fed, over time in seconds. */
  readonly feed?: Readonly<Record<string, (time: number) => number>>;
};

/** A second of what comes out of a jack, read at the times asked. */
const play = async ({ spec, out, set = {}, feed = {} }: Played, times: readonly number[]) => {
  const context = offline();
  const module = instantiate(spec, context);
  Object.entries(set).forEach(([control, value]) => module.set(control, value));
  Object.entries(feed).forEach(([jack, at]) => {
    const buffer = new AudioBuffer({ length: SAMPLE_RATE, sampleRate: SAMPLE_RATE });
    buffer.copyToChannel(
      Float32Array.from({ length: SAMPLE_RATE }, (_, index) => at(index / SAMPLE_RATE)),
      0,
    );
    const source = new AudioBufferSourceNode(context, { buffer });
    source.connect(module.inlet(jack).node);
    source.start();
  });
  module.connect(out, context.destination);
  await module.ready;
  const samples = (await context.startRendering()).getChannelData(0);

  return times.map((time) => Math.round(samples[Math.round(time * SAMPLE_RATE)]! * 100) / 100);
};

const constant = (value: number) => () => value;

test('the quantizer snaps into its scale, and bias moves along it', async () => {
  // C sharp, which major has not, is snapped down to C.
  const given = { spec: tnyQnt, out: 'out', feed: { in: constant(1 / 12) } };

  expect(await play({ ...given, set: { scale: 1 } }, [0.5])).toEqual([0]);
  // One step of six along major is D, and all six is B.
  expect(await play({ ...given, set: { scale: 1, bias: 1 / 6 } }, [0.5])).toEqual([0.17]);
  expect(await play({ ...given, set: { scale: 1, bias: 1 } }, [0.5])).toEqual([0.92]);
});

// Chromatic lights them all; after it each family comes twice, with the star the second time.
test.each([
  [0, [1, 1, 1, 1, 1, 1]],
  [1, [1, 0, 0, 0, 0, 0]],
  [2, [1, 0, 0, 0, 0, 1]],
  [10, [0, 0, 0, 0, 1, 1]],
])('lights its lamps for scale %i', async (scale, lamps) => {
  const probed = {
    ...tnyQnt,
    controls: [
      ...tnyQnt.controls,
      ...lamps.map((_, index) => ({
        kind: 'jack' as const,
        id: `probe${index}`,
        dir: 'out' as const,
      })),
    ],
    wires: [
      ...tnyQnt.wires,
      ...tnyQnt.wires
        .filter(([, to]) => /^lamp\d$/.test(to))
        .map(([from, to]): [string, string] => [from, `probe${Number(to.slice(4)) - 1}`]),
    ],
  };
  const heard = await Promise.all(
    lamps.map((_, index) => play({ spec: probed, out: `probe${index}`, set: { scale } }, [0.5])),
  );

  expect(heard.flat()).toEqual(lamps);
});

test('slew takes its time to rise', async () => {
  const given = { spec: tnySlew, out: 'out', set: { rise: 1 }, feed: { in: constant(1) } };

  expect(await play(given, [0.25, 0.75])).toEqual([0.25, 0.75]);
});

// An input with nothing in it takes its turn too, as silence.
test('the switch moves on through its inputs, a pulse at a time', async () => {
  const feed = {
    in1: constant(0.1),
    in2: constant(0.2),
    // Pulses at 0.2 and 0.6 seconds.
    step: (time: number) => Number((time > 0.2 && time < 0.3) || (time > 0.6 && time < 0.7)),
  };

  expect(await play({ spec: tnySwitch, out: 'out', feed }, [0.1, 0.4, 0.8])).toEqual([0.1, 0.2, 0]);
});

test('random takes a new voltage at each beat and holds it', async () => {
  // Five beats a second.
  const given = { spec: tnyRnd, out: 'stepped', set: { tempo: 300 } };

  const [early, later, next] = await play(given, [0.1, 0.15, 0.35]);

  expect(later).toBe(early);
  expect(next).not.toBe(later);
});
