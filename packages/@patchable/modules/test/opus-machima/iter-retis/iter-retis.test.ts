import { instantiate } from '@patchable/runtime';
import { expect, test } from 'vitest';
import { iterRetis } from '../../../src/opus-machima/iter-retis/iter-retis.js';

const RATE = 48_000;
const FRAMES = 8192;
const outputs = ['cv1', 'gate1', 'cv2', 'gate2', 'cv3', 'gate3', 'cv4', 'gate4', 'beat', 'loop'];
type Change = readonly [frame: number, values: Readonly<Record<string, number>>];
type Memory = { readonly notes: number[]; readonly enabled: number; readonly draft?: number[] };
type Options = {
  readonly feeds?: Readonly<Record<string, Float32Array>>;
  readonly changes?: readonly Change[];
  readonly memories?: readonly Memory[];
  readonly values?: Readonly<Record<string, number>>;
};

/** All ten outputs, rendered through the module's actual wiring and worklets. */
const render = async ({ feeds = {}, changes = [], memories = [], values = {} }: Options = {}) => {
  const context = new OfflineAudioContext(outputs.length, FRAMES, RATE);
  const module = instantiate(iterRetis, context);
  memories.forEach((memory, index) =>
    module.choose(`voice${index + 1}`, 'keep', JSON.stringify(memory)),
  );
  Object.entries(values).forEach(([id, value]) => module.set(id, value));
  Object.entries(feeds).forEach(([jack, samples]) => {
    const buffer = context.createBuffer(1, FRAMES, RATE);
    buffer.getChannelData(0).set(samples);
    const source = new AudioBufferSourceNode(context, { buffer });
    const inlet = module.inlet(jack);
    inlet.occupy();
    source.connect(inlet.node);
    source.start();
  });
  const merger = new ChannelMergerNode(context, { numberOfInputs: outputs.length });
  outputs.forEach((jack, index) => {
    const outlet = new GainNode(context);
    module.connect(jack, outlet);
    outlet.connect(merger, 0, index);
  });
  merger.connect(context.destination);
  await module.ready;
  const changing = changes.map(([frame, controls]) =>
    context.suspend(frame / RATE).then(async () => {
      Object.entries(controls).forEach(([id, value]) => module.set(id, value));
      await context.resume();
    }),
  );
  const buffer = await context.startRendering();
  await Promise.all(changing);
  // Saved memory and fault messages travel back from the audio thread.
  await new Promise((resolve) => setTimeout(resolve, 50));
  const kept = module.picks();
  const faults = module.faults();
  const samples = Object.fromEntries(
    outputs.map((jack, index) => [jack, buffer.getChannelData(index)]),
  );
  module.dispose();
  expect(faults).toEqual({});
  expect(Object.values(samples).every((channel) => channel.every(Number.isFinite))).toBe(true);
  return { samples, kept };
};

const pulses = (frames: readonly number[], width = 64) =>
  Float32Array.from({ length: FRAMES }, (_, frame) =>
    Number(frames.some((at) => frame >= at && frame < at + width)),
  );
const rises = (samples: Float32Array) =>
  [...samples].flatMap((value, frame) =>
    value > 0.5 && (samples[frame - 1] ?? 0) <= 0.5 ? [frame] : [],
  );
const press = (frame: number, control: string): Change[] => [
  [frame, { [control]: 1 }],
  [frame + 128, { [control]: 0 }],
];
const memory = (note: number, enabled = 65535) => ({
  notes: Array.from({ length: 16 }, () => note),
  enabled,
});

test('starts idle and advances only on a manual Step, with a 10 ms gate', async () => {
  const { samples } = await render({ changes: press(512, 'step') });
  expect(rises(samples['gate1']!)).toEqual([512]);
  expect(samples['gate1']!.slice(512, 992).every((value) => value === 1)).toBe(true);
  expect(samples['gate1']![992]).toBe(0);
  expect(rises(samples['beat']!)).toEqual([512]);
  expect(rises(samples['loop']!)).toEqual([512]);
  expect(samples['cv2']![700]).toBeCloseTo(7 / 12);
  expect(samples['cv3']![700]).toBe(1);
  expect(samples['cv4']![700]).toBeCloseTo(19 / 12);
});

test('ignores manual Step with a patched silent clock', async () => {
  const { samples } = await render({ feeds: { clock: pulses([]) }, changes: press(512, 'step') });
  expect(rises(samples['gate1']!)).toEqual([]);
  expect(rises(samples['beat']!)).toEqual([]);
  expect(rises(samples['loop']!)).toEqual([]);
});

test('plays all sixteen steps, beats on 1/5/9/13 and loops on 1', async () => {
  const ticks = Array.from({ length: 18 }, (_, index) => 256 + index * 384);
  const notes = Array.from({ length: 16 }, (_, index) => index * 3);
  const { samples } = await render({
    feeds: { clock: pulses(ticks) },
    memories: [{ notes, enabled: 65535 }],
  });
  expect(rises(samples['gate1']!)).toEqual(ticks);
  expect(rises(samples['beat']!)).toEqual(ticks.filter((_, index) => index % 4 === 0));
  expect(rises(samples['loop']!)).toEqual([ticks[0], ticks[16]]);
  ticks.forEach((frame, index) =>
    expect(samples['cv1']![frame]).toBeCloseTo(notes[index % 16]! / 12),
  );
});

