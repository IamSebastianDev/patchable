import { supplies } from '@repository/fixtures';
import type { ModuleSpec } from '@patchable/spec';
import { expect, test } from 'vitest';
import { createRack } from '../../src/rack/create-rack.js';

/** A tone out of a jack. */
const tone: ModuleSpec = {
  creator: 'Test',
  id: 'Test:Tone',
  name: 'Tone',
  controls: [{ id: 'out', kind: 'jack', dir: 'out' }],
  nodes: [{ id: 'osc', type: 'oscillator' }],
  wires: [['osc.out', 'out']],
};

test('reads a probed jack while powered, and nothing once let go', async () => {
  const context = new OfflineAudioContext(1, 8192, 48_000);
  const ticks = new Set<() => void>();

  const rack = createRack({
    patch: {
      modules: [
        { id: 'one', spec: tone },
        { id: 'psu', spec: supplies[0] },
      ],
      cables: [],
    },
    openAudio: () => ({ context, close: () => undefined }),
    repeat: (tick) => {
      ticks.add(tick);
      return () => void ticks.delete(tick);
    },
  });

  rack.togglePower('psu');
  const idle = ticks.size;
  const frame = () => ticks.forEach((tick) => tick());
  rack.probe({ module: 'one', jack: 'out' });
  // The first frame starts listening, which has to be before there is a sound.
  frame();
  await context.startRendering();
  frame();

  expect(rack.reading()).toMatchObject({ kind: 'wave' });

  rack.probe();
  expect([rack.reading(), ticks.size]).toEqual([undefined, idle]);
});
