import { expect, test } from 'vitest';
import { listen } from '../fixtures/listen.js';
import { rig } from '../fixtures/rig.js';

// An oscillator is full scale, so the peak at the speakers is the volume.
const silent = { peak: 0, hertz: 0 };
const low = { peak: 0.2, hertz: 220 };
const high = { peak: 0.2, hertz: 880 };

test('is silent with nothing patched', async () => {
  const { context } = rig();

  expect(await listen(context)).toEqual([silent, silent]);
});

test('plays a lone left input on both sides', async () => {
  const { context, left, low: source } = rig();
  left(source);

  expect(await listen(context)).toEqual([low, low]);
});

test('is stereo with both inputs patched', async () => {
  const { context, left, right, low: first, high: second } = rig();
  left(first);
  right(second);

  expect(await listen(context)).toEqual([low, high]);
});

test('plays a lone right input on the right only', async () => {
  const { context, right, high: source } = rig();
  right(source);

  expect(await listen(context)).toEqual([silent, high]);
});

test('returns to mono when the right cable is pulled', async () => {
  const { context, left, right, low: first, high: second } = rig();
  left(first);
  const unpatch = right(second);

  unpatch();
  unpatch();

  expect(await listen(context)).toEqual([low, low]);
});

test('follows its volume knob, within its range', async () => {
  const { context, speakers, left, low: source } = rig();
  left(source);
  speakers.set('volume', 5);

  expect(await listen(context)).toMatchObject([{ peak: 1 }, { peak: 1 }]);
});

test('takes one cable per input, and leaves the first in place', async () => {
  const { context, left, low: first, high: second } = rig();
  left(first);

  expect(() => left(second)).toThrow('already patched');
  expect(await listen(context)).toEqual([low, low]);
});

test('frees the input again when a cable cannot be made', async () => {
  const { context, left, low: source, high: gone } = rig();
  gone.dispose();

  expect(() => left(gone)).toThrow('disposed');
  left(source);
  expect(await listen(context)).toEqual([low, low]);
});
