import { expect, test } from 'vitest';
import { instantiate } from '../../src/module/instantiate.js';

const spec = {
  id: 'Test:runtime',
  creator: 'Test',
  name: 'Modes',
  controls: [
    { id: 'mode', kind: 'switch', options: ['saw', 'square', 'noise'], default: 'square' },
    { id: 'out', kind: 'jack', dir: 'out' },
  ],
  nodes: [{ id: 'dsp', type: 'firmware', code: 'return p[0] / 10;' }],
  wires: [
    ['mode', 'dsp.p1'],
    ['dsp.out1', 'out'],
  ],
};

/** What comes out of a module whose firmware gives back where its switch stands. */
const heard = async (turn?: number) => {
  const context = new OfflineAudioContext(1, 256, 48_000);
  const module = instantiate(spec, context);
  if (turn !== undefined) module.set('mode', turn);
  module.connect('out', context.destination);
  await module.ready;
  const samples = (await context.startRendering()).getChannelData(0);

  module.dispose();
  return Math.round(samples.at(-1)! * 10);
};

test('gives a value input the position a switch stands on, from its default', async () => {
  expect([await heard(), await heard(2), await heard(0)]).toEqual([1, 2, 0]);
});
