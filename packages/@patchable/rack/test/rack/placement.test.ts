import { oscillator } from '@patchable/modules';
import { expect, test } from 'vitest';
import { offlineRack } from '../fixtures/offline-rack.js';

const places = (rack: ReturnType<typeof offlineRack>['rack']) =>
  rack.modules().map(({ at }) => [at().row, at().x]);

test('places modules without a place side by side', () => {
  const { rack } = offlineRack();

  expect(places(rack)).toEqual([
    [0, 0],
    [0, 6],
  ]);
  expect(rack.size()).toEqual({ hp: 84, rows: 2 });
});

test('moves a module anywhere there is room, and nowhere else', () => {
  const { rack } = offlineRack();

  rack.move('vco', { row: 1, x: 40 });
  expect(places(rack)[0]).toEqual([1, 40]);

  rack.move('vco', { row: 0, x: 8 });
  rack.move('vco', { row: 0, x: 80 });
  rack.move('vco', { row: 2, x: 0 });
  expect(places(rack)[0]).toEqual([1, 40]);
});

test('resizes no smaller than what holds the modules', () => {
  const { rack } = offlineRack();
  rack.move('vco', { row: 1, x: 20 });

  rack.resize({ hp: 4, rows: 1 });

  expect(rack.size()).toEqual({ hp: 26, rows: 2 });
});

test('fills gaps first, and adds a row when the case is full', () => {
  const { rack } = offlineRack();
  rack.resize({ hp: 12, rows: 2 });
  rack.resize({ hp: 12, rows: 1 });

  rack.add({ spec: oscillator });

  expect(places(rack).at(-1)).toEqual([1, 0]);
  expect(rack.size().rows).toBe(2);
});

test('gives one cable a look of its own, and the rest the default', () => {
  const { rack } = offlineRack();
  const [cable] = rack.cables();

  rack.setLook({ material: 'braided' });
  rack.restyle(cable!, { color: 'teal' });

  expect(rack.look()).toEqual({ material: 'braided', color: 'rust' });
  expect(rack.cables()[0]!.look).toEqual({ color: 'teal' });
  expect(rack.patch().cables[0]!.look).toEqual({ color: 'teal' });
});
