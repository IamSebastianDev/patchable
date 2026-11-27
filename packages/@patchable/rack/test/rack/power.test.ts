import { oscillator } from '@patchable/modules';
import { expect, test } from 'vitest';
import { offlineRack } from '../fixtures/offline-rack.js';

const plugged = (rack: ReturnType<typeof offlineRack>['rack']) => rack.wired().length;

test('draws what its modules do, all plugged in to begin with', () => {
  const { rack } = offlineRack();

  // An oscillator; and a merger, a gain and the way out.
  expect([rack.load(), plugged(rack)]).toEqual([60, 2]);
});

test('is silent without a supply, and cannot be switched on', async () => {
  const { rack, listen } = offlineRack();
  rack.removeSupply();

  rack.togglePower();

  expect([rack.powered(), rack.load()]).toEqual([false, 0]);
  expect((await listen()).peak).toBe(0);
});

test('plugs a new module in, and trips when that is too much', () => {
  const { rack, closed } = offlineRack();
  rack.togglePower();
  // 60 mA and six oscillators come to 240, within the 260 a small one bears.
  Array.from({ length: 6 }, () => rack.add({ spec: oscillator }));
  expect([rack.load(), rack.powered(), plugged(rack)]).toEqual([240, true, 8]);

  rack.add({ spec: oscillator });

  expect([rack.powered(), rack.tripped(), closed.length]).toEqual([false, true, 1]);
});

test('leaves a module unplugged when the headers are full', () => {
  const { rack } = offlineRack();

  Array.from({ length: 11 }, () => rack.add({ spec: { ...oscillator, nodes: [], wires: [] } }));

  expect([rack.modules().length, plugged(rack)]).toEqual([13, 12]);
});

test('stays tripped until there is less to feed', () => {
  const { rack } = offlineRack();
  const added = Array.from({ length: 7 }, () => rack.add({ spec: oscillator }));

  rack.togglePower();
  expect([rack.powered(), rack.tripped()]).toEqual([false, true]);

  rack.remove(added[0]!);
  rack.togglePower();
  expect([rack.powered(), rack.tripped()]).toEqual([true, false]);
});

test('bears more on a bigger supply', () => {
  const { rack } = offlineRack();
  rack.setSupply('medium');
  rack.togglePower();

  Array.from({ length: 15 }, () => rack.add({ spec: oscillator }));

  expect([rack.load(), rack.powered()]).toEqual([510, true]);
});

test('never puts a module where the supply is', () => {
  const { rack } = offlineRack();
  rack.removeSupply();
  rack.remove('vco');
  rack.remove('out');
  rack.setSupply('small');
  expect(rack.supply()!.at).toEqual({ row: 0, x: 0 });

  rack.add({ spec: oscillator });
  rack.move(rack.modules()[0]!.id, { row: 0, x: 4 });

  expect(rack.modules()[0]!.at()).toEqual({ row: 0, x: 8 });
});
