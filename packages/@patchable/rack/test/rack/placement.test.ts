import { oscillator } from '@repository/fixtures';
import { expect, test } from 'vitest';
import { offlineRack } from '../fixtures/offline-rack.js';

const places = (rack: ReturnType<typeof offlineRack>['rack']) =>
  rack.modules().map(({ at }) => [at().row, at().x]);

test('places modules without a place side by side', () => {
  const { rack } = offlineRack();

  expect(places(rack)).toEqual([
    [0, 0],
    [0, 6],
    [1, 0],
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
  rack.remove('psu');
  rack.resize({ hp: 12, rows: 2 });
  rack.resize({ hp: 12, rows: 1 });

  rack.add({ spec: oscillator });

  expect(places(rack).at(-1)).toEqual([1, 0]);
  expect(rack.size().rows).toBe(2);
});

test('puts a module where it is asked for, if there is room there', () => {
  const { rack } = offlineRack();
  const at = (id: string) =>
    rack
      .modules()
      .find((module) => module.id === id)!
      .at();
  rack.resize({ hp: 80, rows: 3 });

  const there = rack.add({ spec: oscillator, at: { row: 2, x: 40 } });
  // Just short of that one, so it moves over to the left to cover the place.
  const beside = rack.add({ spec: oscillator, at: { row: 2, x: 38 } });
  // On top of it, so it goes to the first room instead.
  const taken = rack.add({ spec: oscillator, at: { row: 2, x: 42 } });

  expect(at(there)).toEqual({ row: 2, x: 40 });
  expect(at(beside).x + (oscillator.hp ?? 0)).toBeLessThanOrEqual(40);
  expect(at(taken)).not.toEqual({ row: 2, x: 42 });
});

test('gives one cable a colour of its own, and the rest the usual one', () => {
  const { rack } = offlineRack();
  const [cable] = rack.cables();

  rack.setCableColor('moss');
  rack.recolor(cable!, 'teal');

  expect([rack.cableColor(), rack.cables()[0]!.color]).toEqual(['moss', 'teal']);
  expect(rack.patch().cables[0]!.color).toBe('teal');
});

test('gives one cable an opacity of its own, and takes it away again', () => {
  const { rack } = offlineRack();
  rack.setCableOpacity(0.4);

  rack.dim(rack.cables()[0]!, 0.9);
  expect([rack.patch().cableOpacity, rack.patch().cables[0]!.opacity]).toEqual([0.4, 0.9]);
  rack.dim(rack.cables()[0]!);

  expect(rack.cables()[0]).not.toHaveProperty('opacity');
});

const tiny = { ...oscillator, name: 'Tiny', height: '1u' as const };

test('keeps 1U modules to utility rows, and full ones out of them', () => {
  const { rack } = offlineRack();
  const at = (id: string) =>
    rack
      .modules()
      .find((module) => module.id === id)!
      .at();
  rack.resize({ hp: 84, rows: 3 });
  rack.setRowUtility(2, true);

  const small = rack.add({ spec: tiny, at: { row: 2, x: 0 } });
  const full = rack.add({ spec: oscillator, at: { row: 2, x: 20 } });
  rack.move(small, { row: 0, x: 40 });

  expect(at(small)).toEqual({ row: 2, x: 0 });
  expect(at(full).row).not.toBe(2);
  expect(rack.size().utility).toEqual([2]);
});

test('adds a utility row for a 1U module without one', () => {
  const { rack } = offlineRack();
  const { rows } = rack.size();

  rack.add({ spec: tiny });

  expect(rack.size()).toEqual({ hp: 84, rows: rows + 1, utility: [rows] });
});

test('takes out what is in a row that is converted, with its cables', () => {
  const { rack } = offlineRack();
  const inRow = () => rack.modules().filter(({ at }) => at().row === 0);
  expect(inRow().length).toBeGreaterThan(0);

  rack.setRowUtility(0, true);

  expect(inRow()).toEqual([]);
  expect(rack.cables()).toEqual([]);
  expect(rack.size().utility).toEqual([0]);
});
