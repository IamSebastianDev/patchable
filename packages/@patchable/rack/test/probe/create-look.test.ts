import { expect, test } from 'vitest';
import { createLook } from '../../src/probe/create-look.js';

const RATE = 48_000;

const window = (level: (seconds: number) => number) =>
  Float32Array.from({ length: 8192 }, (_, index) => level(index / RATE));

/** A look at a context whose clock the test moves. */
const looking = () => {
  const clock = { sampleRate: RATE, currentTime: 0 };
  const look = createLook(clock);

  return { clock, look };
};

test('shows a tone as a few cycles, and says its pitch', () => {
  const { look } = looking();
  const reading = look(window((t) => 0.5 * Math.sin(2 * Math.PI * 220 * t)));

  expect(reading).toMatchObject({ kind: 'wave', reach: 1 });
  expect(reading.kind === 'wave' && Math.round(reading.hertz!)).toBe(220);
  expect(reading.kind === 'wave' && reading.peak).toBeCloseTo(0.5, 2);
});

test('keeps the pitch of a tone being swept', () => {
  const { look } = looking();
  // From 100 Hz up by half over the window.
  const swept = window((t) => Math.sin(2 * Math.PI * (100 * t + 150 * t * t)));
  const reading = look(swept);

  expect(reading.kind === 'wave' && reading.hertz).toBeGreaterThan(100);
});

test('gives noise no pitch', () => {
  const { look } = looking();
  // The same noise every time.
  let seed = 1;
  const noise = window(() => ((seed = (seed * 16807) % 2147483647) / 2147483647) * 2 - 1);

  expect(look(noise)).toMatchObject({ kind: 'wave', hertz: undefined });
});

test('follows a steady level over time, and widens the screen for a loud one', () => {
  const { clock, look } = looking();
  look(window(() => 2.5));
  clock.currentTime = 0.1;
  const reading = look(window(() => 2.5));

  expect(reading).toMatchObject({ kind: 'level', value: 2.5, reach: 3 });
  // A tenth of four seconds is a little over three of the 128 columns.
  expect(reading.trace.filled).toBe(4);
  expect(reading.trace.a?.[0]).toBeCloseTo(2.5 / 3);
});
