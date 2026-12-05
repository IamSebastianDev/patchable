import { expect, test } from 'vitest';
import { matsu } from '../../../src/kirie/matsu/matsu.js';
import { renderModule } from '../../fixtures/render-module.js';

/** Two seconds, a bar at 120 beats per minute. */
const LENGTH = 96000;
const settings = { tempo: 120, swing: 0, run: 1 };

type Options = {
  readonly reset?: Float32Array;
  readonly values?: Readonly<Record<string, number>>;
};

const renderMatsu = async ({ reset, values }: Options) => {
  const heard = await renderModule({
    spec: matsu,
    length: LENGTH,
    values: { ...settings, ...values },
    inputs: reset && { reset },
    outputs: ['one', 'double', 'quarter'],
  });

  return { one: heard('one'), double: heard('double'), quarter: heard('quarter') };
};

/** The samples at which pulses start. */
const starts = (samples: Float32Array) =>
  [...samples.keys()].filter(
    (frame) => samples[frame]! > 0.5 && (frame === 0 || samples[frame - 1]! <= 0.5),
  );

test('counts sixteenths, twice as many and one to the beat', async () => {
  const { one, double, quarter } = await renderMatsu({});

  expect(starts(quarter)).toHaveLength(4);
  expect(starts(one)).toHaveLength(16);
  expect(starts(double)).toHaveLength(32);
});

test('swing holds back every second sixteenth and leaves the beat', async () => {
  const straight = await renderMatsu({});
  const swung = await renderMatsu({ values: { swing: 1 } });
  const [first, second, third] = starts(swung.one);
  const [plainFirst, plainSecond, plainThird] = starts(straight.one);

  expect(first).toBe(plainFirst);
  expect(second!).toBeGreaterThan(plainSecond!);
  expect(Math.abs(third! - plainThird!)).toBeLessThanOrEqual(1);
  expect(starts(swung.quarter)).toEqual(starts(straight.quarter));
});

test('is silent while not running', async () => {
  const { one, double, quarter } = await renderMatsu({ values: { run: 0 } });

  expect([one, double, quarter].flatMap(starts)).toEqual([]);
});

test('starts the bar over at a pulse on Reset', async () => {
  // Part way into the first beat, between two sixteenths.
  const reset = Float32Array.from({ length: LENGTH }, (_, frame) =>
    frame >= 9000 && frame < 9100 ? 1 : 0,
  );
  const { one, quarter } = await renderMatsu({ reset });

  expect(starts(one)).toContain(9001);
  expect(starts(quarter)).toContain(9001);
});
