import { instantiate } from '@patchable/runtime';
import { isUtility, needsPower, type ModuleSpec } from '@patchable/spec';
import { expect, test } from 'vitest';
import { tnyAtt } from '../../src/tny/att/tny-att.js';
import { tnyHold } from '../../src/tny/hold/tny-hold.js';
import { tnyMult } from '../../src/tny/mult/tny-mult.js';
import { tnyQnt } from '../../src/tny/qnt/tny-qnt.js';
import { tnyRnd } from '../../src/tny/rnd/tny-rnd.js';
import { tnySlew } from '../../src/tny/slew/tny-slew.js';
import { tnySwitch } from '../../src/tny/switch/tny-switch.js';
import { tnySum } from '../../src/tny/sum/tny-sum.js';
import { offline, SAMPLE_RATE } from '../fixtures/offline.js';

type Patch = {
  readonly spec: ModuleSpec;
  readonly out: string;
  readonly feed: Record<string, readonly [time: number, value: number][]>;
  readonly gain?: number | undefined;
};

const render = async ({ spec, out, feed, gain }: Patch) => {
  const context = offline();
  const module = instantiate(spec, context);
  if (gain !== undefined) module.set('amount', gain);

  Object.entries(feed).forEach(([jack, levels]) => {
    const source = new ConstantSourceNode(context, { offset: 0 });
    levels.forEach(([time, value]) => source.offset.setValueAtTime(value, time));
    source.connect(module.inlet(jack).node);
    source.start();
  });

  module.connect(out, context.destination);
  await module.ready;
  const samples = (await context.startRendering()).getChannelData(0);
  return (time: number) => samples[Math.round(time * SAMPLE_RATE)];
};

test.each([tnyMult, tnySum, tnyAtt, tnyHold, tnyQnt, tnySlew, tnySwitch, tnyRnd])(
  '$name is a 2 HP machined panel',
  (spec) => {
    expect(spec).toMatchObject({ hp: 2, creator: 'TNY', color: 'aluminium', finish: 'machined' });
    expect(isUtility(spec)).toBe(false);
  },
);

test.each(['one', 'two', 'three'])('the passive mult copies its input to %s', async (out) => {
  expect(needsPower(tnyMult)).toBe(false);
  const at = await render({ spec: tnyMult, out, feed: { in: [[0, -0.5]] } });
  expect(at(0.5)).toBe(-0.5);
});

test('the passive sum adds both inputs at unity gain', async () => {
  expect(needsPower(tnySum)).toBe(false);
  const at = await render({
    spec: tnySum,
    out: 'out',
    feed: {
      a: [[0, 0.5]],
      b: [
        [0, -0.25],
        [0.5, 0.25],
      ],
    },
  });
  expect([at(0.25), at(0.75)]).toEqual([0.25, 0.75]);
});

test.each([
  [undefined, 0.5],
  [0, 0],
  [-0.5, -0.25],
] as const)('the attenuverter scales at gain %s', async (gain, expected) => {
  const at = await render({ spec: tnyAtt, out: 'out', feed: { in: [[0, 0.5]] }, gain });
  expect(at(0.5)).toBe(expected);
});

test('hold starts at zero and samples only on rising edges', async () => {
  const at = await render({
    spec: tnyHold,
    out: 'out',
    feed: {
      in: [
        [0, -0.5],
        [0.375, 0.25],
      ],
      trig: [
        [0.125, 1],
        [0.5, 0],
        [0.75, 1],
      ],
    },
  });
  expect([at(0.0625), at(0.25), at(0.4375), at(0.625), at(0.875)]).toEqual([
    0, -0.5, -0.5, -0.5, 0.25,
  ]);
});
