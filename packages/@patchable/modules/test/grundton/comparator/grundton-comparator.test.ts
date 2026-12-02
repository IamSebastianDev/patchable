import { instantiate } from '@patchable/runtime';
import { expect, test } from 'vitest';
import { grundtonComparator } from '../../../src/grundton/comparator/grundton-comparator.js';
import { SAMPLE_RATE } from '../../fixtures/offline.js';

type Render = {
  readonly threshold?: number;
  readonly signal?: Float32Array;
  readonly cv?: Float32Array;
};

/** The two gates rendered separately, including their first and last samples. */
const render = async ({ threshold, signal, cv }: Render = {}) => {
  const length = signal?.length ?? cv?.length ?? 1024;
  const context = new OfflineAudioContext(2, length, SAMPLE_RATE);
  const module = instantiate(grundtonComparator, context);
  if (threshold !== undefined) module.set('threshold', threshold);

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
  feed('in', signal);
  feed('cv', cv);

  const channels = new ChannelMergerNode(context, { numberOfInputs: 2 });
  ['gate', 'inverse'].forEach((jack, channel) => {
    const output = new GainNode(context);
    module.connect(jack, output);
    output.connect(channels, 0, channel);
  });
  channels.connect(context.destination);
  await module.ready;
  const buffer = await context.startRendering();
  const gate = [...buffer.getChannelData(0)];
  const inverse = [...buffer.getChannelData(1)];
  module.dispose();

  return { gate, inverse };
};

test('starts low at the default zero threshold with both inputs unpatched', async () => {
  const { gate, inverse } = await render();
  expect(new Set(gate)).toEqual(new Set([0]));
  expect(new Set(inverse)).toEqual(new Set([1]));
});

test.each([-1, -0.5, 0, 0.5, 1])(
  'compares strictly around threshold %s with additive CV',
  async (threshold) => {
    const offsets = [-2, -0.25, 0, 0.25, 2];
    const deltas = [-1, -(2 ** -20), 0, 2 ** -20, 1];
    const signal = Float32Array.from(
      offsets.flatMap((cv) => deltas.map((delta) => threshold + cv + delta)),
    );
    const cv = Float32Array.from(offsets.flatMap((value) => deltas.map(() => value)));
    const { gate, inverse } = await render({ threshold, signal, cv });
    const expected = offsets.flatMap(() => [0, 0, 0, 1, 1]);

    expect(gate).toEqual(expected);
    expect(inverse).toEqual(expected.map((value) => 1 - value));
  },
);

test.each([-1, 0, 1])('an unpatched signal is zero when Threshold is %s', async (threshold) => {
  const { gate, inverse } = await render({ threshold });
  expect(new Set(gate)).toEqual(new Set([Number(threshold < 0)]));
  expect(new Set(inverse)).toEqual(new Set([Number(threshold >= 0)]));
});

test('unpatched threshold CV contributes zero', async () => {
  const signal = Float32Array.from([-1, -0.5, 0, 0.5, 1]);
  const { gate, inverse } = await render({ threshold: 0.5, signal });
  expect(gate).toEqual([0, 0, 0, 0, 1]);
  expect(inverse).toEqual([1, 1, 1, 1, 0]);
});

test.each([
  [1, 1, 1.5, 0],
  [-1, -1, -1.5, 1],
] as const)(
  'does not clamp Threshold %s plus CV %s to the knob range',
  async (threshold, offset, level, expected) => {
    const signal = new Float32Array(1024).fill(level);
    const cv = new Float32Array(1024).fill(offset);
    const { gate, inverse } = await render({ threshold, signal, cv });

    expect(new Set(gate)).toEqual(new Set([expected]));
    expect(new Set(inverse)).toEqual(new Set([1 - expected]));
  },
);

test('detects one-sample crossings and moving thresholds across processing blocks', async () => {
  const signal = Float32Array.from({ length: 1024 }, (_, at) =>
    Number([127, 128, 257, 383, 512].includes(at)),
  );
  // CV crosses a held signal by one sample too, and includes exact equality.
  const cv = Float32Array.from({ length: 1024 }, (_, at) => (at >= 640 && at < 896 ? -0.5 : 0));
  const { gate, inverse } = await render({ signal, cv });
  const expected = [...signal].map((value, at) => Number(value > cv[at]!));

  expect(gate).toEqual(expected);
  expect(inverse).toEqual(expected.map((value) => 1 - value));
});

test.each([
  [-0.5, 2 / 3],
  [0, 1 / 2],
  [0.5, 1 / 3],
] as const)(
  'shapes audio into pulses with the expected duty cycle at Threshold %s',
  async (threshold, duty) => {
    const signal = Float32Array.from({ length: SAMPLE_RATE }, (_, at) =>
      Math.sin((2 * Math.PI * 100 * at) / SAMPLE_RATE),
    );
    const { gate, inverse } = await render({ threshold, signal });

    expect(gate.reduce((sum, value) => sum + value, 0) / gate.length).toBeCloseTo(duty, 2);
    expect(inverse).toEqual(gate.map((value) => 1 - value));
  },
);

test('a fresh powered instance compares current inputs with the restored threshold', async () => {
  const context = new OfflineAudioContext(1, 1024, SAMPLE_RATE);
  const source = new ConstantSourceNode(context, { offset: 0.5 });
  source.start();
  const connect = (module: ReturnType<typeof instantiate>) => {
    module.set('threshold', 0.25);
    const inlet = module.inlet('in');
    inlet.occupy();
    source.connect(inlet.node);
    module.connect('gate', context.destination);
  };
  const first = instantiate(grundtonComparator, context);
  connect(first);
  await first.ready;

  const suspended = context.suspend(256 / SAMPLE_RATE);
  const rendering = context.startRendering();
  await suspended;
  first.dispose();
  source.offset.value = 0;
  const next = instantiate(grundtonComparator, context);
  connect(next);
  await next.ready;
  await context.resume();
  const samples = (await rendering).getChannelData(0);
  next.dispose();

  expect(new Set(samples.subarray(0, 256))).toEqual(new Set([1]));
  expect(new Set(samples.subarray(256))).toEqual(new Set([0]));
});
