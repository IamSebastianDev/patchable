import { instantiate } from '@patchable/runtime';
import { expect, test } from 'vitest';
import { grundtonLogic } from '../../../src/grundton/logic/grundton-logic.js';
import { SAMPLE_RATE } from '../../fixtures/offline.js';

const outputs = ['and', 'nand', 'or', 'nor', 'xor', 'xnor'] as const;

type Render = {
  readonly a?: Float32Array;
  readonly b?: Float32Array;
};

/** Each result on its own channel, so that even a one-sample trigger can be checked. */
const render = async ({ a, b }: Render = {}) => {
  const length = a?.length ?? b?.length ?? 2048;
  const context = new OfflineAudioContext(6, length, SAMPLE_RATE);
  const module = instantiate(grundtonLogic, context);

  const feed = (jack: string, samples: Float32Array | undefined) => {
    if (!samples) return;

    const buffer = context.createBuffer(1, length, SAMPLE_RATE);
    buffer.getChannelData(0).set(samples);
    const source = new AudioBufferSourceNode(context, { buffer });
    const inlet = module.inlet(jack);
    inlet.occupy();
    source.connect(inlet.node);
    source.start();
  };
  feed('a', a);
  feed('b', b);

  const channels = new ChannelMergerNode(context, { numberOfInputs: 6 });
  outputs.forEach((jack, channel) => {
    const output = new GainNode(context);
    module.connect(jack, output);
    output.connect(channels, 0, channel);
  });
  channels.connect(context.destination);
  await module.ready;
  const buffer = await context.startRendering();
  const signals = Object.fromEntries(
    outputs.map((id, channel) => [id, [...buffer.getChannelData(channel)]]),
  );
  module.dispose();

  return signals;
};

const tables = [
  { out: 'and', inverse: 'nand', table: [0, 0, 0, 1] },
  { out: 'or', inverse: 'nor', table: [0, 1, 1, 1] },
  { out: 'xor', inverse: 'xnor', table: [0, 1, 1, 0] },
] as const;

/** Every output at every sample, including each complementary pair. */
const truthSignals = (combinations: readonly number[]) =>
  Object.fromEntries(
    tables.flatMap(({ out, inverse, table }) => {
      const expected = combinations.map((combination) => table[combination]);
      return [
        [out, expected],
        [inverse, expected.map((value) => 1 - value!)],
      ];
    }),
  );

test('gives all six truth tables simultaneously for all four input combinations', async () => {
  const a = Float32Array.from({ length: 2048 }, (_, sample) => Math.floor(sample / 512) % 2);
  const b = Float32Array.from({ length: 2048 }, (_, sample) => Math.floor(sample / 1024));
  const signals = await render({ a, b });

  expect(signals).toEqual(truthSignals([...a].map((_, sample) => Math.floor(sample / 512))));
});

test('treats both unpatched inputs as low', async () => {
  const signals = await render();
  expect(signals).toEqual(truthSignals(Array.from({ length: 2048 }, () => 0)));
});

test.each(['a', 'b'])(
  'passes %s through OR and XOR with the other input unpatched',
  async (input) => {
    const samples = Float32Array.from({ length: 2048 }, (_, sample) => Number(sample >= 1024));
    const signals = await render({ [input]: samples });
    expect(signals).toEqual(
      truthSignals([...samples].map((value) => value * (input === 'a' ? 1 : 2))),
    );
  },
);

test('is high only above 0.5 on either input', async () => {
  const values = [-1, 0, 0.499, 0.5, 0.501, 1, 2];
  const a = Float32Array.from(values.flatMap((value) => values.map(() => value)));
  const b = Float32Array.from(values.flatMap(() => values));
  const combinations = [...a].map(
    (value, sample) => Number(value > 0.5) + 2 * Number(b[sample]! > 0.5),
  );
  const signals = await render({ a, b });

  expect(signals).toEqual(truthSignals(combinations));
});

test('preserves short triggers and sustained gates across blocks on all six outputs', async () => {
  // One sample before, on and after a 128-sample boundary, a straddling pulse,
  // then a gate held for several blocks. B changes while that gate is held.
  const a = Float32Array.from({ length: 2048 }, (_, sample) =>
    Number(
      [127, 256, 385].includes(sample) ||
        (sample >= 510 && sample < 514) ||
        (sample >= 640 && sample < 1664),
    ),
  );
  const b = Float32Array.from({ length: 2048 }, (_, sample) =>
    Number(sample < 768 || sample >= 1152),
  );
  const combinations = [...a].map((value, sample) => value + 2 * b[sample]!);
  const signals = await render({ a, b });

  expect(signals).toEqual(truthSignals(combinations));
});
