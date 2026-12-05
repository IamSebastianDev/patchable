import { expect, test } from 'vitest';
import { renderBaaath } from '../../fixtures/render-baaath.js';

// These are scheduled input signals, not wall-clock waits. Rendering completes
// before any assertion, and no envelope curve or stage duration is measured.
const note = Float32Array.from({ length: 24000 }, (_, frame) => (frame < 4800 ? 1 : 0));
const silence = new Float32Array(note.length);
const trigger = Float32Array.from({ length: note.length }, (_, frame) => (frame === 0 ? 1 : 0));

const sameSignal = (actual: Float32Array, expected: Float32Array) =>
  expect(actual.every((sample, index) => Math.abs(sample - expected[index]!) < 1e-6)).toBe(true);

test('exposes an independent gate for each active stage, in ADSR order', async () => {
  const { envelope, ...stages } = await renderBaaath({ gate: note });
  const active = Array.from({ length: note.length }, (_, frame) =>
    Object.entries(stages)
      .filter(([, samples]) => samples[frame] === 1)
      .map(([stage]) => stage),
  );
  expect(active.every((lit) => lit.length <= 1)).toBe(true);
  const transitions = [...new Set(active.map(([stage]) => stage ?? 'idle'))];
  expect(transitions).toEqual(['attack', 'decay', 'sustain', 'release', 'idle']);
  expect(envelope.some((sample) => sample !== 0)).toBe(true);
});

test.each([
  { mode: 0, completesAttack: false },
  { mode: 1, completesAttack: true },
])(
  'uses Mode $mode to decide whether a short trigger finishes Attack',
  async ({ mode, completesAttack }) => {
    const { attack, release } = await renderBaaath({ gate: trigger, values: { mode } });

    expect(attack.some((sample, frame) => sample === 1 && trigger[frame] === 0)).toBe(
      completesAttack,
    );
    expect(release.some((sample) => sample === 1)).toBe(true);
  },
);

test('the manual button holds the same gate as the external input', async () => {
  const held = new Float32Array(note.length).fill(1);
  const external = await renderBaaath({ gate: held });
  const manual = await renderBaaath({ gate: silence, values: { breathe: 1 } });

  sameSignal(manual.envelope, external.envelope);
  expect(manual.sustain.at(-1)).toBe(1);
});

test('an external gate ending does not release a note still held by Breathe', async () => {
  const samples = await renderBaaath({ gate: note, values: { breathe: 1 } });

  expect(samples.sustain.at(-1)).toBe(1);
  expect(samples.release.some((sample) => sample === 1)).toBe(false);
});

test('stage outputs remain available with Envelope disconnected', async () => {
  const { envelope, ...stages } = await renderBaaath({ gate: note, envelope: false });

  expect(envelope.every((sample) => sample === 0)).toBe(true);
  expect(Object.values(stages).every((samples) => samples.some((sample) => sample === 1))).toBe(
    true,
  );
});

test.each([
  { control: 'attack', base: 0.01, setting: 0.02, cv: 0.125 },
  { control: 'decay', base: 0.02, setting: 0.04, cv: 0.125 },
  { control: 'sustain', base: 0.25, setting: 0.5, cv: 0.25 },
  { control: 'release', base: 0.03, setting: 0.06, cv: 0.125 },
])('maps $control CV to the equivalent fader setting', async ({ control, base, setting, cv }) => {
  const modulated = await renderBaaath({
    gate: note,
    values: { [control]: base },
    cv: { [`${control}_cv`]: cv },
  });
  const adjusted = await renderBaaath({ gate: note, values: { [control]: setting } });

  expect(modulated.envelope.some((sample) => sample !== 0)).toBe(true);
  sameSignal(modulated.envelope, adjusted.envelope);
});
