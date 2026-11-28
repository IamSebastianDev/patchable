import { setSampleStore, type Sample, type SampleStore } from '@patchable/nodes/factories';
import { instantiate } from '@patchable/runtime';
import { expect, test } from 'vitest';
import { mkClouds } from '../../src/standard/mk-clouds.js';

const RATE = 48_000;

/** A second of a sine at 200 Hz. */
const tone: Sample = {
  name: 'Tone',
  rate: RATE,
  data: Float32Array.from({ length: RATE }, (_, at) => Math.sin((2 * Math.PI * 200 * at) / RATE)),
};
const store: SampleStore = {
  list: () => [{ id: 'tone', name: 'Tone' }],
  read: async () => tone,
  add: async () => 'new',
  watch: () => () => undefined,
};

// What is told is still on its way to or from the audio thread.
const arrive = () => new Promise((resolve) => setTimeout(resolve, 150));

type Options = {
  readonly settings?: Readonly<Record<string, number>>;
  /** A sound of the library to pick, or else a tone is played in until `until`. */
  readonly picked?: boolean;
  readonly until?: number;
  /** When Freeze goes on, in seconds. */
  readonly freeze?: number;
};

/** A second of the left output, blended all the way to the pieces. */
const heard = async ({ settings = {}, picked = false, until = 1, freeze }: Options = {}) => {
  const context = new OfflineAudioContext(1, RATE, RATE);
  setSampleStore(context, store);
  const module = instantiate(mkClouds, context);
  const set = {
    blend: 1,
    reverb: 0,
    spread: 0,
    density: -0.5,
    size: 0.4,
    position: 0,
    ...settings,
  };
  Object.entries(set).forEach(([control, value]) => module.set(control, value));
  module.connect('out_l', context.destination);
  if (picked) module.choose('screen', 'sample', 'tone');
  if (!picked) {
    const inlet = module.inlet('in_l');
    inlet.occupy();
    const source = new AudioBufferSourceNode(context, {
      buffer: context.createBuffer(1, RATE, RATE),
    });
    source.buffer!.copyToChannel(Float32Array.from(tone.data), 0);
    source.connect(inlet.node);
    source.start();
    source.stop(until);
  }
  await module.ready;
  await arrive();
  const held =
    freeze !== undefined &&
    context.suspend(freeze).then(() => {
      module.set('freeze', 1);
      return context.resume();
    });
  const samples = (await context.startRendering()).getChannelData(0);
  await held;

  const between = (from: number, to: number) => samples.slice(from * RATE, to * RATE);
  const loud = (from: number, to: number) =>
    Math.sqrt(
      between(from, to).reduce((sum, value) => sum + value * value, 0) / ((to - from) * RATE),
    );
  const rises = (from: number, to: number) =>
    between(from, to).filter((value, at, all) => at > 0 && all[at - 1]! < 0 && value >= 0).length /
    (to - from);

  return { loud, rises, module, samples };
};

test('plays pieces of the live input', async () => {
  const { loud } = await heard();

  expect(loud(0.5, 1)).toBeGreaterThan(0.1);
});

test('has no pieces with Density in the middle', async () => {
  const { loud } = await heard({ settings: { density: 0 } });

  expect(loud(0, 1)).toBe(0);
});

test('plays on from what it holds once frozen, and not without', async () => {
  const settings = { size: 0.3, position: 0 };
  const gone = await heard({ settings, until: 0.4 });
  const held = await heard({ settings, until: 0.4, freeze: 0.35 });

  expect(gone.loud(0.7, 1)).toBeLessThan(0.005);
  expect(held.loud(0.7, 1)).toBeGreaterThan(0.1);
});

test('granulates a sound from the library, an octave up when asked', async () => {
  // Long smooth pieces, one at a time, keep the pitch to be heard.
  const settings = { size: 0.75, texture: 1, density: -0.45 };
  const low = await heard({ picked: true, settings });
  const high = await heard({ picked: true, settings: { ...settings, tune: 12 } });

  expect(low.loud(0.2, 1)).toBeGreaterThan(0.1);
  expect(high.rises(0.2, 1) / low.rises(0.2, 1)).toBeGreaterThan(1.7);
});

test('stays within bounds with everything turned up', async () => {
  const { samples } = await heard({
    settings: { density: 1, feedback: 1, reverb: 1, size: 0.6, spread: 1 },
  });

  expect(samples.every((value) => Number.isFinite(value) && Math.abs(value) <= 2)).toBe(true);
});

test('marks its pieces on the drawing of what is live, and offers the library', async () => {
  const { module } = await heard();
  await arrive();
  const wave = module.view('wave');

  expect(wave).toMatchObject({ kind: 'traces', points: 256 });
  expect(wave?.kind === 'traces' ? wave.marks!.length : 0).toBeGreaterThan(1);
  expect(module.view('screen')).toMatchObject({
    kind: 'menu',
    items: [{ options: [{ value: '', label: 'Live input' }, { label: 'Tone' }] }],
  });
});
