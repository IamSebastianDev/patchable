import { expect, test } from 'vitest';
import { textureCode } from '../../../src/nada-instruments/dewdrops/texture-code.js';
import { firmware } from '../../fixtures/firmware.js';

test.each([0, 1, 2, 3])('quality %i holds the documented mono and stereo duration', (quality) => {
  for (const stereo of [false, true]) {
    const rate = 1000;
    const seconds = [8, 16, 20, 32][quality]! / (stereo ? 2 : 1);
    const audio = firmware({ code: textureCode, values: [0, quality, 32], rate });
    audio.patched[0] = true;
    audio.patched[1] = stereo;
    // Zero duration is a permanent delay head; zero Shape leaves repeats unaltered.
    let first = -1;
    for (let n = 0; n < (seconds + 1.1) * rate; n += 1) {
      audio.inputs[0] = n >= rate && n < rate + 5 ? 0.5 : 0;
      audio.inputs[1] = audio.inputs[0]!;
      audio.tick();
      if (first < 0 && Math.abs(audio.out[0]!) > 0.01) first = n / rate;
      expect(audio.out.every(Number.isFinite)).toBe(true);
    }
    expect(first).toBeCloseTo(seconds + 1, 1);
  }
});

const slope = (duration: number) => {
  const audio = firmware({ code: textureCode, rate: 8000 });
  audio.patched[0] = true;
  audio.inputs[4] = 0.01;
  audio.inputs[5] = duration;
  for (let n = 0; n < 1600; n += 1) {
    audio.inputs[0] = n / 8000;
    audio.tick();
  }
  audio.inputs[3] = 1;
  audio.inputs[2] = 1;
  audio.tick();
  audio.inputs[2] = 0;
  const samples = Array.from({ length: 500 }, () => {
    audio.tick();
    return audio.out[0]!;
  });
  return samples[400]! - samples[100]!;
};

test('signed durations actually read recorded audio in opposite directions', () => {
  expect(slope(0.1)).toBeGreaterThan(0.03);
  expect(slope(-0.1)).toBeLessThan(-0.03);
});

test('the unpatched oscillator waits ten seconds and its root pitch does not double', () => {
  const rate = 8000;
  const audio = firmware({ code: textureCode, values: [0, 0, 0, 0, 0, 0, 12], rate });
  audio.inputs[5] = 0.1;
  for (let n = 0; n < rate * 10 - 1; n += 1) audio.tick();
  expect(audio.out[2]).toBe(0);
  let crossings = 0;
  let previous = 0;
  for (let n = 0; n < rate; n += 1) {
    audio.tick();
    const now = audio.out[2]!;
    if (previous < 0 && now >= 0) crossings += 1;
    previous = now;
  }
  expect(crossings).toBeGreaterThan(260);
  expect(crossings).toBeLessThan(263);
});

test('switching back from delay waits for new grains instead of reviving old heads', () => {
  const audio = firmware({ code: textureCode, values: [0, 0, 0.1], rate: 1000 });
  audio.patched[0] = true;
  audio.inputs[0] = 0.5;
  audio.inputs[4] = 0.05;
  audio.inputs[5] = 4;
  for (let n = 0; n < 1000; n += 1) audio.tick();
  audio.inputs[3] = 1;
  audio.inputs[2] = 1;
  audio.tick();
  audio.inputs[2] = 0;
  for (let n = 0; n < 100; n += 1) audio.tick();
  expect(audio.out[0]).toBeGreaterThan(0.1);
  audio.inputs[5] = 0;
  audio.tick();
  audio.inputs[5] = 4;
  audio.tick();
  expect(audio.out[0]).toBe(0);
});
