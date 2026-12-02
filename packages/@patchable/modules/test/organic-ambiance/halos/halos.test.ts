import { expect, test } from 'vitest';
import { renderHalos } from '../../fixtures/render-halos.js';

const difference = (a: Float32Array, b: Float32Array) =>
  a.reduce((most, value, index) => Math.max(most, Math.abs(value - b[index]!)), 0);

test('passes dry stereo unchanged and normals an unpatched right input', async () => {
  const stereo = await renderHalos({
    seconds: 0.5,
    settings: { mix: 0 },
    right: (t) => Math.sin(2 * Math.PI * 375 * t) * 0.2,
  });
  expect(difference(stereo.channels.out_l, stereo.dry)).toBeLessThan(0.000001);
  expect(difference(stereo.channels.out_r, stereo.dryRight)).toBeLessThan(0.000001);
  const mono = await renderHalos({ seconds: 0.5, settings: { mix: 0 } });
  expect(difference(mono.channels.out_l, mono.channels.out_r)).toBe(0);
  expect(mono.faults).toEqual({});
});

test.each([0, 1, 2, 3])('mode %s makes a stereo tail after its pre-delay', async (mode) => {
  const heard = await renderHalos({ settings: { mode, mix: 1, pre_delay: 0.1 } });
  expect(heard.rms('out_l', 0, 0.15)).toBeLessThan(0.000001);
  expect(heard.rms('out_l', 0.3, 1)).toBeGreaterThan(0.0001);
  expect(heard.rms('out_r', 0.3, 1)).toBeGreaterThan(0.0001);
  expect(difference(heard.channels.out_l, heard.channels.out_r)).toBeGreaterThan(0.001);
  expect(heard.faults).toEqual({});
});

test('has four different reflection patterns at the same size and decay', async () => {
  const modes = await Promise.all(
    [0, 1, 2, 3].map(
      async (mode) =>
        (await renderHalos({ seconds: 1, settings: { mode, mix: 1 } })).channels.out_l,
    ),
  );
  for (let index = 1; index < modes.length; index++)
    expect(difference(modes[0]!, modes[index]!)).toBeGreaterThan(0.005);
});

test('keeps Send independent of Mix and Width and collapses only the wet field', async () => {
  const dry = await renderHalos({ seconds: 1, settings: { mix: 0, width: 0 } });
  const wet = await renderHalos({ seconds: 1, settings: { mix: 1, width: 0 } });
  expect(difference(dry.channels.send_l, wet.channels.send_l)).toBeLessThan(0.000001);
  expect(difference(wet.channels.out_l, wet.channels.out_r)).toBeLessThan(0.000001);
  expect(wet.rms('send_l', 0.3)).toBeGreaterThan(0.0001);
});

test('Drift and Envelope run independently and do not modulate the sound until patched', async () => {
  const slow = await renderHalos({ settings: { mix: 1, rate: 0.003 } });
  const fast = await renderHalos({ settings: { mix: 1, rate: 2 } });
  expect(difference(slow.channels.out_l, fast.channels.out_l)).toBe(0);
  expect(difference(slow.channels.drift, fast.channels.drift)).toBeGreaterThan(0.5);
  expect(fast.channels.drift.every((value) => Math.abs(value) <= 1)).toBe(true);
  expect(fast.rms('envelope', 0.05, 0.2)).toBeGreaterThan(0.1);
  expect(fast.rms('envelope', 2, 3)).toBeLessThan(fast.rms('envelope', 0.2, 1));
});

test('Mix CV adds a quarter per unit', async () => {
  const cv = await renderHalos({ seconds: 1, settings: { mix: 0 }, cv: { mix_cv: 1 } });
  const knob = await renderHalos({ seconds: 1, settings: { mix: 0.25 } });
  expect(difference(cv.channels.out_l, knob.channels.out_l)).toBeLessThan(0.00001);
});

test.each([0, 1, 2, 3])('shimmer changes the wet tail in mode %s', async (mode) => {
  const [plain, pitched] = await Promise.all([
    renderHalos({ seconds: 2, settings: { mix: 1, mode } }),
    renderHalos({ seconds: 2, settings: { mix: 1, mode, shimmer: 0.6 } }),
  ]);
  expect(difference(plain.channels.out_l, pitched.channels.out_l)).toBeGreaterThan(0.001);
  expect(pitched.faults).toEqual({});
});

test('Freeze holds a tail and Clear empties it while still frozen', async () => {
  const ordinary = await renderHalos({ settings: { mix: 1, decay: 0.3 } });
  const held = await renderHalos({
    settings: { mix: 1, decay: 0.3 },
    later: [[0.25, 'freeze', 1]],
  });
  expect(held.rms('out_l', 2)).toBeGreaterThan(ordinary.rms('out_l', 2) * 20);
  const cleared = await renderHalos({
    settings: { mix: 1, shimmer: 0.5 },
    later: [
      [0.25, 'freeze', 1],
      [0.6, 'clear', 1],
      [0.62, 'clear', 0],
    ],
  });
  expect(cleared.rms('out_l', 1)).toBe(0);
});