test('reset wins over a simultaneous clock and the next pulse plays step one', async () => {
  const { samples } = await render({
    feeds: { clock: pulses([256, 640, 1024, 1408]), reset: pulses([1024]) },
  });
  expect(rises(samples['loop']!)).toEqual([256, 1408]);
  expect(samples['gate1']![1024]).toBe(0);
});

test('a rest suppresses its gate and holds the last played pitch', async () => {
  const notes = [12, 24, 36, ...Array.from({ length: 13 }, () => 0)];
  const { samples } = await render({
    feeds: { clock: pulses([256, 640, 1024]) },
    memories: [{ notes, enabled: 5 }],
  });
  expect(rises(samples['gate1']!)).toEqual([256, 1024]);
  expect(samples['cv1']![700]).toBe(1);
  expect(samples['cv1']![1100]).toBe(3);
});

test('toggles pad sixteen only on the chosen channel', async () => {
  const ticks = Array.from({ length: 16 }, (_, index) => 1536 + index * 384);
  const { samples } = await render({
    feeds: { clock: pulses(ticks) },
    memories: [memory(12, 0), memory(24, 0)],
    changes: [...press(256, 'channel'), ...press(640, 'pad16')],
  });
  expect(rises(samples['gate1']!)).toEqual([]);
  expect(rises(samples['gate2']!)).toEqual([ticks[15]]);
  expect(samples['cv2']![ticks[15]!]).toBe(2);
});

test('restores four independent drum patterns from saved channel memory', async () => {
  const ticks = Array.from({ length: 16 }, (_, index) => 256 + index * 384);
  const { samples } = await render({
    feeds: { clock: pulses(ticks) },
    memories: [memory(0, 1281), memory(7, 4112), memory(12, 21845), memory(19, 4369)],
  });
  const patterns = [
    [1, 9, 11],
    [5, 13],
    [1, 3, 5, 7, 9, 11, 13, 15],
    [1, 5, 9, 13],
  ];
  patterns.forEach((steps, channel) => {
    expect(rises(samples[`gate${channel + 1}`]!)).toEqual(steps.map((step) => ticks[step - 1]));
  });
});

test('plays the original notes during Select and commits edits across channels on exit', async () => {
  const { samples, kept } = await render({
    feeds: { reset: pulses([4352]) },
    memories: [memory(0), memory(7)],
    changes: [
      ...press(512, 'step'),
      [1024, { select: 1 }],
      ...press(1152, 'pad1'),
      [1536, { tune: 48 }],
      ...press(2048, 'step'),
      ...press(2304, 'channel'),
      ...press(2560, 'pad2'),
      [2816, { tune: 36 }],
      [3072, { tune: 55 }],
      ...press(3584, 'step'),
      [4096, { select: 0 }],
      ...press(4608, 'step'),
      ...press(5120, 'step'),
    ],
  });
  expect(samples['cv1']![3700]).toBe(0);
  expect(samples['cv2']![3700]).toBeCloseTo(7 / 12);
  expect(samples['cv1']![4200]).toBe(0);
  expect(samples['cv1']![4700]).toBe(1);
  expect(samples['cv2']![5200]).toBeCloseTo(19 / 12);
  const expected = [512, 2048, 3584, 4608, 5120];
  const heard = rises(samples['gate1']!);
  expect(heard).toHaveLength(expected.length);
  // Main-thread button changes can land a sample after the suspended frame.
  expect(
    heard.every((frame, index) => frame >= expected[index]! && frame <= expected[index]! + 1),
  ).toBe(true);
  expect(JSON.parse(kept['voice1.keep']!).notes[0]).toBe(12);
  expect(JSON.parse(kept['voice2.keep']!).notes[1]).toBe(19);
  expect(JSON.parse(kept['voice1.keep']!)).not.toHaveProperty('draft');
});

test('writes the displayed note only on a turn, and selecting a pad preserves its enabled state', async () => {
  const notes = [12, 24, ...Array.from({ length: 14 }, () => 0)];
  const { samples, kept } = await render({
    memories: [{ notes, enabled: 3 }],
    changes: [
      [512, { select: 1 }],
      [1024, { tune: 41 }],
      ...press(1536, 'step'),
      [2048, { tune: 49 }],
      ...press(2560, 'pad2'),
      [2816, { tune: 52 }],
      [3072, { select: 0 }],
      ...press(3584, 'step'),
    ],
  });
  const saved = JSON.parse(kept['voice1.keep']!);
  expect(saved.notes.slice(0, 2)).toEqual([13, 16]);
  expect(saved.enabled).toBe(3);
  expect(samples['cv1']![1600]).toBe(1);
  expect(samples['cv1']![3650]).toBeCloseTo(16 / 12);
});

test('restores a pending draft without playing it until Select is exited', async () => {
  const { samples, kept } = await render({
    values: { select: 1 },
    memories: [{ ...memory(12), draft: Array.from({ length: 16 }, () => 24) }],
    changes: [...press(512, 'step'), [1536, { select: 0 }], ...press(2048, 'step')],
  });
  expect(samples['cv1']![700]).toBe(1);
  expect(samples['cv1']![1700]).toBe(1);
  expect(samples['cv1']![2200]).toBe(2);
  expect(JSON.parse(kept['voice1.keep']!).notes[0]).toBe(24);
});
