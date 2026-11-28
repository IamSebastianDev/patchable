import { instantiate } from '@patchable/runtime';
import { expect, test } from 'vitest';
import { mkRipples } from '../../src/standard/mk-ripples.js';

const RATE = 48_000;

type Options = {
  readonly out?: 'hp' | 'bp' | 'lp';
  readonly settings?: Readonly<Record<string, number>>;
  /** A sine into In 2, which is the clean one. */
  readonly tone?: number;
  /** Steady voltages into jacks. */
  readonly volts?: Readonly<Record<string, number>>;
};

/** The last half of half a second: how loud it is, and how high. */
const heard = async ({ out = 'lp', settings = {}, tone, volts = {} }: Options = {}) => {
  const context = new OfflineAudioContext(1, RATE / 2, RATE);
  const module = instantiate(mkRipples, context);
  Object.entries(settings).forEach(([control, value]) => module.set(control, value));

  const feed = (jack: string, source: AudioScheduledSourceNode, level = 1) => {
    const gain = new GainNode(context, { gain: level });
    const inlet = module.inlet(jack);
    inlet.occupy();
    source.connect(gain).connect(inlet.node);
    source.start();
  };
  if (tone) feed('in2', new OscillatorNode(context, { frequency: tone }), 0.2);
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

const at = (frequency: number, reso = 0) => ({ frequency, reso, slope: 1 });

test('passes what is below the frequency low, and what is above it high', async () => {
  const low = await heard({ settings: at(1000), tone: 100 });
  const cut = await heard({ settings: at(1000), tone: 8000 });
  const high = await heard({ out: 'hp', settings: at(1000), tone: 8000 });

  expect(low.peak).toBeGreaterThan(0.15);
  expect(cut.peak).toBeLessThan(0.005);
  expect(high.peak).toBeGreaterThan(0.1);
});

test('cuts more steeply with four poles than with two', async () => {
  const two = await heard({ settings: { ...at(500), slope: 0 }, tone: 4000 });
  const four = await heard({ settings: at(500), tone: 4000 });

  expect(four.peak).toBeLessThan(two.peak / 4);
});

test('sings at its frequency with the resonance up, an octave higher per volt', async () => {
  const sung = await heard({ settings: at(440, 1) });
  const raised = await heard({ settings: at(440, 1), volts: { voct: 1 } });

  expect(sung.peak).toBeGreaterThan(0.2);
  expect(sung.peak).toBeLessThan(1.5);
  expect(Math.abs(sung.hertz - 440)).toBeLessThan(12);
  expect(Math.abs(raised.hertz - 880)).toBeLessThan(24);
});

test('is quiet without resonance or input', async () => {
  expect((await heard({ settings: at(440) })).peak).toBeLessThan(0.001);
});

test('closes the low pass, and only it, with nothing on a patched Level', async () => {
  const closed = { settings: at(1000), tone: 1000, volts: { level: 0 } };

  expect((await heard(closed)).peak).toBe(0);
  expect((await heard({ ...closed, out: 'bp' })).peak).toBeGreaterThan(0.02);
});
