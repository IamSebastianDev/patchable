import type { ModuleSpec } from '@patchable/spec';
import { type PartTexts, withParts } from '../parts/with-parts.js';

/** The eight steps, side by side. */
const steps = [1, 2, 3, 4, 5, 6, 7, 8].map((step) => ({ step, x: 35 + (step - 1) * 50 }));

/** A minor line to start with, in semitones above C1: some of its steps rest. */
const tune = [0, 12, 7, 10, 0, 15, 12, 5];
const resting = new Set([3, 6]);

/** The blocks of four, and the step each starts at. */
const blocks = [
  { id: 'low', from: 1 },
  { id: 'high', from: 5 },
];

/** Which block holds each step, and as which of its four. */
const held = steps.map(({ step }, index) => ({
  id: blocks[Math.floor(index / 4)]!.id,
  own: (index % 4) + 1,
  step,
}));

/** Everything on it that lights does so in orange; lettering has none to give. */
const lit = (controls: ModuleSpec['controls']): ModuleSpec['controls'] =>
  controls.map((control) =>
    control.kind === 'label' ? control : Object.assign({}, control, { color: 'rust' as const }),
  );

const jacks = [
  { id: 'clock', dir: 'in', text: 'Clock', x: 265 },
  { id: 'cv', dir: 'out', text: 'Pitch', x: 325 },
  { id: 'gate', dir: 'out', text: 'Gate', x: 385 },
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
  gate_length: ['Gate length', 'How much of each step the gate stays on.'],
  run: ['Run', 'Stops the sequence while off.'],
  reset: ['Reset', 'Goes back to the first step.'],
  scale: ['Scale', 'The notes the steps are snapped to.'],
  length: ['Steps', 'How many steps the loop has.'],
  clock: ['Clock', 'An outside clock: each pulse is a step.'],
  cv: ['Pitch', 'The pitch of the step, 1 per octave.'],
  gate: ['Gate', 'On while a step sounds.'],
};

/**
 * Eight steps with a note, a light and a pad each. It keeps its own time until a
 * clock is patched in; `Pitch` goes to an oscillator that takes 1 per octave and
 * `Gate` to an envelope or a VCA.
 */
export const sequencer: ModuleSpec = withParts(parts)({
  name: 'Sequencer',
  description: 'Eight-step sequencer for pitch and gate patterns.',
  label: 'SEQ·8',
  category: 'Sources',
  tags: ['sequencer', 'gate'],
  hp: 28,
  color: 'graphite',
  finish: 'lit',
  controls: lit([
    { id: 'tempo', kind: 'knob', min: 40, max: 240, default: 120, size: 46, x: 45, y: 82 },
    { id: 'gate_length', kind: 'knob', min: 0.05, max: 1, default: 0.5, size: 32, x: 115, y: 78 },
    { id: 'run', kind: 'button', mode: 'toggle', shape: 'square', default: true, x: 180, y: 78 },
    { id: 'reset', kind: 'button', shape: 'square', x: 235, y: 78 },
    {
      id: 'scale',
      kind: 'switch',
      appearance: 'leds',
      options: ['chr', 'maj', 'min', 'pen'],
      labels: ['Chr', 'Maj', 'Min', 'Pen'],
      default: 'min',
      x: 375,
      y: 85,
    },
    ...steps.map(({ step, x }) => ({
      id: `lamp${step}`,
      kind: 'led' as const,
      behaviour: 'gate' as const,
      size: 8,
      x,
      y: 148,
    })),
    ...steps.map(({ step, x }) => ({
      id: `step${step}`,
      kind: 'knob' as const,
      min: 0,
      max: 24,
      default: tune[step - 1]!,
      format: 'note' as const,
      size: 30,
      x,
      y: 184,
    })),
    ...steps.map(({ step, x }) => ({
      id: `on${step}`,
      kind: 'button' as const,
      mode: 'toggle' as const,
      shape: 'square' as const,
      default: !resting.has(step),
      x,
      y: 240,
    })),
    { id: 'length', kind: 'knob', min: 1, max: 8, default: 8, size: 30, x: 45, y: 336 },
    ...jacks.map(({ id, dir, x }) => ({ id, kind: 'jack' as const, dir, x, y: 340 })),
    { id: 'tempo_name', kind: 'label', text: 'Tempo', x: 45, y: 122 },
    { id: 'gate_length_name', kind: 'label', text: 'Gate len', x: 115, y: 112 },
    { id: 'run_name', kind: 'label', text: 'Run', x: 180, y: 112 },
    { id: 'reset_name', kind: 'label', text: 'Reset', x: 235, y: 112 },
    { id: 'scale_name', kind: 'label', text: 'Scale', x: 375, y: 38 },
    { id: 'length_name', kind: 'label', text: 'Steps', x: 45, y: 368 },
    ...jacks.map(({ id, dir, text, x }) => ({
      id: `${id}_name`,
      kind: 'label' as const,
      text,
      plate: dir === 'out',
      x,
      y: 313,
    })),
  ]),
  // A core that counts, two blocks of four steps and a quantiser for the scale.
  nodes: [
    { id: 'seq', type: 'sequencer' },
    ...blocks.map(({ id, from }) => ({ id, type: 'steps', params: { from } })),
    { id: 'scale_to', type: 'quantiser' },
  ],
  wires: [
    ['clock', 'seq.clock'],
    ['reset', 'seq.reset'],
    ['run', 'seq.run'],
    ['tempo', 'seq.tempo'],
    ['gate_length', 'seq.gateLength'],
    ['length', 'seq.length'],
    ['scale', 'scale_to.scale'],
    ...blocks.flatMap(({ id }): [string, string][] => [
      ['seq.position', `${id}.position`],
      ['seq.gate', `${id}.pulse`],
      [`${id}.cv`, 'scale_to.in'],
      [`${id}.gate`, 'gate'],
    ]),
    ...held.flatMap(({ id, own, step }): [string, string][] => [
      [`step${step}`, `${id}.step${own}`],
      [`on${step}`, `${id}.on${own}`],
      [`${id}.lamp${own}`, `lamp${step}`],
    ]),
    ['scale_to.out', 'cv'],
  ],
});
