import { expect, test } from 'vitest';
import { instantiate } from '../../src/module/instantiate.js';

const spec = {
  id: 'Test:runtime',
  creator: 'Test',
  name: 'Detect',
  controls: [
    { id: 'hit', kind: 'button' },
    { id: 'first', kind: 'jack', dir: 'in' },
    { id: 'second', kind: 'jack', dir: 'in', normal: 'first' },
    { id: 'out', kind: 'jack', dir: 'out' },
  ],
  nodes: [
    {
      id: 'dsp',
      type: 'firmware',
      // Which inputs have something, read as the digits of a number.
      code: 'return (patched[0] * 1 + patched[1] * 2 + patched[2] * 4) / 10;',
    },
    { id: 'level', type: 'constantSource' },
  ],
  wires: [
    ['hit', 'dsp.in1'],
    ['first', 'dsp.in1'],
    ['second', 'dsp.in2'],
    ['level.out', 'dsp.in3'],
    ['dsp.out1', 'out'],
  ],
};

/** What the firmware finds patched, with a cable in each of the jacks named. */
const found = async (...plugged: readonly string[]) => {
  const context = new OfflineAudioContext(1, 4800, 48_000);
  const module = instantiate(spec, context);
  plugged.forEach((jack) => module.inlet(jack).occupy());
  module.connect('out', context.destination);
  await module.ready;
  const samples = (await context.startRendering()).getChannelData(0);

  return Math.round(samples.at(-1)! * 10);
};

test('counts a node as patched, and a jack only with a cable in it', async () => {
  expect(await found()).toBe(4);
});

test('counts a jack normalled to one with a cable', async () => {
  expect([await found('first'), await found('second')]).toEqual([7, 6]);
});

test('forgets a cable that is pulled', async () => {
  const context = new OfflineAudioContext(1, 4800, 48_000);
  const module = instantiate(spec, context);
  module.connect('out', context.destination);
  await module.ready;
  module.inlet('first').occupy()();
  // What was told is still on its way to the audio thread.
  await new Promise((resolve) => setTimeout(resolve, 100));
  const samples = (await context.startRendering()).getChannelData(0);

  expect(Math.round(samples.at(-1)! * 10)).toBe(4);
});