test('a frozen tail keeps its energy for thirty seconds', async () => {
  const heard = await renderHalos({
    seconds: 33,
    settings: { mix: 1, shimmer: 0.4 },
    later: [[0.4, 'freeze', 1]],
  });
  const ratio = heard.rms('out_l', 30, 33) / heard.rms('out_l', 1, 4);
  expect(Math.abs(20 * Math.log10(ratio))).toBeLessThan(1);
}, 30_000);

test('a saved Freeze starts empty, and a negative gate cannot release a latched pad', async () => {
  const empty = await renderHalos({ settings: { mix: 1, freeze: 1 } });
  expect(empty.rms('out_l', 0)).toBe(0);
  const held = await renderHalos({
    settings: { mix: 1, decay: 0.3 },
    cv: { freeze_gate: -1 },
    later: [[0.25, 'freeze', 1]],
  });
  expect(held.rms('out_l', 2)).toBeGreaterThan(0.0001);
});

test.each([false, true])('stays bounded in an actual %s crossed external loop', async (crossed) => {
  const heard = await renderHalos({
    seconds: 4,
    settings: { mix: 1, decay: 60, size: 4, shimmer: 1, regen: 1 },
    input: (t) => (t < 2 ? Math.sin(t * 2 * Math.PI * 250) : 0),
    links: [
      ['send_l', crossed ? 'return_r' : 'return_l'],
      ['send_r', crossed ? 'return_l' : 'return_r'],
    ],
  });
  expect(heard.rms('out_l', 1)).toBeGreaterThan(0.001);
  expect(
    heard.channels.out_l.every((value) => Number.isFinite(value) && Math.abs(value) <= 2),
  ).toBe(true);
  expect(
    heard.channels.out_r.every((value) => Number.isFinite(value) && Math.abs(value) <= 2),
  ).toBe(true);
  expect(heard.faults).toEqual({});
});

test.each([44_100, 96_000])('renders a finite tail at %s Hz', async (rate) => {
  const heard = await renderHalos({ seconds: 2, rate, settings: { mix: 1, shimmer: 0.3 } });
  expect(heard.rms('out_l', 0.3)).toBeGreaterThan(0.0001);
  expect(heard.channels.out_l.every(Number.isFinite)).toBe(true);
});

test.each([
  ['size', 'size_cv', 0.5, 1],
  ['decay', 'decay_cv', 2, 4],
  ['tone', 'tone_cv', 3000, 6000],
] as const)('%s CV doubles the setting for one unit', async (control, jack, base, doubled) => {
  const [cv, knob] = await Promise.all([
    renderHalos({ settings: { mix: 1, [control]: base }, cv: { [jack]: 1 } }),
    renderHalos({ settings: { mix: 1, [control]: doubled } }),
  ]);
  expect(difference(cv.channels.out_l, knob.channels.out_l)).toBeLessThan(0.00001);
});

test('changing mode preserves a frozen field and releases into the new space', async () => {
  const [held, changed] = await Promise.all([
    renderHalos({
      settings: { mix: 1 },
      later: [
        [0.25, 'freeze', 1],
        [1, 'freeze', 0],
      ],
    }),
    renderHalos({
      settings: { mix: 1 },
      later: [
        [0.25, 'freeze', 1],
        [0.5, 'mode', 3],
        [1, 'freeze', 0],
      ],
    }),
  ]);
  expect(
    difference(
      held.channels.out_l.subarray(0.5 * held.rate, held.rate),
      changed.channels.out_l.subarray(0.5 * changed.rate, changed.rate),
    ),
  ).toBeLessThan(0.00001);
  expect(changed.rms('out_l', 1.1, 2)).toBeGreaterThan(0.0001);
  expect(
    difference(
      held.channels.out_l.subarray(1.25 * held.rate),
      changed.channels.out_l.subarray(1.25 * changed.rate),
    ),
  ).toBeGreaterThan(0.001);
  expect(changed.channels.out_l.every(Number.isFinite)).toBe(true);
});

test('an explicit Drift to Tone cable changes the tail', async () => {
  const [plain, patched] = await Promise.all([
    renderHalos({ settings: { mix: 1, tone: 1000, rate: 1 } }),
    renderHalos({ settings: { mix: 1, tone: 1000, rate: 1 }, links: [['drift', 'tone_cv']] }),
  ]);
  expect(difference(plain.channels.out_l, patched.channels.out_l)).toBeGreaterThan(0.0001);
  expect(patched.faults).toEqual({});
});
