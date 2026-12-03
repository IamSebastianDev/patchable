import { instantiate } from '@patchable/runtime';
import { expect, test } from 'vitest';
import { mixrX2 } from '../../../src/rocket-to-the-moon/mixr-x-2/mixr-x-2.js';
import { offline, SAMPLE_RATE } from '../../fixtures/offline.js';

type Mix = {
  readonly settings?: Readonly<Record<string, number>>;
  readonly signals?: Readonly<Record<string, number>>;
};

/** Keep the two outputs apart so a mute has to silence both sides. */
const prepare = ({ settings = {}, signals = { in1: 0.2 } }: Mix) => {
  const context = offline();
  const mixer = instantiate(mixrX2, context);
  Object.entries(signals).forEach(([jack, offset]) => {
    const inlet = mixer.inlet(jack);
    inlet.occupy();
    const source = new ConstantSourceNode(context, { offset });
    source.connect(inlet.node);
    source.start();
  });
  Object.entries({ main: 1, ...settings }).forEach(([control, value]) => mixer.set(control, value));
  const stereo = new ChannelMergerNode(context, { numberOfInputs: 2 });
  const left = new GainNode(context);
  const right = new GainNode(context);
  mixer.connect('left', left);
  mixer.connect('right', right);
  left.connect(stereo, 0, 0);
  right.connect(stereo, 0, 1);
  stereo.connect(context.destination);

  return { context, mixer };
};

const at = (buffer: AudioBuffer, seconds: number) =>
  [0, 1].map((side) =>
    Number(buffer.getChannelData(side)[Math.floor(seconds * SAMPLE_RATE)]!.toFixed(4)),
  );

const mixed = async (options: Mix = {}) => {
  const { context, mixer } = prepare(options);
  await mixer.ready;
  const buffer = await context.startRendering();
  mixer.dispose();
  return at(buffer, 0.9);
};

test('starts with centered channels and mixes their levels under Main', async () => {
  expect(await mixed()).toEqual([0.0707, 0.0707]);
  const signals = { in1: 0.2, in4: 0.4 };
  expect(await mixed({ signals, settings: { level1: 1, level4: 0.5 } })).toEqual([0.2828, 0.2828]);
  expect(await mixed({ signals, settings: { level1: 1, level4: 0.5, main: 0.5 } })).toEqual([
    0.1414, 0.1414,
  ]);
});

test.each([
  { pan1: -1, expected: [0.2, 0] },
  { pan1: 0, expected: [0.1414, 0.1414] },
  { pan1: 1, expected: [0, 0.2] },
])('pans a channel across the full stereo field at $pan1', async ({ pan1, expected }) => {
  expect(await mixed({ settings: { level1: 1, pan1 } })).toEqual(expected);
});

test.each([1, 2, 3, 4])(
  'mutes channel %s including its CV without silencing another channel',
  async (channel) => {
    const other = channel === 4 ? 1 : channel + 1;
    const signals = { [`in${channel}`]: 0.2, [`cv${channel}`]: 0.5, [`in${other}`]: 0.4 };
    const settings = {
      [`level${channel}`]: 0.5,
      [`pan${channel}`]: -1,
      [`level${other}`]: 1,
      [`pan${other}`]: 1,
    };
    expect(await mixed({ signals, settings })).toEqual([0.2, 0.4]);
    expect(await mixed({ signals, settings: { ...settings, [`mute${channel}`]: 1 } })).toEqual([
      0, 0.4,
    ]);
  },
);

test('restores a channel after muting without losing its level, pan or CV', async () => {
  const { context, mixer } = prepare({ signals: { in1: 0.2, cv1: 0.5 } });
  await mixer.ready;
  const muted = context.suspend(0.25);
  const unmuted = context.suspend(0.5);
  const rendered = context.startRendering();
  await muted;
  mixer.set('mute1', 1);
  await context.resume();
  await unmuted;
  mixer.set('mute1', 0);
  await context.resume();
  const buffer = await rendered;
  expect(at(buffer, 0.1)).toEqual([0.1414, 0.1414]);
  expect(at(buffer, 0.4)).toEqual([0, 0]);
  expect(at(buffer, 0.8)).toEqual([0.1414, 0.1414]);
  mixer.dispose();
});
