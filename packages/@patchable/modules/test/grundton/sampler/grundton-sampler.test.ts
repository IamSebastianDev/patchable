import { setSampleStore, type Sample, type SampleStore } from '@patchable/nodes/factories';
import { instantiate } from '@patchable/runtime';
import { expect, test } from 'vitest';
import { grundtonSampler } from '../../../src/grundton/sampler/grundton-sampler.js';

const RATE = 48_000;

/** A tenth of a second that rises from 0 to nearly 1, so that where it is can be heard. */
const ramp: Sample = {
  name: 'Ramp',
  rate: RATE,
  data: Float32Array.from({ length: RATE / 10 }, (_, at) => at / (RATE / 10)),
};

/** A store of the one ramp, which notes what is added to it. */
const memory = () => {
  const added: Sample[] = [];
  const store: SampleStore = {
    list: () => [{ id: 'ramp', name: 'Ramp' }],
    read: async (id) => (id === 'ramp' ? ramp : added[Number(id)]),
    add: async (sample) => String(added.push(sample) - 1),
    watch: () => () => undefined,
  };

  return { store, added };
};

// What is told is still on its way to or from the audio thread.
const arrive = () => new Promise((resolve) => setTimeout(resolve, 150));

type Options = {
  readonly settings?: Readonly<Record<string, number>>;
  /** Seconds to render, of which the button is down all along. */
  readonly seconds?: number;
};

/** What comes out with the ramp picked and Play held from the start. */
const played = async ({ settings = {}, seconds = 0.2 }: Options = {}) => {
  const context = new OfflineAudioContext(1, Math.round(RATE * seconds), RATE);
  setSampleStore(context, memory().store);
  const module = instantiate(grundtonSampler, context);
  Object.entries(settings).forEach(([control, value]) => module.set(control, value));
  module.connect('out', context.destination);
  module.choose('screen', 'sample', 'ramp');
  await module.ready;
  await arrive();
  module.set('play', 1);
  const samples = (await context.startRendering()).getChannelData(0);
  const at = (time: number) => Math.round(samples[Math.round(time * RATE)]! * 10) / 10;

  return { at, samples };
};

test('plays the sound once, from where it starts', async () => {
  const whole = await played();
  expect([whole.at(0.05), whole.at(0.09), whole.at(0.15)]).toEqual([0.5, 0.9, 0]);

  expect((await played({ settings: { start: 0.5 } })).at(0.01)).toBe(0.6);
});

test('plays it an octave up in half the time', async () => {
  const high = await played({ settings: { tune: 12 } });

  expect([high.at(0.03), high.at(0.07)]).toEqual([0.6, 0]);
});

test('goes round while held in loop, and runs the other way in reverse', async () => {
  expect((await played({ settings: { mode: 1 } })).at(0.15)).toBe(0.5);

  const back = await played({ settings: { mode: 2 } });
  expect([back.at(0.02), back.at(0.08)]).toEqual([0.8, 0.2]);
});

test('records what is on In while Rec is down, and takes it as its sound', async () => {
  const context = new OfflineAudioContext(1, RATE / 2, RATE);
  const { store, added } = memory();
  setSampleStore(context, store);
  const module = instantiate(grundtonSampler, context);
  const inlet = module.inlet('in');
  inlet.occupy();
  const source = new ConstantSourceNode(context, { offset: 0.5 });
  source.connect(inlet.node);
  source.start();
  await module.ready;
  module.set('rec', 1);
  // Rec is let go again part of the way through.
  const paused = context.suspend(0.25).then(() => {
    module.set('rec', 0);
    return context.resume();
  });
  await context.startRendering();
  await paused;
  await arrive();

  expect(added.map(({ name }) => name)).toEqual(['Take 1']);
  expect(Math.round(added[0]!.data.length / (RATE / 4))).toBe(1);
  expect(added[0]!.data.at(100)).toBe(0.5);
  expect(module.picks()).toEqual({ 'screen.sample': '0' });
  expect(module.picks()).toEqual({});
});

test('shows the waveform with its part marked, and the sounds to pick', async () => {
  const context = new OfflineAudioContext(1, RATE / 5, RATE);
  setSampleStore(context, memory().store);
  const module = instantiate(grundtonSampler, context);
  module.set('start', 0.25);
  module.set('length', 0.5);
  module.choose('screen', 'sample', 'ramp');
  await module.ready;
  await arrive();
  await context.startRendering();
  await arrive();

  expect(module.view('wave')).toMatchObject({ kind: 'traces', points: 256, marks: [0.25, 0.75] });
  expect(module.view('screen')).toMatchObject({ kind: 'menu' });
});

test('starts where Start CV stands at the instant it is triggered', async () => {
  const context = new OfflineAudioContext(1, RATE / 5, RATE);
  setSampleStore(context, memory().store);
  const module = instantiate(grundtonSampler, context);
  // Both change together, part of the way into a block of 128, as from a sequencer.
  const at = 1000 / RATE;
  const feed = (jack: string, level: number) => {
    const inlet = module.inlet(jack);
    inlet.occupy();
    const source = new ConstantSourceNode(context, { offset: 0 });
    source.offset.setValueAtTime(level, at);
    source.connect(inlet.node);
    source.start();
  };
  feed('start_cv', 0.5);
  feed('trig', 1);
  module.connect('out', context.destination);
  module.choose('screen', 'sample', 'ramp');
  await module.ready;
  await arrive();
  const samples = (await context.startRendering()).getChannelData(0);

  expect(Math.round(samples[1000 + 480]! * 10) / 10).toBe(0.6);
});
