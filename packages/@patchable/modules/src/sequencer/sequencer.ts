import type { ModuleSpec } from '@patchable/spec';

/** Where each of the eight steps sits: two rows of four. */
const places = [0, 1, 2, 3, 4, 5, 6, 7].map((index) => ({
  step: index + 1,
  x: 30 + (index % 4) * 60,
  y: index < 4 ? 82 : 170,
}));

/** A minor line to start with, in semitones. */
const tune = [0, 3, 7, 12, 10, 7, 3, 5];

const jacks = [
  { id: 'clock', dir: 'in', text: 'Clock', x: 30 },
  { id: 'reset', dir: 'in', text: 'Reset', x: 90 },
  { id: 'cv', dir: 'out', text: 'CV', x: 150 },
  { id: 'gate', dir: 'out', text: 'Gate', x: 210 },
] as const;

/**
 * Eight steps, a knob and a light each. Patch something slow into `Clock`, `CV`
 * into an oscillator that takes 1 per octave, and `Gate` into an envelope.
 */
export const sequencer: ModuleSpec = {
  name: 'Sequencer',
  label: 'SEQ',
  category: 'Sources',
  hp: 16,
  controls: [
    ...places.map(({ step, x, y }) => ({
      id: `lamp${step}`,
      kind: 'led' as const,
      behaviour: 'gate' as const,
      x,
      y: y - 32,
    })),
    ...places.map(({ step, x, y }) => ({
      id: `step${step}`,
      kind: 'knob' as const,
      min: 0,
      max: 24,
      default: tune[step - 1]!,
      size: 30,
      x,
      y,
    })),
    { id: 'length', kind: 'knob', min: 1, max: 8, default: 8, size: 30, x: 30, y: 250 },
    { id: 'length_name', kind: 'label', text: 'Steps', x: 30, y: 282 },
    ...jacks.map(({ id, dir, x }) => ({ id, kind: 'jack' as const, dir, x, y: 340 })),
    ...jacks.map(({ id, dir, text, x }) => ({
      id: `${id}_name`,
      kind: 'label' as const,
      text,
      plate: dir === 'out',
      x,
      y: 315,
    })),
  ],
  nodes: [{ id: 'seq', type: 'sequencer' }],
  wires: [
    ['clock', 'seq.clock'],
    ['reset', 'seq.reset'],
    ['length', 'seq.length'],
    ...places.map(({ step }): [string, string] => [`step${step}`, `seq.step${step}`]),
    ...places.map(({ step }): [string, string] => [`seq.lamp${step}`, `lamp${step}`]),
    ['seq.cv', 'cv'],
    ['seq.gate', 'gate'],
  ],
};
