import type { ModuleSpec } from '@patchable/spec';
import { type PartTexts, withParts } from '../parts/with-parts.js';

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

const parts: PartTexts = {
  step1: ['Note 1', 'The pitch of step 1.'],
  on1: ['Step 1 on', 'Step 1 rests while off.'],
  step2: ['Note 2', 'The pitch of step 2.'],
  on2: ['Step 2 on', 'Step 2 rests while off.'],
  step3: ['Note 3', 'The pitch of step 3.'],
  on3: ['Step 3 on', 'Step 3 rests while off.'],
  step4: ['Note 4', 'The pitch of step 4.'],
  on4: ['Step 4 on', 'Step 4 rests while off.'],
  step5: ['Note 5', 'The pitch of step 5.'],
  on5: ['Step 5 on', 'Step 5 rests while off.'],
  step6: ['Note 6', 'The pitch of step 6.'],
  on6: ['Step 6 on', 'Step 6 rests while off.'],
  step7: ['Note 7', 'The pitch of step 7.'],
  on7: ['Step 7 on', 'Step 7 rests while off.'],
  step8: ['Note 8', 'The pitch of step 8.'],
  on8: ['Step 8 on', 'Step 8 rests while off.'],
  tempo: ['Tempo', 'Beats per minute, at four steps to a beat.'],
  length: ['Steps', 'How many steps the loop has.'],
  clock: ['Clock', 'An outside clock: each pulse is a step.'],
  reset: ['Reset', 'Goes back to the first step.'],
  cv: ['CV', 'The pitch of the step, 1 per octave.'],
  gate: ['Gate', 'On while a step sounds.'],
};

/**
 * Eight steps, each with a note, a light and a pad to rest it. It keeps its own
 * tempo until a clock is patched in; `CV` is 1 per octave.
 */
export const mkSeq: ModuleSpec = withParts(parts)({
  name: 'MK SEQ',
  creator: 'Make Krach',
  description: 'Eight-step pitch sequencer with an internal or external clock.',
  label: 'MK SEQ',
  category: 'Sources',
  tags: ['sequencer'],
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
});
