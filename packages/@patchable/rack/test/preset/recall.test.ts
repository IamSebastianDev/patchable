import { oscillator, supplies } from '@repository/fixtures';
import { expect, test } from 'vitest';
import { recallValues } from '../../src/preset/recall-values.js';
import { offlineRack } from '../fixtures/offline-rack.js';

test('fits older settings to current controls, filling added controls from defaults', () => {
  const spec = {
    ...oscillator,
    controls: [
      ...oscillator.controls,
      { id: 'slide', kind: 'slider' as const, min: 0, max: 1, default: 0.5 },
      { id: 'wave', kind: 'switch' as const, options: ['sine', 'square'] },
      { id: 'hold', kind: 'button' as const, mode: 'toggle' as const },
      { id: 'strike', kind: 'button' as const },
    ],
  };
  expect(
    recallValues({ spec, kept: { tune: 99999, wave: -2, hold: 1, strike: 1, removed: 42 } }),
  ).toEqual({
    tune: 2000,
    slide: 0.5,
    wave: 0,
    hold: 1,
  });
  expect(recallValues({ spec, kept: { slide: -1, wave: 0.7, hold: 0 } })).toEqual({
    tune: 440,
    slide: 0,
    wave: 1,
    hold: 0,
  });
  expect(recallValues({ spec: supplies[0], kept: { power: 1 } })).toEqual({});
});

test('recalls only one instance, preserving its audio, cables, choices and placement', async () => {
  const { rack, listen, closed } = offlineRack();
  const module = rack.modules()[0]!;
  const { tune } = module.values;
  module.choices.set({ 'screen.sample': 'my-sound' });
  const before = rack.patch();
  const copy = rack.duplicate(module.id)!;
  rack.togglePower('psu');

  rack.recallPreset(module.id, { tune: 880 });

  expect(rack.modules()[0]).toBe(module);
  expect(module.values['tune']).toBe(tune);
  expect(module.choices()).toEqual({ 'screen.sample': 'my-sound' });
  expect(module.at()).toEqual(before.modules[0]!.at);
  expect(rack.cables()).toEqual(before.cables);
  expect(rack.modules().find(({ id }) => id === copy)!.values['tune']!()).toBe(440);
  expect(closed).toEqual([]);
  expect(await listen()).toEqual({ peak: 0.2, hertz: 880 });
});

test('isolates recall from the knob adjustments immediately before and after it', () => {
  const { rack } = offlineRack();
  const tune = rack.modules()[0]!.values['tune']!;
  tune.set(330);
  rack.recallPreset('vco', { tune: 880 });
  tune.set(660);

  rack.undo();
  expect(tune()).toBe(880);
  rack.undo();
  expect(tune()).toBe(330);
  rack.undo();
  expect(tune()).toBe(440);
  rack.redo();
  rack.redo();
  expect(tune()).toBe(880);
});
