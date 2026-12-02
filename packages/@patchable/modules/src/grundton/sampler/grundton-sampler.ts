import type { Control, ModuleSpec } from '@patchable/spec';
import { type PartTexts, withParts } from '../../parts/with-parts.js';
import { grundtonPanel } from '../grundton-panel.js';

const parts: PartTexts = {
  start: ['Start', 'Where in the sound playing begins.'],
  length: ['Length', 'How much of the sound plays from there.'],
  tune: ['Tune', 'Pitches it up or down, in semitones.'],
  mode: ['Mode', 'Once through, round while the gate is up, or backwards.'],
  play: ['Play', 'Plays it by hand.'],
  rec: ['Rec', 'Records what is on In, until pressed again.'],
  trig: ['Trig', 'Plays it each time it goes on.'],
  pitch: ['Pitch', 'An octave per unit, on top of Tune.'],
  start_cv: ['Start CV', 'Moves where playing begins.'],
  in: ['In', 'What Rec records.'],
  out: ['Out', 'The sound.'],
};

const knobs = [
  { id: 'start', text: 'Start', x: 30, min: 0, max: 1, default: 0, format: 'percent' },
  { id: 'length', text: 'Length', x: 80, min: 0, max: 1, default: 1, format: 'percent' },
  { id: 'tune', text: 'Tune', x: 130, min: -36, max: 36, default: 0, format: 'whole' },
] as const;

const inputs = [
  { id: 'trig', text: 'Trig', x: 30, gate: true },
  { id: 'pitch', text: 'Pitch', x: 80, gate: false },
  { id: 'start_cv', text: 'Start', x: 130, gate: false },
  { id: 'in', text: 'In', x: 180, gate: false },
];

const name = { kind: 'label', size: 7, color: 'chalk' } as const;
const pad = { kind: 'button', y: 228, shape: 'square', cap: 'chalk', color: 'chalk' } as const;

/**
 * Plays and records sounds, kept in a library and picked on its lower screen.
 * Its overtones are lit by what it plays on the left, and on the right while it
 * records.
 */
export const grundtonSampler: ModuleSpec = withParts(parts)({
  id: 'Grundton:Sampler',
  name: 'Sampler',
  manual: `## Getting started

Load a sound on the display, or patch audio to **In** and press **Rec** to record. Press **Play** or send a trigger to **Trig**.

Set **Start**, **Length**, and **Tune**, then choose once, loop, or reverse with **Mode**. Pitch and start can also be controlled by CV.`,
  creator: 'Grundton',
  description: 'Sampler: load or record a sound, and play it once, looped or backwards.',
  category: 'Sources',
  tags: ['sampler', 'sample'],
  hp: 14,
  color: 'graphite',
  finish: 'machined',
  controls: [
    ...grundtonPanel({ hp: 14, title: 'Sampler' }).map((control) =>
      control.id === 'lamp_right' ? Object.assign({}, control, { essential: true }) : control,
    ),
    { kind: 'display', id: 'wave', x: 105, y: 91, size: 186, height: 34 },
    { kind: 'display', id: 'screen', x: 105, y: 133, size: 186, height: 40 },
    ...knobs.flatMap(({ text, ...knob }): Control[] => [
      { ...knob, kind: 'knob', y: 178, size: 30, cap: 'chalk' },
      { kind: 'label', id: `${knob.id}_name`, x: knob.x, y: 202, text, size: 7 },
    ]),
    {
      kind: 'switch',
      id: 'mode',
      appearance: 'leds',
      options: ['once', 'loop', 'reverse'],
      labels: ['Once', 'Loop', 'Rev'],
      default: 'once',
      x: 180,
      y: 184,
    },
    { ...pad, id: 'play', x: 55 },
    { kind: 'label', id: 'play_name', x: 86, y: 228, text: 'Play', size: 7 },
    { ...pad, id: 'rec', x: 130, mode: 'toggle' },
    { kind: 'label', id: 'rec_name', x: 160, y: 228, text: 'Rec', size: 7 },
    ...inputs.flatMap(({ id, text, x, gate }): Control[] => [
      { kind: 'jack', id, x, y: 284, dir: 'in', gate },
      { ...name, id: `${id}_name`, x, y: 307, text },
    ]),
    { kind: 'jack', id: 'out', x: 180, y: 332, dir: 'out' },
    { ...name, id: 'out_name', x: 180, y: 355, text: 'Out', plate: true },
  ],
  nodes: [
    { id: 'memory', type: 'buffer', x: 240, y: 20 },
    { id: 'deck', type: 'player', x: 396, y: 20 },
    { id: 'draw', type: 'waveform', x: 396, y: 200 },
  ],
  wires: [
    ['in', 'memory.left'],
    ['rec', 'memory.record'],
    ['rec', 'lamp_right'],
    ['memory.menu', 'screen'],
    ['memory.sound', 'deck.sound'],
    ['memory.sound', 'draw.sound'],
    ['draw.view', 'wave'],
    ['start', 'deck.start'],
    ['length', 'deck.length'],
    ['tune', 'deck.tune'],
    ['mode', 'deck.mode'],
    ['play', 'deck.trigger'],
    ['trig', 'deck.trigger'],
    ['pitch', 'deck.pitch'],
    ['start_cv', 'deck.startCv'],
    ['deck.left', 'out'],
    ['deck.left', 'lamp_left'],
  ],
});
