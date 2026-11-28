import { oscillator, supplies } from '@patchable/modules';
import { supplyIn } from '@patchable/spec';
import { expect, test } from 'vitest';
import { offlineRack } from '../fixtures/offline-rack.js';
import { strainOf } from '../../src/power/strain-of.js';

const [small, medium] = supplies;
type Rack = ReturnType<typeof offlineRack>['rack'];

const plugged = (rack: Rack) => rack.wired().filter(Boolean).length;
/** Three oscillators to a module, one of them heard: 30 mA each. */
const heavy = {
  ...oscillator,
  nodes: [
    ...oscillator.nodes,
    { id: 'second', type: 'oscillator' },
    { id: 'third', type: 'oscillator' },
  ],
};
const addHeavy = (rack: Rack, count: number) =>
  Array.from({ length: count }, () => rack.add({ spec: heavy }));

test('draws what its modules do, all plugged in to begin with', () => {
  const { rack } = offlineRack();

  // An oscillator; and a merger, a gain and the way out. The supply takes none.
  expect([rack.load(), plugged(rack)]).toEqual([40, 2]);
});

test('is silent without a supply, and cannot be switched on', async () => {
  const { rack, listen } = offlineRack();
  rack.remove('psu');

  rack.togglePower();

  expect([rack.powered(), rack.load()]).toEqual([false, 0]);
  expect((await listen()).peak).toBe(0);
});

test('is powered again by a supply added later', () => {
  const { rack } = offlineRack();
  rack.remove('psu');

  rack.add({ spec: small });

  expect([rack.load(), plugged(rack)]).toEqual([40, 2]);
});

test('has one supply, which another takes the place of', () => {
  const { rack } = offlineRack();

  rack.add({ spec: medium });

  const units = rack.modules().filter(({ spec }) => supplyIn(spec));
  expect(units.map(({ spec, at }) => [spec.name, at()])).toEqual([['Supply M', { row: 1, x: 0 }]]);
});

test('plugs a new module in, and trips when that is too much', () => {
  const { rack, closed } = offlineRack();
  rack.togglePower();
  // 40 mA and seven heavy modules come to 250, within the 260 a small one bears.
  addHeavy(rack, 7);
  expect([rack.load(), rack.powered(), plugged(rack)]).toEqual([250, true, 9]);

  addHeavy(rack, 1);

  expect([rack.powered(), rack.tripped(), closed.length]).toEqual([false, true, 1]);
});

test('leaves a module unplugged when the headers are full', () => {
  const { rack } = offlineRack();

  Array.from({ length: 11 }, () => rack.add({ spec: oscillator }));

  expect([rack.modules().length, plugged(rack)]).toEqual([14, 12]);
});

test('stays tripped until there is less to feed', () => {
  const { rack } = offlineRack();
  const added = addHeavy(rack, 8);

  rack.togglePower();
  expect([rack.powered(), rack.tripped()]).toEqual([false, true]);

  rack.remove(added[0]!);
  rack.togglePower();
  expect([rack.powered(), rack.tripped()]).toEqual([true, false]);
});

test('bears more on a bigger supply', () => {
  const { rack } = offlineRack();
  rack.add({ spec: medium });
  rack.togglePower();

  addHeavy(rack, 15);

  expect([rack.load(), rack.powered()]).toEqual([490, true]);
});

test('switches off when its supply is taken out', () => {
  const { rack, closed } = offlineRack();
  rack.togglePower();

  rack.remove('psu');

  expect([rack.powered(), closed.length]).toEqual([false, 1]);
});

test('strains from over capacity up to where it trips', () => {
  const strains = [150, 200, 230, 260, 400].map((load) => strainOf({ load, capacity: 200 }));

  expect(strains.map((strain) => Math.round(strain * 100) / 100)).toEqual([0, 0, 0.5, 1, 1]);
});

test('browns out only while powered and over capacity', () => {
  const { rack } = offlineRack();
  // 250 mA on a supply of 200.
  addHeavy(rack, 7);
  expect(rack.brownout()).toBe(0);

  rack.togglePower();
  expect(rack.brownout()).toBeCloseTo(5 / 6);

  rack.remove(rack.modules().at(-1)!.id);
  expect(rack.brownout()).toBeCloseTo(1 / 3);
});

test('sounds flat while browning out', async () => {
  const { rack, listen } = offlineRack();
  addHeavy(rack, 7);

  rack.togglePower();

  expect((await listen()).hertz).toBeLessThan(440);
});

test('keeps a module in the header its cable was put in', () => {
  const { rack } = offlineRack();

  rack.connectPower('vco', 5);

  expect([rack.wired().indexOf('vco'), rack.wired().length]).toEqual([5, 12]);
  expect(rack.patch().wired?.[5]).toBe('vco');
});

test('pulls whatever was in a header that is taken', () => {
  const { rack } = offlineRack();
  const header = rack.wired().indexOf('out');

  rack.connectPower('vco', header);

  expect([rack.wired().indexOf('vco'), rack.wired().includes('out')]).toEqual([header, false]);
  expect(rack.load()).toBe(10);
});

test('leaves cables to you while it does not wire itself', () => {
  const { rack } = offlineRack();
  rack.setAutowire(false);
  rack.disconnectPower('vco');

  const added = rack.add({ spec: oscillator });
  expect([rack.wired().includes('vco'), rack.wired().includes(added)]).toEqual([false, false]);

  rack.setAutowire(true);
  expect([rack.wired().includes('vco'), rack.wired().includes(added)]).toEqual([true, true]);
});

test('asks no header for a module with nothing to feed', () => {
  const { rack } = offlineRack();

  const added = rack.add({ spec: { ...oscillator, nodes: [], wires: [] } });
  rack.connectPower(added, 5);

  expect([rack.wired().includes(added), plugged(rack)]).toEqual([false, 2]);
});
