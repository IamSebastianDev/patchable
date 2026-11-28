import { oscillator } from '@patchable/modules';
import { expect, test } from 'vitest';
import { offlineRack } from '../fixtures/offline-rack.js';

const still = () => new Promise((resolve) => setTimeout(resolve, 10));

test('undoes and redoes, keeping the modules that stay', async () => {
  const { rack } = offlineRack();
  const [first] = rack.modules();

  rack.add({ spec: oscillator });
  await still();
  rack.modules()[0]!.values['tune']!.set(330);
  await still();

  rack.undo();
  expect([rack.modules().length, rack.modules()[0]!.values['tune']!()]).toEqual([4, 440]);
  rack.undo();
  expect([rack.modules().length, rack.modules()[0] === first]).toEqual([3, true]);
  rack.redo();
  expect([rack.modules().length, rack.canRedo()]).toEqual([4, true]);
});

test('brings back a removed module with its cables', async () => {
  const { rack } = offlineRack();
  rack.remove('vco');
  await still();

  rack.undo();

  expect([rack.modules().map(({ id }) => id), rack.cables()]).toEqual([
    expect.arrayContaining(['vco']),
    [expect.objectContaining({ from: { module: 'vco', jack: 'out' } })],
  ]);
});

test('duplicates with knobs, resets them, and pulls every cable', () => {
  const { rack } = offlineRack();
  rack.modules()[0]!.values['tune']!.set(330);

  const copy = rack.duplicate('vco');
  const values = () => rack.modules().find(({ id }) => id === copy)!.values['tune']!();
  expect([values(), rack.duplicate('psu')]).toEqual([330, undefined]);

  rack.reset(copy);
  expect([values(), rack.modules()[0]!.values['tune']!()]).toEqual([440, 330]);
  rack.reset();
  expect(rack.modules()[0]!.values['tune']!()).toBe(440);

  rack.unpatch();
  expect(rack.cables()).toEqual([]);
});
