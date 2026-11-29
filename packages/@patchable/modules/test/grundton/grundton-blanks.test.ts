import { instantiate } from '@patchable/runtime';
import { expect, test } from 'vitest';
import { grundtonBlanks } from '../../src/grundton/grundton-blanks.js';

const RATE = 8000;

/** How lit the two lamps are after so many seconds. */
const lamps = async (seconds: number) => {
  const context = new OfflineAudioContext(1, RATE * seconds, RATE);
  const blank = instantiate(grundtonBlanks[0]!, context);
  await blank.ready;
  await context.startRendering();

  return ['lamp_left', 'lamp_right'].map((lamp) => blank.level(lamp));
};

test('comes in four widths', () => {
  expect(grundtonBlanks.map(({ hp }) => hp)).toEqual([2, 4, 6, 8]);
});

test('moves its light from one side to the other, a quarter turn at a time', async () => {
  // A turn takes twelve seconds: left is full after three, right after nine.
  const [early, late] = [await lamps(3), await lamps(9)];

  expect(early[0]).toBeGreaterThan(0.95);
  expect(early[1]).toBeLessThan(0.1);
  expect(late[0]).toBeLessThan(0.1);
  expect(late[1]).toBeGreaterThan(0.95);
});
