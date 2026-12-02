import { instantiate } from '@patchable/runtime';
import type { ModuleSpec } from '@patchable/spec';
import { expect, test } from 'vitest';
import { cinisAcris } from '../../../src/opus-machima/cinis-acris/cinis-acris.js';

type Settings = {
  readonly input: number;
  readonly drives?: readonly [number, number, number];
  readonly spec?: ModuleSpec;
  readonly outputs?: readonly string[];
};

const lampOutputs = [1, 2, 3].map((stage) => `clip_stage_${stage}_probe`);
// Listen to the signals actually wired to the lamps, through temporary test jacks.
const lampProbe: ModuleSpec = {
  ...cinisAcris,
  controls: [
    ...cinisAcris.controls,
    ...lampOutputs.map((id) => ({ kind: 'jack' as const, id, dir: 'out' as const })),
  ],
  wires: [
    ...cinisAcris.wires,
    ...cinisAcris.wires
      .filter(([, to]) => to.startsWith('clip_stage_'))
      .map(([from, to]): [string, string] => [from, `${to}_probe`]),
  ],
};

/** Hear the three taps together, so connecting one cannot hide a broken cascade. */
const render = async ({
  input,
  drives,
  spec = cinisAcris,
  outputs = ['out_stage_1', 'out_stage_2', 'out_stage_3'],
}: Settings) => {
  const context = new OfflineAudioContext(outputs.length, 512, 48_000);
  const module = instantiate(spec, context);
  drives?.forEach((value, stage) => module.set(`gain_stage_${stage + 1}`, value));
  const inlet = module.inlet('in');
  inlet.occupy();
  const source = new ConstantSourceNode(context, { offset: input });
  source.connect(inlet.node);
  source.start();

  const taps = new ChannelMergerNode(context, { numberOfInputs: outputs.length });
  outputs.forEach((jack, channel) => {
    const tap = new GainNode(context);
    module.connect(jack, tap);
    tap.connect(taps, 0, channel);
  });
  taps.connect(context.destination);
  await module.ready;
  const audio = await context.startRendering();
  module.dispose();

  return outputs.map((_, channel) => audio.getChannelData(channel)[256]!);
};

test('starts with three audible gain stages and independently patchable taps', async () => {
  const taps = await render({ input: 0.1 });

  [0.2, 0.4, 0.8].forEach((value, channel) => expect(taps[channel]).toBeCloseTo(value, 4));
});

test.each([-1, 1])('clips every stage symmetrically for polarity %d', async (polarity) => {
  const taps = await render({ input: polarity * 0.75 });

  taps.forEach((value) => expect(value).toBeCloseTo(polarity, 4));
});

test('turning a later drive leaves the earlier taps alone', async () => {
  const taps = await render({ input: 0.1, drives: [2, 3, 4] });

  [0.2, 0.6, 1].forEach((value, channel) => expect(taps[channel]).toBeCloseTo(value, 4));
});

test('attenuates an already clipped stage before driving the next one', async () => {
  const taps = await render({ input: 0.75, drives: [2, 0.1, 4] });

  [1, 0.1, 0.4].forEach((value, channel) => expect(taps[channel]).toBeCloseTo(value, 4));
});

test('the three drive controls reach their full gains', async () => {
  const taps = await render({ input: 0.0001, drives: [10, 20, 40] });

  [0.001, 0.02, 0.8].forEach((value, channel) => expect(taps[channel]).toBeCloseTo(value, 3));
});

test('silence stays silent at maximum drive', async () => {
  expect(await render({ input: 0, drives: [10, 20, 40] })).toEqual([0, 0, 0]);
});

test.each([-2, -0.25, 0, 0.25, 2])(
  'the bypass preserves input %s at maximum drive',
  async (input) => {
    const [bypass, processed] = await render({
      input,
      drives: [10, 20, 40],
      outputs: ['bypass', 'out_stage_3'],
    });

    expect(bypass).toBeCloseTo(input, 6);
    expect(Math.abs(processed!)).toBeLessThanOrEqual(1);
  },
);

test.each([-1, 1])(
  'the lamps follow each stage’s output level for polarity %d',
  async (polarity) => {
    const levels = await render({
      input: polarity * 0.1,
      drives: [2, 3, 4],
      spec: lampProbe,
      outputs: lampOutputs,
    });

    [0.2, 0.6, 1].forEach((level, stage) => expect(Math.abs(levels[stage]!)).toBeCloseTo(level, 4));
  },
);

test('the lamps stay dark without signal, even at maximum drive', async () => {
  expect(
    await render({ input: 0, drives: [10, 20, 40], spec: lampProbe, outputs: lampOutputs }),
  ).toEqual([0, 0, 0]);
});
