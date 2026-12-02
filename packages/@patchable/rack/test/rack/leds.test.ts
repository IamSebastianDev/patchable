import { supplies } from '@repository/fixtures';
import type { ModuleSpec } from '@patchable/spec';
import { expect, test } from 'vitest';
import { createRack } from '../../src/rack/create-rack.js';

/** A tone into a lamp. */
const blinker: ModuleSpec = {
  creator: 'Test',
  id: 'Test:Blinker',
  name: 'Blinker',
  controls: [{ id: 'lamp', kind: 'led' }],
  nodes: [{ id: 'osc', type: 'oscillator' }],
  wires: [['osc.out', 'lamp']],
};

/** A rack rendering offline, whose frames the test steps through. */
const blinking = () => {
  const context = new OfflineAudioContext(1, 4096, 48_000);
  let tick: (() => void) | undefined;

  const rack = createRack({
    patch: {
      modules: [
        { id: 'one', spec: blinker },
        { id: 'psu', spec: supplies[0] },
      ],
      cables: [],
    },
    openAudio: () => ({ context, close: () => undefined }),
    repeat: (next) => {
      tick = next;
      return () => (tick = undefined);
    },
  });
  const lamp = rack.modules()[0]!.levels['lamp']!;

  return { rack, context, lamp, frame: () => tick?.(), running: () => tick !== undefined };
};

test('lights an LED from its signal while powered, and puts it out after', async () => {
  const { rack, context, lamp, frame, running } = blinking();
  expect(lamp()).toBe(0);

  rack.togglePower('psu');
  await context.startRendering();
  frame();
  expect(lamp()).toBeGreaterThan(0.9);

  rack.togglePower('psu');
  expect([lamp(), running()]).toEqual([0, false]);
});
