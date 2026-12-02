import { grain } from '@grainular/grains';
import type { ModuleSpec } from '@patchable/spec';
import { expect, test } from 'vitest';
import { createBench } from '../../src/bench/create-bench.js';

const through: ModuleSpec = {
  creator: 'Test',
  id: 'Test:Through',
  name: 'Through',
  controls: [
    { id: 'in', kind: 'jack', dir: 'in' },
    { id: 'out', kind: 'jack', dir: 'out' },
  ],
  nodes: [{ id: 'amp', type: 'gain' }],
  wires: [
    ['in', 'amp.in'],
    ['amp.out', 'out'],
  ],
};

const bench = () => {
  const context = new OfflineAudioContext(1, 24_000, 48_000);
  const closed: boolean[] = [];
  const made = createBench({
    openAudio: () => ({ context, close: () => void closed.push(true) }),
    volume: grain(1),
    repeat: () => () => undefined,
  });
  const loudest = async () => {
    const samples = (await context.startRendering()).getChannelData(0);
    return samples.reduce((max, sample) => Math.max(max, Math.abs(sample)), 0);
  };

  return { ...made, closed, loudest };
};

const toModule = { from: { module: 'bench', jack: 'sine' }, to: { module: 'draft', jack: 'in' } };
const toOut = { from: { module: 'draft', jack: 'out' }, to: { module: 'bench', jack: 'out' } };

test('plays the module with what is patched from the bench into it and back', async () => {
  const { start, plug, loudest, running } = bench();
  start(through);
  plug(toModule);
  plug(toOut);

  expect(running()).toBe(true);
  expect(await loudest()).toBeGreaterThan(0.8);
});

test('keeps its cables for another run, but drops those that lost their jack', () => {
  const { start, stop, plug, cables, closed } = bench();
  start(through);
  plug(toModule);
  plug(toOut);

  stop();
  expect([closed.length, cables().length]).toEqual([1, 2]);
  start({ ...through, controls: through.controls.slice(1), wires: through.wires.slice(1) });

  expect(cables()).toEqual([toOut]);
});
