import { instantiate } from '@patchable/runtime';
import { expect, test } from 'vitest';
import { grundtonBurst } from '../../../src/grundton/burst/grundton-burst.js';

const RATE = 48_000;

type Render = {
  readonly sampleRate?: number;
  readonly frames?: number;
  readonly knobs?: Readonly<Record<string, number>>;
  readonly feeds?: Readonly<Record<string, Float32Array>>;
  readonly change?: { readonly at: number; readonly values: Readonly<Record<string, number>> };
};

/** Both outputs, with exact sample positions rather than UI-time measurements. */
const render = async ({
  sampleRate = RATE,
  frames = sampleRate * 2,
  knobs = {},
  feeds = {},
  change,
}: Render = {}) => {
  const context = new OfflineAudioContext(2, frames, sampleRate);
  const module = instantiate(grundtonBurst, context);
  Object.entries(knobs).forEach(([id, value]) => module.set(id, value));
  Object.entries(feeds).forEach(([jack, samples]) => {
    const buffer = context.createBuffer(1, frames, sampleRate);
    buffer.getChannelData(0).set(samples.subarray(0, frames));
    const source = new AudioBufferSourceNode(context, { buffer });
    const inlet = module.inlet(jack);
    inlet.occupy();
    source.connect(inlet.node);
    source.start();
  });

  const stereo = new ChannelMergerNode(context, { numberOfInputs: 2 });
  ['pulse', 'active'].forEach((jack, channel) => {
    const output = new GainNode(context);
    module.connect(jack, output);
    output.connect(stereo, 0, channel);
  });
  stereo.connect(context.destination);
  await module.ready;
  const suspended = change && context.suspend(change.at / sampleRate);
  const rendering = context.startRendering();
  if (change) {
    await suspended;
    Object.entries(change.values).forEach(([id, value]) => module.set(id, value));
    await context.resume();
  }
  const buffer = await rendering;
  module.dispose();

  return { pulse: buffer.getChannelData(0), active: buffer.getChannelData(1) };
};

/** A one-sample trigger at each given frame, spanning several processing blocks. */
const triggers = (...at: number[]) =>
  Float32Array.from({ length: 16_384 }, (_, frame) => Number(at.includes(frame)));

/** Every transition, including one at the first sample; an idle output has none. */
const edges = (samples: Float32Array) =>
  [...samples].flatMap((value, at) => (value === (samples[at - 1] ?? 0) ? [] : [[at, value]]));

test('starts idle with unpatched inputs', async () => {
  const { pulse, active } = await render();
  expect(edges(pulse)).toEqual([]);
  expect(edges(active)).toEqual([]);
});

test.each([1, 2, 4, 16])(
  'makes exactly %i pulses, counting the first on the trigger sample',
  async (count) => {
    const { pulse, active } = await render({ knobs: { count }, feeds: { trigger: triggers(127) } });
    const expected = Array.from({ length: count }, (_, index) => [
      [127 + index * 4800, 1],
      [607 + index * 4800, 0],
    ]).flat();

    expect(edges(pulse)).toEqual(expected);
    expect(edges(active)).toEqual([
      [127, 1],
      [607 + (count - 1) * 4800, 0],
    ]);
  },
);

test.each([8000, 44_100, 48_000, 96_000])(
  'keeps 16 pulses distinct at 100 Hz and sample rate %i',
  async (sampleRate) => {
    const interval = sampleRate / 100;
    const { pulse, active } = await render({
      sampleRate,
      knobs: { count: 16, rate: 100, width: 0.1 },
      feeds: { trigger: triggers(128) },
    });
    const expected = Array.from({ length: 16 }, (_, index) => [
      [128 + index * interval, 1],
      [127 + (index + 1) * interval, 0],
    ]).flat();

    expect(edges(pulse)).toEqual(expected);
    expect(edges(active)).toEqual([
      [128, 1],
      [127 + 16 * interval, 0],
    ]);
  },
);

