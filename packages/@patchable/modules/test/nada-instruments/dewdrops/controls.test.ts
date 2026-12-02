import { expect, test } from 'vitest';
import { seedCode } from '../../../src/nada-instruments/dewdrops/seed-code.js';
import { modulationCode } from '../../../src/nada-instruments/dewdrops/modulation-code.js';
import { firmware } from '../../fixtures/firmware.js';

const duration = (size: number) => {
  const modulation = firmware({ code: modulationCode, values: [0, size, 0.5] });
  modulation.tick();
  return modulation.out[1]!;
};

test('density has a silent center, regular left side, and clock divisions', () => {
  const clock = firmware({ code: seedCode, values: [0, 1], rate: 1000 });
  const run = (samples: number) =>
    Array.from({ length: samples }, () => {
      clock.tick();
      return clock.out[0]!;
    }).reduce((sum, value) => sum + value, 0);
  expect(run(1000)).toBe(0);
  clock.p[0] = -1;
  expect(run(1000)).toBeGreaterThan(125);
  clock.p[0] = -0.5;
  clock.patched[0] = true;
  const hits = Array.from({ length: 16 }, () => {
    clock.inputs[0] = 0;
    clock.tick();
    clock.inputs[0] = 1;
    clock.tick();
    return clock.out[0];
  });
  expect(hits.filter(Boolean)).toHaveLength(2);
});

test('gated grains stop at gate release and the center still gives one grain', () => {
  const clock = firmware({ code: seedCode, values: [0, 0] });
  clock.inputs[0] = 1;
  clock.tick();
  expect(clock.out[0]).toBe(1);
  clock.tick();
  expect(clock.out[0]).toBe(0);
  clock.inputs[0] = 0;
  clock.p[0] = -1;
  for (let n = 0; n < 1000; n += 1) {
    clock.tick();
    expect(clock.out[0]).toBe(0);
  }
});

test('samples grain CV on onset and gives pitch CV one octave per unit', () => {
  const modulation = firmware({ code: modulationCode, values: [0, 0.45, 0.5, 0, 1, 0, 0, 1] });
  modulation.patched[1] = true;
  modulation.patched[4] = true;
  modulation.inputs[1] = 0.2;
  modulation.inputs[4] = 1;
  modulation.tick();
  expect(modulation.out).toEqual([0.2, 0.03, 0.5, 1]);
  modulation.inputs[1] = 0.8;
  modulation.tick();
  expect(modulation.out[0]).toBe(0.2);
  modulation.inputs[0] = 1;
  modulation.tick();
  expect(modulation.out[0]).toBe(0.8);
});

test('size covers reversed grains, 30 ms, four seconds, and continuous delay', () => {
  expect(duration(0)).toBeCloseTo(-4);
  expect(duration(0.45)).toBeCloseTo(0.03);
  expect(duration(0.998)).toBeGreaterThan(3.9);
  expect(duration(1)).toBe(0);
});

test('unpatched attenurandomizers spread internally but positive patched ones scale CV', () => {
  const modulation = firmware({ code: modulationCode, values: [0.5, 0.45, 0.5, 0, 0.4] });
  const times = Array.from({ length: 200 }, () => {
    modulation.inputs[0] = 0;
    modulation.tick();
    modulation.inputs[0] = 1;
    modulation.tick();
    return modulation.out[0]!;
  });
  expect(Math.max(...times) - Math.min(...times)).toBeGreaterThan(0.5);
  modulation.patched[1] = true;
  modulation.inputs[1] = 0.5;
  modulation.inputs[0] = 0;
  modulation.tick();
  modulation.inputs[0] = 1;
  modulation.tick();
  expect(modulation.out[0]).toBeCloseTo(0.7);
});

test('wavetable pitch CV tracks octaves even with the pitch amount at noon', () => {
  const modulation = firmware({ code: modulationCode, values: [0, 0.6, 0.5], rate: 1000 });
  modulation.patched[4] = true;
  modulation.inputs[4] = 1;
  for (let n = 0; n < 10001; n += 1) modulation.tick();
  modulation.inputs[0] = 1;
  modulation.tick();
  expect(modulation.out[3]).toBe(1);
});

test('two Seed taps set delay tempo, and turning density after relatching releases it', () => {
  const clock = firmware({ code: seedCode, values: [-0.5, 1], rate: 1000 });
  clock.inputs[2] = 1;
  clock.tick();
  clock.inputs[2] = 0;
  for (let n = 0; n < 499; n += 1) clock.tick();
  clock.inputs[2] = 1;
  clock.tick();
  expect(clock.out[1]).toBeCloseTo(0.5 / 4);
  for (let n = 0; n < 3999; n += 1) clock.tick();
  clock.inputs[2] = 0;
  clock.p[0] = 0;
  clock.tick();
  expect(clock.out[1]).toBe(32);
});

test('Seed holds and the Seed/Freeze chord restore latching without another panel control', () => {
  const clock = firmware({ code: seedCode, values: [-0.5, 1], rate: 1000 });
  clock.tick();
  expect(clock.keep['latched']).toBe(true);
  clock.inputs[2] = 1;
  clock.tick();
  expect(clock.keep['latched']).toBe(false);
  for (let n = 0; n < 3999; n += 1) clock.tick();
  expect(clock.keep['latched']).toBe(true);
  clock.inputs[2] = 0;
  clock.tick();
  clock.inputs[2] = 1;
  clock.tick();
  expect(clock.keep['latched']).toBe(false);
  clock.inputs[3] = 1;
  clock.tick();
  expect(clock.keep['latched']).toBe(true);
});
