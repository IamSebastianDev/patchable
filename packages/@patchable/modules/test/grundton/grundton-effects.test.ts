import { instantiate } from '@patchable/runtime';
import type { ModuleSpec } from '@patchable/spec';
import { expect, test } from 'vitest';
import { grundtonDelay } from '../../src/grundton/delay/grundton-delay.js';
import { grundtonReverb } from '../../src/grundton/reverb/grundton-reverb.js';
import { offline, SAMPLE_RATE } from '../fixtures/offline.js';

/** A second of what an effect makes of a hundredth of a second of 1. */
const blipped = async (spec: ModuleSpec, set: Readonly<Record<string, number>>) => {
  const context = offline();
  const module = instantiate(spec, context);
  Object.entries(set).forEach(([control, value]) => module.set(control, value));
  const inlet = module.inlet('in');
  inlet.occupy();
  const source = new ConstantSourceNode(context, { offset: 1 });
  source.connect(inlet.node);
  source.start();
  source.stop(0.01);
  module.connect('out', context.destination);
  await module.ready;
  const samples = (await context.startRendering()).getChannelData(0);

  return {
    at: (time: number) => samples[Math.round(time * SAMPLE_RATE)]!,
    /** The loudest between two times. */
    peak: (from: number, to: number) =>
      samples
        .subarray(from * SAMPLE_RATE, to * SAMPLE_RATE)
        .reduce((max, sample) => Math.max(max, Math.abs(sample)), 0),
  };
};

test('the delay repeats a sound, each time more quietly', async () => {
  const heard = await blipped(grundtonDelay, { time: 0.2, feedback: 0.5, mix: 1 });

  expect(heard.peak(0, 0.1)).toBeLessThan(0.01);
  expect(heard.peak(0.19, 0.25)).toBeGreaterThan(0.8);
  expect(heard.peak(0.39, 0.46)).toBeGreaterThan(0.3);
  expect(heard.peak(0.39, 0.46)).toBeLessThan(0.7);
});

test('the delay with no mix passes only what comes in', async () => {
  const heard = await blipped(grundtonDelay, { mix: 0 });

  expect(heard.at(0.005)).toBeCloseTo(1, 2);
  expect(heard.peak(0.1, 1)).toBeLessThan(0.01);
});

test('the delay takes its time from the pulses at Sync', async () => {
  const context = offline();
  const delay = instantiate(grundtonDelay, context);
  Object.entries({ time: 0.35, feedback: 0, mix: 1 }).forEach(([knob, value]) =>
    delay.set(knob, value),
  );

  // A pulse every 0.15 seconds, and a blip once a few of them have been counted.
  const feed = (jack: string, from: number, to: number) => {
    const inlet = delay.inlet(jack);
    inlet.occupy();
    const source = new ConstantSourceNode(context, { offset: 1 });
    source.connect(inlet.node);
    source.start(from);
    source.stop(to);
  };
  const pulses = new ConstantSourceNode(context, { offset: 0 });
  [0, 1, 2, 3, 4, 5].forEach((beat) => {
    pulses.offset.setValueAtTime(1, beat * 0.15 + 0.001);
    pulses.offset.setValueAtTime(0, beat * 0.15 + 0.05);
  });
  const sync = delay.inlet('sync');
  sync.occupy();
  pulses.connect(sync.node);
  pulses.start();
  feed('in', 0.5, 0.51);

  delay.connect('out', context.destination);
  await delay.ready;
  const samples = (await context.startRendering()).getChannelData(0);
  const first = samples.findIndex((sample) => Math.abs(sample) > 0.3);

  expect(first / SAMPLE_RATE).toBeCloseTo(0.65, 1);
});

test('the reverb rings differently on each side', async () => {
  const context = offline();
  const room = instantiate(grundtonReverb, context);
  room.set('mix', 1);
  const inlet = room.inlet('in');
  inlet.occupy();
  const source = new ConstantSourceNode(context, { offset: 1 });
  source.connect(inlet.node);
  source.start();
  source.stop(0.01);
  const sides = new ChannelMergerNode(context, { numberOfInputs: 2 });
  ['out', 'out_r'].forEach((jack, side) => {
    const out = new GainNode(context);
    room.connect(jack, out);
    out.connect(sides, 0, side);
  });
  sides.connect(context.destination);
  await room.ready;
  const rendered = await context.startRendering();
  const [left, right] = [rendered.getChannelData(0), rendered.getChannelData(1)];
  const apart = left.reduce((most, value, at) => Math.max(most, Math.abs(value - right[at]!)), 0);

  expect(apart).toBeGreaterThan(0.001);
});

test('the reverb rings on after the sound is over', async () => {
  const heard = await blipped(grundtonReverb, { mix: 1, decay: 2 });

  expect(heard.peak(0.3, 0.5)).toBeGreaterThan(0.001);
});
