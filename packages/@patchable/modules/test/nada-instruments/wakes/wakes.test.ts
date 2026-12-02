import { instantiate } from '@patchable/runtime';
import { expect, test } from 'vitest';
import { wakes } from '../../../src/nada-instruments/wakes/wakes.js';

const RATE = 48_000;

type Options = {
  readonly out?: 'bp2' | 'lp2' | 'lp4' | 'vca';
  readonly settings?: Readonly<Record<string, number>>;
  /** A sine into In. */
  readonly tone?: number;
  /** Steady voltages into jacks. */
  readonly volts?: Readonly<Record<string, number>>;
};

/** The last half of half a second: how loud it is, and how high. */
const heard = async ({ out = 'lp4', settings = {}, tone, volts = {} }: Options = {}) => {
  const context = new OfflineAudioContext(1, RATE / 2, RATE);
  const module = instantiate(wakes, context);
  Object.entries(settings).forEach(([control, value]) => module.set(control, value));

  const feed = (jack: string, source: AudioScheduledSourceNode, level = 1) => {
    const gain = new GainNode(context, { gain: level });
    const inlet = module.inlet(jack);
    inlet.occupy();
    source.connect(gain).connect(inlet.node);
    source.start();
  };
  if (tone) feed('in', new OscillatorNode(context, { frequency: tone }), 0.2);
  Object.entries(volts).forEach(([jack, offset]) =>
    feed(jack, new ConstantSourceNode(context, { offset })),
  );
  module.connect(out, context.destination);
  await module.ready;

  const samples = (await context.startRendering()).getChannelData(0).slice(RATE / 4);
  const peak = Math.max(...samples.map(Math.abs));
  const rises = samples.filter((value, at) => at > 0 && samples[at - 1]! < 0 && value >= 0).length;

  return { peak, hertz: rises * 4 };
};

const at = (freq: number, res = 0) => ({ freq, res });

test('passes what is below the frequency, and cuts what is above more with four poles', async () => {
  const low = await heard({ settings: at(1000), tone: 100 });
  const two = await heard({ out: 'lp2', settings: at(500), tone: 4000 });
  const four = await heard({ settings: at(500), tone: 4000 });

  expect(low.peak).toBeGreaterThan(0.15);
  expect(four.peak).toBeLessThan(two.peak / 4);
});

test('passes what is around the frequency on the band pass', async () => {
  const around = await heard({ out: 'bp2', settings: at(1000), tone: 1000 });
  const below = await heard({ out: 'bp2', settings: at(1000), tone: 50 });

  expect(below.peak).toBeLessThan(around.peak / 4);
});

test('sings at its frequency with the resonance up, an octave higher per volt', async () => {
  const sung = await heard({ settings: at(440, 1) });
  const raised = await heard({ settings: at(440, 1), volts: { freq_cv: 1 } });

  expect(sung.peak).toBeGreaterThan(0.2);
  expect(sung.peak).toBeLessThan(1.5);
  expect(Math.abs(sung.hertz - 440)).toBeLessThan(12);
  expect(Math.abs(raised.hertz - 880)).toBeLessThan(24);
});

test('is quiet without resonance or input', async () => {
  expect((await heard({ settings: at(440) })).peak).toBeLessThan(0.001);
});

test('keeps the amplified output shut until Gain CV opens it', async () => {
  const playing = { out: 'vca', settings: at(2000), tone: 200 } as const;

  expect((await heard(playing)).peak).toBe(0);
  expect((await heard({ ...playing, volts: { gain_cv: 1 } })).peak).toBeGreaterThan(0.15);
});

/** What it sings at with one volt on FM and the FM knob turned so far. */
const sung = async (fm: number) =>
  (await heard({ settings: { ...at(440, 1), fm }, volts: { fm_cv: 1 } })).hertz;

test('moves its frequency by what is on FM, as far and which way the FM knob says', async () => {
  // The knob stands in the middle, where FM does nothing.
  expect(Math.abs((await sung(0)) - 440)).toBeLessThan(12);
  // A fifth of the way is an octave, up one way and down the other.
  expect(Math.abs((await sung(0.2)) - 880)).toBeLessThan(24);
  expect(Math.abs((await sung(-0.2)) - 220)).toBeLessThan(12);
});