test.each([127, 128, 129, 255, 256, 257])(
  'starts immediately at frame %i across block boundaries',
  async (at) => {
    const { pulse, active } = await render({
      knobs: { count: 1, width: 0.001 },
      feeds: { trigger: triggers(at) },
    });
    expect(edges(pulse)).toEqual([
      [at, 1],
      [at + 48, 0],
    ]);
    expect(edges(active)).toEqual(edges(pulse));
  },
);

test('rounds spacing and width to the nearest sample', async () => {
  const { pulse, active } = await render({
    knobs: { count: 2, rate: 7, width: 0.00101 },
    feeds: { trigger: triggers(127) },
  });
  expect(edges(pulse)).toEqual([
    [127, 1],
    [175, 0],
    [6984, 1],
    [7032, 0],
  ]);
  expect(edges(active)).toEqual([
    [127, 1],
    [7032, 0],
  ]);
});

test.each([-1, 0.5, 0.501, 1])(
  'a sustained trigger at %s only fires when above 0.5 and never repeats',
  async (level) => {
    const { pulse, active } = await render({
      knobs: { count: 1 },
      feeds: { trigger: new Float32Array(16_384).fill(level) },
    });
    const expected =
      level > 0.5
        ? [
            [0, 1],
            [480, 0],
          ]
        : [];
    expect(edges(pulse)).toEqual(expected);
    expect(edges(active)).toEqual(expected);
  },
);

test('manual and external triggering produce the same burst, even when held together', async () => {
  const [manual, external, both] = await Promise.all([
    render({ knobs: { hit: 1 } }),
    render({ feeds: { trigger: new Float32Array(16_384).fill(1) } }),
    render({ knobs: { hit: 1 }, feeds: { trigger: new Float32Array(16_384).fill(1) } }),
  ]);
  expect(manual).toEqual(external);
  expect(both).toEqual(external);
});

test('Hit can restart a burst while the external trigger is held high', async () => {
  const { pulse, active } = await render({
    knobs: { count: 2 },
    feeds: { trigger: new Float32Array(16_384).fill(1) },
    change: { at: 1024, values: { hit: 1 } },
  });
  expect(edges(pulse)).toEqual([
    [0, 1],
    [480, 0],
    [1024, 1],
    [1504, 0],
    [5824, 1],
    [6304, 0],
  ]);
  expect(edges(active)).toEqual([
    [0, 1],
    [6304, 0],
  ]);
});

test('retriggering during a gap restarts from pulse one and cancels pending pulses', async () => {
  const { pulse, active } = await render({
    knobs: { count: 3, rate: 100, width: 0.001 },
    feeds: { trigger: triggers(127, 512) },
  });
  expect(edges(pulse)).toEqual([
    [127, 1],
    [175, 0],
    [512, 1],
    [560, 0],
    [992, 1],
    [1040, 0],
    [1472, 1],
    [1520, 0],
  ]);
  expect(edges(active)).toEqual([
    [127, 1],
    [1520, 0],
  ]);
});

test('retriggering during a high pulse restarts its duration without inserting a low sample', async () => {
  const { pulse, active } = await render({
    knobs: { count: 2 },
    feeds: { trigger: triggers(127, 256) },
  });
  expect(edges(pulse)).toEqual([
    [127, 1],
    [736, 0],
    [5056, 1],
    [5536, 0],
  ]);
  expect(edges(active)).toEqual([
    [127, 1],
    [5536, 0],
  ]);
});

test('Reset cuts a high pulse short and clears pending pulses', async () => {
  const { pulse, active } = await render({
    feeds: { trigger: triggers(127), reset: triggers(256) },
  });
  expect(edges(pulse)).toEqual([
    [127, 1],
    [256, 0],
  ]);
  expect(edges(active)).toEqual([
    [127, 1],
    [256, 0],
  ]);
});

test('Reset takes priority over simultaneous external and manual triggers', async () => {
  const { pulse, active } = await render({
    knobs: { hit: 1 },
    feeds: { trigger: triggers(0), reset: new Float32Array(16_384).fill(1) },
  });
  expect(edges(pulse)).toEqual([]);
  expect(edges(active)).toEqual([]);
});

