import { grain } from '@grainular/grains';
import { oscillator } from '@repository/fixtures';
import { expect, test } from 'vitest';
import { mountRack } from '../fixtures/mount-rack.js';

test('swaps for a rack that uses an id for a module without the jack of an old cable', async () => {
  const { jack, modules, cables } = mountRack();
  await expect.poll(() => jack('vco', 'out')).toBeTruthy();
  const other = {
    ...oscillator,
    controls: oscillator.controls.filter(({ kind }) => kind !== 'jack'),
    wires: oscillator.wires.filter(([, to]) => to !== 'out'),
  };

  // As a patch is swapped: the cables go first, their drawing a moment later.
  cables.set([]);
  modules.set([]);

  expect(() =>
    modules.set(
      ['vco', 'out'].map((id) => ({
        id,
        spec: other,
        at: grain({ row: 0, x: id === 'vco' ? 0 : 6 }),
        values: { tune: grain(440) },
        levels: {},
      })),
    ),
  ).not.toThrow();
});
