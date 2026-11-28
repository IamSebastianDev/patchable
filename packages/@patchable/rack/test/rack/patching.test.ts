import { expect, test } from 'vitest';
import { offlineRack } from '../fixtures/offline-rack.js';

const out = { module: 'vco', jack: 'out' };
const left = { module: 'out', jack: 'l' };
const right = { module: 'out', jack: 'r' };

test('replaces the cable of an input instead of stacking on it', () => {
  const { rack } = offlineRack();

  rack.plug({ from: out, to: left });

  expect(rack.cables()).toEqual([{ from: out, to: left }]);
});

test('lets one output feed several inputs', () => {
  const { rack } = offlineRack();

  rack.plug({ from: out, to: right });

  expect(rack.cables()).toHaveLength(2);
});

test('is silent after unplugging while powered', async () => {
  const { rack, listen } = offlineRack();
  rack.togglePower('psu');

  rack.unplug(left);

  expect(await listen()).toMatchObject({ peak: 0 });
});

test('patches while powered', async () => {
  const { rack, listen } = offlineRack();
  rack.unplug(left);
  rack.togglePower('psu');

  rack.plug({ from: out, to: left });

  expect(await listen()).toEqual({ peak: 0.2, hertz: 440 });
});

test('moves a cable between inputs while powered', async () => {
  const { rack, listen } = offlineRack();
  rack.togglePower('psu');

  rack.unplug(left);
  rack.plug({ from: out, to: right });
  rack.plug({ from: out, to: left });
  rack.unplug(right);

  expect(await listen()).toEqual({ peak: 0.2, hertz: 440 });
});

test('starts with the cables patched while it was off', async () => {
  const { rack, listen } = offlineRack();
  rack.unplug(left);

  rack.togglePower('psu');

  expect(await listen()).toMatchObject({ peak: 0 });
});
