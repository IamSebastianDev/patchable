import { expect, test } from 'vitest';
import { createPitchShift } from '../../src/pitch-shift/pitch-shift.factory.js';

const RATE = 48_000;

type Options = {
  readonly semitones: number;
  readonly change?: number;
  readonly cv?: (time: number) => number;
};

const heard = async ({ semitones, change, cv }: Options) => {
  const context = new OfflineAudioContext(2, RATE * 2, RATE);
  const shift = createPitchShift(context, { semitones });
  const oscillator = new OscillatorNode(context, { frequency: 250 });
  shift.inputs['left']!.connect!(oscillator);
  oscillator.start();
  if (cv) {
    const buffer = context.createBuffer(1, RATE * 2, RATE);
    buffer.copyToChannel(
      Float32Array.from({ length: RATE * 2 }, (_, index) => cv(index / RATE)),
      0,
    );
    const source = new AudioBufferSourceNode(context, { buffer });
    shift.inputs['semitones']!.connect!(source);
    source.start();
  }
  const merger = new ChannelMergerNode(context, { numberOfInputs: 2 });
  shift.outputs['outLeft']!.connect(merger, 0, 0);
  shift.outputs['outRight']!.connect(merger, 0, 1);
  merger.connect(context.destination);
  await shift.ready;
  const changed =
    change === undefined
      ? undefined
      : context.suspend(0.6).then(async () => {
          shift.inputs['semitones']!.set!(change);
          await context.resume();
        });
  const buffer = await context.startRendering();
  await changed;
  shift.dispose();
  const samples = buffer.getChannelData(0).subarray(RATE);
  const crossings = samples.reduce(
    (count, sample, index) => count + Number(index > 0 && sample >= 0 && samples[index - 1]! < 0),
    0,
  );
  return { crossings, right: buffer.getChannelData(1) };
};

test.each([-12, 0, 7, 12, 19])(
  'shifts a tone by %s semitones without leaking to the other channel',
  async (semitones) => {
    const rendered = await heard({ semitones });
    expect(Math.abs(rendered.crossings - 250 * 2 ** (semitones / 12))).toBeLessThan(2);
    expect(rendered.right.every((value) => value === 0)).toBe(true);
  },
);

test('changes to a new interval while running', async () => {
  expect((await heard({ semitones: 12, change: -12 })).crossings).toBeCloseTo(125, 0);
});

test('follows continuous CV without keeping the starting interval', async () => {
  const rendered = await heard({
    semitones: 0,
    cv: (time) => Math.min(time * 24, 12) + (time > 0.5 ? Math.sin(time * 2 * Math.PI) * 0.1 : 0),
  });
  expect(Math.abs(rendered.crossings - 500)).toBeLessThan(8);
  expect(rendered.right.every((value) => value === 0)).toBe(true);
});

test('takes the latest interval after changes during a crossfade', async () => {
  const changes = [
    [0, 0],
    [0.2, 12],
    [0.21, -12],
    [0.22, 19],
  ] as const;
  const rendered = await heard({
    semitones: 0,
    cv: (time) => changes.findLast(([at]) => time >= at)![1],
  });
  expect(Math.abs(rendered.crossings - 250 * 2 ** (19 / 12))).toBeLessThan(2);
});
