import { oscillator, supplies } from '@repository/fixtures';
import { expect, test } from 'vitest';
import { createRack } from '../../src/rack/create-rack.js';
import { strainOf } from '../../src/power/strain-of.js';
import { starter } from '../fixtures/starter.js';
import { offlineRack } from '../fixtures/offline-rack.js';

const [small, medium] = supplies;
type Rack = ReturnType<typeof offlineRack>['rack'];

const unit = (rack: Rack, supply = 'psu') => rack.power()[supply]!;
const headers = (rack: Rack, supply = 'psu') => rack.wired()[supply] ?? [];
const plugged = (rack: Rack, supply = 'psu') => headers(rack, supply).filter(Boolean).length;

/** Three oscillators to a module, one of them heard, and a row of lamps: 30 mA each. */
const heavy = {
  ...oscillator,
  controls: [
    ...oscillator.controls,
    ...Array.from({ length: 13 }, (_, at) => ({ id: `lamp${at}`, kind: 'led' as const })),
  ],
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
  expect([unit(rack).load, plugged(rack)]).toEqual([37, 2]);
});

test('is silent without a supply, and cannot be switched on', async () => {
  const { rack, listen } = offlineRack();
  rack.remove('psu');

  rack.togglePower('psu');

  expect([rack.powered(), rack.power()]).toEqual([false, {}]);
  expect((await listen()).peak).toBe(0);
});

test('is powered again by a supply added later', () => {
  const { rack } = offlineRack();
  rack.remove('psu');

  const added = rack.add({ spec: small });

  expect([unit(rack, added).load, plugged(rack, added)]).toEqual([37, 2]);
});

test('feeds new modules from the supply with the most to spare', () => {
  const { rack } = offlineRack();
  const big = rack.add({ spec: medium });

  const added = rack.add({ spec: oscillator });

  expect(headers(rack, big)).toContain(added);
  expect([plugged(rack), plugged(rack, big)]).toEqual([2, 1]);
});

test('switches each supply for itself, and is on while any is', () => {
  const { rack, closed } = offlineRack();
  const other = rack.add({ spec: small });

  rack.togglePower('psu');
  rack.togglePower(other);
  rack.togglePower('psu');
  expect([unit(rack).powered, unit(rack, other).powered, closed.length]).toEqual([false, true, 0]);

  rack.togglePower(other);
  expect([rack.powered(), closed.length]).toEqual([false, 1]);
});

test('trips the one that is asked for too much, and no other', () => {
  const { rack } = offlineRack();
  const other = rack.add({ spec: small });
  rack.setAutowire(false);
  rack.togglePower('psu');
  rack.togglePower(other);

  addHeavy(rack, 8).forEach((id, header) => rack.connectPower(id, 'psu', header + 2));

  expect([unit(rack).tripped, unit(rack).powered]).toEqual([true, false]);
  expect([unit(rack, other).powered, rack.powered()]).toEqual([true, true]);
});

test('stays tripped until there is less to feed', () => {
  const { rack } = offlineRack();
  const added = addHeavy(rack, 8);

  rack.togglePower('psu');
  expect([unit(rack).powered, unit(rack).tripped]).toEqual([false, true]);

  rack.remove(added[0]!);
  rack.togglePower('psu');
  expect([unit(rack).powered, unit(rack).tripped]).toEqual([true, false]);
});

test('leaves a module unplugged when the headers are full', () => {
  const { rack } = offlineRack();

  Array.from({ length: 11 }, () => rack.add({ spec: oscillator }));

  expect([rack.modules().length, plugged(rack)]).toEqual([14, 12]);
});

test('asks no header for a module with nothing to feed', () => {
  const { rack } = offlineRack();

  const added = rack.add({ spec: { ...oscillator, nodes: [], wires: [] } });
  rack.connectPower(added, 'psu', 5);

  expect([headers(rack).includes(added), plugged(rack)]).toEqual([false, 2]);
});

test('switches off when its supply is taken out', () => {
  const { rack, closed } = offlineRack();
  rack.togglePower('psu');

  rack.remove('psu');

  expect([rack.powered(), closed.length]).toEqual([false, 1]);
});

test('keeps a module in the header its cable was put in', () => {
  const { rack } = offlineRack();

  rack.connectPower('vco', 'psu', 5);

  expect([headers(rack).indexOf('vco'), headers(rack).length]).toEqual([5, 12]);
});

test('reads wiring written when there was one supply', () => {
  const { rack } = offlineRack();

  rack.replace({ ...rack.patch(), wired: ['', 'out'] });

  expect(headers(rack).slice(0, 2)).toEqual(['', 'out']);
});

test('leaves cables to you while it does not wire itself', () => {
  const { rack } = offlineRack();
  rack.setAutowire(false);
  rack.disconnectPower('vco');

  const added = rack.add({ spec: oscillator });
  expect([headers(rack).includes('vco'), headers(rack).includes(added)]).toEqual([false, false]);

  rack.setAutowire(true);
  expect([headers(rack).includes('vco'), headers(rack).includes(added)]).toEqual([true, true]);
});

test('strains from over capacity up to where it trips', () => {
  const strains = [150, 200, 230, 260, 400].map((load) => strainOf({ load, capacity: 200 }));

  expect(strains.map((strain) => Math.round(strain * 100) / 100)).toEqual([0, 0, 0.5, 1, 1]);
});

test('browns out only while powered and over capacity', () => {
  const { rack } = offlineRack();
  // 247 mA on a supply of 200.
  addHeavy(rack, 7);
  expect(unit(rack).brownout).toBe(0);

  rack.togglePower('psu');
  expect(unit(rack).brownout).toBeCloseTo(47 / 60);

  rack.remove(rack.modules().at(-1)!.id);
  expect(unit(rack).brownout).toBeCloseTo(17 / 60);
});

test('sounds flat while browning out', async () => {
  const { rack, listen } = offlineRack();
  addHeavy(rack, 7);

  rack.togglePower('psu');

  expect((await listen()).hertz).toBeLessThan(440);
});

test('switches every supply on with one switch, and then all off', () => {
  const { rack } = offlineRack();

  rack.toggleAll();
  expect(rack.powered()).toBe(true);
  rack.toggleAll();

  expect(rack.powered()).toBe(false);
});

const settled = () => new Promise((resolve) => setTimeout(resolve, 800));

test('records while powered, and ends the take with the sound', async () => {
  const files: Blob[] = [];
  const context = new OfflineAudioContext(2, 4800, 48_000);
  const rack = createRack({
    patch: starter,
    openAudio: () => ({ context, close: () => undefined }),
    onRecorded: (file) => files.push(file),
  });

  rack.toggleRecording();
  expect(rack.recording()).toBe(false);
  rack.toggleAll();
  rack.toggleRecording();
  expect(rack.recording()).toBe(true);
  // Long enough for the recorder to be loaded, and later for its blocks to arrive:
  // an offline context renders faster than either.
  await settled();
  await context.startRendering();
  await settled();
  rack.toggleAll();

  expect([rack.recording(), files.map(({ type }) => type)]).toEqual([false, ['audio/wav']]);
});
