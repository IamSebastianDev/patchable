import { oscillator, output } from '@repository/fixtures';
import { expect, test } from 'vitest';
import { offlineRack } from '../fixtures/offline-rack.js';

const ids = (rack: ReturnType<typeof offlineRack>['rack']) => rack.modules().map(({ id }) => id);

test('plays a module added while powered, once it is patched', async () => {
  const { rack, listen } = offlineRack();
  rack.togglePower('psu');
  const id = rack.add({ spec: oscillator, values: { tune: 880 } });

  rack.plug({ from: { module: id, jack: 'out' }, to: { module: 'out', jack: 'l' } });

  expect(await listen()).toEqual({ peak: 0.2, hertz: 880 });
});

test('takes a module out with its cables, and falls silent', async () => {
  const { rack, listen } = offlineRack();
  rack.togglePower('psu');

  rack.remove('vco');

  expect(ids(rack)).toEqual(['out', 'psu']);
  expect(rack.cables()).toEqual([]);
  expect((await listen()).peak).toBe(0);
});

test('writes itself out with where its knobs stand', () => {
  const { rack } = offlineRack();
  rack.modules()[0]!.values['tune']!.set(330);

  const { modules, cables, screws } = rack.patch();

  expect(modules.map(({ id, values }) => [id, values])).toEqual([
    ['vco', { tune: 330 }],
    ['out', { volume: 0.2 }],
    ['psu', { power: 0 }],
  ]);
  expect([cables.length, screws]).toEqual([1, 'slit']);
});

test('keeps knobs and the cables that still fit when a module is revised', () => {
  const { rack } = offlineRack();
  const id = rack.add({ spec: oscillator, source: 'mine' });
  rack.plug({ from: { module: id, jack: 'out' }, to: { module: 'out', jack: 'r' } });
  rack.modules().at(-1)!.values['tune']!.set(330);

  rack.revise({ source: 'mine', spec: { ...oscillator, name: 'Renamed' } });
  expect(rack.modules().at(-1)!.spec.name).toBe('Renamed');
  expect(rack.modules().at(-1)!.values['tune']!()).toBe(330);
  expect(rack.cables()).toHaveLength(2);

  // Without its output jack there is nowhere for that cable to start.
  rack.revise({ source: 'mine', spec: { ...output, name: 'Another' } });
  expect(rack.cables()).toHaveLength(1);
});
