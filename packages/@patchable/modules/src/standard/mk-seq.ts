import type { ModuleSpec } from '@patchable/spec';

/** A line to start with, in semitones above C1. */
const tune = [0, 3, 7, 10, 12, 10, 7, 3];

/** Two rows of four steps, each with the block of the sequence that holds it. */
const steps = tune.map((note, index) => ({
  step: index + 1,
  note,
  block: index < 4 ? 'low' : 'high',
  own: (index % 4) + 1,
  x: 27 + (index % 4) * 42,
  y: index < 4 ? 52 : 150,
}));

const jacks = [
  { id: 'clock', dir: 'in', text: 'Clock', x: 27 },
  { id: 'reset', dir: 'in', text: 'Reset', x: 69 },
  { id: 'cv', dir: 'out', text: 'CV', x: 111 },
  { id: 'gate', dir: 'out', text: 'Gate', x: 153 },
] as const;

/**
 * Eight steps, each with a note, a light and a pad to rest it. It keeps its own
 * tempo until a clock is patched in; `CV` is 1 per octave.
 */
export const mkSeq: ModuleSpec = {
  name: 'MK SEQ',
  description: 'Eight-step pitch sequencer with an internal or external clock.',
  label: 'MK SEQ',
  category: 'Sources',
  hp: 12,
  controls: [
    ...steps.map(({ step, x, y }) => ({
      id: `lamp${step}`,
      kind: 'led' as const,
      behaviour: 'gate' as const,
      size: 7,
      x,
      y,
    })),
    ...steps.map(({ step, note, x, y }) => ({
      id: `step${step}`,
      kind: 'knob' as const,
      min: 0,
      max: 24,
      default: note,
      format: 'note' as const,
      readout: 'always' as const,
      size: 28,
      x,
      y: y + 26,
    })),
    ...steps.map(({ step, x, y }) => ({
      id: `on${step}`,
      kind: 'button' as const,
      mode: 'toggle' as const,
      shape: 'square' as const,
      default: true,
      x,
      y: y + 70,
    })),
    { id: 'tempo', kind: 'knob', min: 40, max: 240, default: 120, size: 30, x: 48, y: 266 },
    { id: 'length', kind: 'knob', min: 1, max: 8, default: 8, size: 30, x: 132, y: 266 },
    { id: 'tempo_name', kind: 'label', text: 'Tempo', x: 48, y: 297 },
    { id: 'length_name', kind: 'label', text: 'Steps', x: 132, y: 297 },
    ...jacks.map(({ id, dir, x }) => ({ id, kind: 'jack' as const, dir, x, y: 330 })),
    ...jacks.map(({ id, dir, text, x }) => ({
      id: `${id}_name`,
      kind: 'label' as const,
      text,
      plate: dir === 'out',
      x,
      y: 357,
    })),
  ],
  // A core that counts and two blocks of four steps, which give the notes.
  nodes: [
    { id: 'seq', type: 'sequencer' },
    { id: 'low', type: 'steps', params: { from: 1 } },
    { id: 'high', type: 'steps', params: { from: 5 } },
  ],
  wires: [
    ['clock', 'seq.clock'],
    ['reset', 'seq.reset'],
    ['tempo', 'seq.tempo'],
    ['length', 'seq.length'],
    ...['low', 'high'].flatMap((block): [string, string][] => [
      ['seq.position', `${block}.position`],
      ['seq.gate', `${block}.pulse`],
      [`${block}.cv`, 'cv'],
      [`${block}.gate`, 'gate'],
    ]),
    ...steps.flatMap(({ step, block, own }): [string, string][] => [
      [`step${step}`, `${block}.step${own}`],
      [`on${step}`, `${block}.on${own}`],
      [`${block}.lamp${own}`, `lamp${step}`],
    ]),
  ],
};
