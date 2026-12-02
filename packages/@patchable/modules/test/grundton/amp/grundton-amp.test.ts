import { instantiate } from '@patchable/runtime';
import { expect, test } from 'vitest';
import { grundtonAmp } from '../../../src/grundton/amp/grundton-amp.js';

const RATE = 48_000;

type Played = {
  /** The steady voltage at each patched jack. */
  readonly into: Readonly<Record<string, number>>;
  readonly levels?: Readonly<Record<string, number>>;
};

/** Where both outputs end up. */
const settled = async ({ into, levels = {} }: Played) => {
  const context = new OfflineAudioContext(2, RATE / 10, RATE);
  const amp = instantiate(grundtonAmp, context);
  Object.entries(into).forEach(([jack, offset]) => {
    const inlet = amp.inlet(jack);
    inlet.occupy();
    const source = new ConstantSourceNode(context, { offset });
    source.connect(inlet.node);
    source.start();
  });
  Object.entries(levels).forEach(([knob, level]) => amp.set(knob, level));

  const sides = new ChannelMergerNode(context, { numberOfInputs: 2 });
  ['out_1', 'out_2'].forEach((jack, side) => {
    const out = new GainNode(context);
    amp.connect(jack, out);
    out.connect(sides, 0, side);
  });
  sides.connect(context.destination);
  await amp.ready;

  const rendered = await context.startRendering();

  return [0, 1].map((side) => Number(rendered.getChannelData(side).at(-1)!.toFixed(2)));
};

test('is shut until turned up or given CV', async () => {
  expect(await settled({ into: { in_1: 0.5, in_2: 0.5 } })).toEqual([0, 0]);
  expect(await settled({ into: { in_1: 0.5, cv_in_1: 1 } })).toEqual([0.5, 0]);
});

test('adds CV to its level, each side on its own', async () => {
  const into = { in_1: 0.5, in_2: 0.8, cv_in_1: 0.5 };

  expect(await settled({ into, levels: { cv_1: 0.25, cv_2: 0.5 } })).toEqual([0.38, 0.4]);
});

test('keeps the two signals apart', async () => {
  const levels = { cv_1: 1, cv_2: 1 };

  expect(await settled({ into: { in_1: 0.6 }, levels })).toEqual([0.6, 0]);
  expect(await settled({ into: { in_2: 0.6 }, levels })).toEqual([0, 0.6]);
});
