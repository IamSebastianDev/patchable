import { expect, test } from 'vitest';
import { offlineRack } from '../fixtures/offline-rack.js';

test('holds the defaults of every knob before any audio exists', () => {
  const { rack } = offlineRack();
  const values = rack
    .modules()
    .map(({ values: grains }) => Object.entries(grains).map(([id, value]) => [id, value()]));

  expect(values).toEqual([[['tune', 440]], [['volume', 0.2]], [['power', 0]]]);
  expect(rack.powered()).toBe(false);
});

test('plays its patch once powered', async () => {
  const { rack, listen } = offlineRack();
  rack.togglePower('psu');

  expect(rack.powered()).toBe(true);
  expect(await listen()).toEqual({ peak: 0.2, hertz: 440 });
});

test('starts the audio from values turned while off, and follows later turns', async () => {
  const { rack, listen } = offlineRack();
  const [vco, out] = rack.modules();

  vco?.values['tune']?.set(220);
  rack.togglePower('psu');
  out?.values['volume']?.set(0.5);

  expect(await listen()).toEqual({ peak: 0.5, hertz: 220 });
});

test('closes the audio at power off and keeps its values', async () => {
  const { rack, closed, listen } = offlineRack();
  rack.togglePower('psu');
  rack.modules()[0]?.values['tune']?.set(100);
  rack.togglePower('psu');

  expect(rack.powered()).toBe(false);
  expect(closed).toHaveLength(1);
  expect(rack.modules()[0]?.values['tune']?.()).toBe(100);
  expect(await listen()).toMatchObject({ peak: 0 });
});

test('has slit screws until others are fitted', () => {
  const { rack } = offlineRack();
  expect(rack.screws()).toBe('slit');

  rack.setScrews('knurled');

  expect(rack.screws()).toBe('knurled');
});