test('edges during held Reset are discarded, and release does not fire a held trigger', async () => {
  const trigger = Float32Array.from({ length: 16_384 }, (_, at) =>
    Number((at >= 128 && at < 400) || at === 512),
  );
  const reset = Float32Array.from({ length: 16_384 }, (_, at) => Number(at < 300));
  const { pulse, active } = await render({
    knobs: { count: 1, width: 0.001 },
    feeds: { trigger, reset },
  });
  expect(edges(pulse)).toEqual([
    [512, 1],
    [560, 0],
  ]);
  expect(edges(active)).toEqual(edges(pulse));
});

test.each([
  [0.49, 4],
  [0.5, 5],
  [-0.51, 3],
  [-100, 1],
  [100, 16],
] as const)('adds Count CV %s, then rounds and clamps to %i pulses', async (cv, count) => {
  const { pulse } = await render({
    knobs: { rate: 100, width: 0.001 },
    feeds: { trigger: triggers(127), count_cv: new Float32Array(16_384).fill(cv) },
  });
  expect(edges(pulse).filter(([, value]) => value === 1)).toHaveLength(count);
});

test.each([
  [-1000, 1],
  [10, 20],
  [1000, 100],
] as const)('adds Rate CV %s Hz, clamping the result to %s Hz', async (cv, rate) => {
  const { pulse } = await render({
    knobs: { count: 2, width: 0.001 },
    feeds: { trigger: triggers(127), rate_cv: new Float32Array(RATE * 2).fill(cv) },
  });
  expect(edges(pulse)).toEqual([
    [127, 1],
    [175, 0],
    [127 + RATE / rate, 1],
    [175 + RATE / rate, 0],
  ]);
});

test('knob changes wait for the next trigger, including pulse width', async () => {
  const { pulse, active } = await render({
    knobs: { count: 2 },
    feeds: { trigger: triggers(127, 10_000) },
    change: { at: 256, values: { count: 1, rate: 100, width: 0.001 } },
  });
  expect(edges(pulse)).toEqual([
    [127, 1],
    [607, 0],
    [4927, 1],
    [5407, 0],
    [10_000, 1],
    [10_048, 0],
  ]);
  expect(edges(active)).toEqual([
    [127, 1],
    [5407, 0],
    [10_000, 1],
    [10_048, 0],
  ]);
});

test('Count and Rate CV changes wait for the next trigger', async () => {
  const count = Float32Array.from({ length: 16_384 }, (_, at) => (at >= 256 ? 2 : 0));
  const rate = Float32Array.from({ length: 16_384 }, (_, at) => (at >= 256 ? 90 : 0));
  const { pulse, active } = await render({
    knobs: { count: 2 },
    feeds: { trigger: triggers(127, 10_000), count_cv: count, rate_cv: rate },
  });
  expect(edges(pulse)).toEqual([
    [127, 1],
    [607, 0],
    [4927, 1],
    [5407, 0],
    [10_000, 1],
    [10_479, 0],
    [10_480, 1],
    [10_959, 0],
    [10_960, 1],
    [11_439, 0],
    [11_440, 1],
    [11_919, 0],
  ]);
  expect(edges(active)).toEqual([
    [127, 1],
    [5407, 0],
    [10_000, 1],
    [11_919, 0],
  ]);
});

test('powering on again restores settings but not an unfinished burst', async () => {
  const context = new OfflineAudioContext(1, 4096, RATE);
  const first = instantiate(grundtonBurst, context);
  first.set('rate', 100);
  first.set('width', 0.001);
  first.set('hit', 1);
  first.connect('pulse', context.destination);
  await first.ready;

  const suspended = context.suspend(128 / RATE);
  const rendering = context.startRendering();
  await suspended;
  first.dispose();
  const next = instantiate(grundtonBurst, context);
  next.set('rate', 100);
  next.set('width', 0.001);
  next.connect('pulse', context.destination);
  await next.ready;
  await context.resume();
  const samples = (await rendering).getChannelData(0);
  next.dispose();

  expect(edges(samples)).toEqual([
    [0, 1],
    [48, 0],
  ]);
});
