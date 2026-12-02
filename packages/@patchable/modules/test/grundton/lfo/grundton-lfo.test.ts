import { instantiate } from '@patchable/runtime';
import { expect, test } from 'vitest';
import { grundtonLfo } from '../../../src/grundton/lfo/grundton-lfo.js';

const RATE = 48_000;
/** Long enough that a count of turns is a rate to a tenth of a Hertz. */
const SECONDS = 10;

/** How often an output turns a second, at 10 Hz and with this at CV. */
const turns = async (out: string, cv = 0) => {
  const context = new OfflineAudioContext(1, RATE * SECONDS, RATE);
  const lfo = instantiate(grundtonLfo, context);
  lfo.set('rate', 10);
  const inlet = lfo.inlet('cv');
  inlet.occupy();
  const source = new ConstantSourceNode(context, { offset: cv });
  source.connect(inlet.node);
  source.start();
  lfo.connect(out, context.destination);
  await lfo.ready;
  const samples = (await context.startRendering()).getChannelData(0);

  return (
    samples.filter((value, at) => at > 0 && samples[at - 1]! < 0 && value >= 0).length / SECONDS
  );
};

test('turns its second wave 1.3 times as often', async () => {
  expect(await turns('slow')).toBeCloseTo(10, 0);
  expect(await turns('fast')).toBeCloseTo(13, 0);
});

test('doubles both for each volt at CV', async () => {
  expect(await turns('slow', 1)).toBeCloseTo(20, 0);
  expect(await turns('fast', 1)).toBeCloseTo(26, 0);
});
