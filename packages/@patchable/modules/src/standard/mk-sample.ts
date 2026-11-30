import type { ModuleSpec } from '@patchable/spec';
import { type PartTexts, withParts } from '../parts/with-parts.js';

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
  { id: 'start', text: 'Start', x: 45, min: 0, max: 1, default: 0, format: 'percent' },
  { id: 'length', text: 'Length', x: 105, min: 0, max: 1, default: 1, format: 'percent' },
  { id: 'tune', text: 'Tune', x: 165, min: -36, max: 36, default: 0, format: 'whole' },
] as const;

const jacks = [
  { id: 'trig', dir: 'in', text: 'Trig', x: 25 },
  { id: 'pitch', dir: 'in', text: 'Pitch', x: 65 },
  { id: 'start_cv', dir: 'in', text: 'Start', x: 105 },
  { id: 'in', dir: 'in', text: 'In', x: 145 },
  { id: 'out', dir: 'out', text: 'Out', x: 185 },
] as const;

/** Plays and records sounds, kept in a library and picked on its screen. */
export const mkSample: ModuleSpec = withParts(parts)({
  name: 'MK SAMPLE',
  creator: 'Make Klang',
  description: 'Sampler: load or record a sound, and play it once, looped or backwards.',
  label: 'MK SAMPLE',
  category: 'Sources',
  tags: ['sampler', 'sample'],
  hp: 14,
  color: 'coal',
  finish: 'machined',
  controls: [
    { id: 'wave', kind: 'display', x: 105, y: 62, size: 180, height: 50 },
    { id: 'screen', kind: 'display', x: 105, y: 120, size: 180, height: 46 },
    ...knobs.flatMap(({ text, ...knob }): ModuleSpec['controls'] => [
      { ...knob, kind: 'knob', y: 176, size: 32 },
      { id: `${knob.id}_name`, kind: 'label', text, x: knob.x, y: 203 },
    ]),
    {
      id: 'mode',
      kind: 'switch',
      appearance: 'rotary',
      style: 'pointer',
      options: ['once', 'loop', 'reverse'],
      labels: ['Once', 'Loop', 'Rev'],
      default: 'once',
      x: 45,
      y: 243,
    },
    { id: 'mode_name', kind: 'label', text: 'Mode', x: 45, y: 275 },
    { id: 'play', kind: 'button', shape: 'square', x: 105, y: 243 },
    { id: 'play_name', kind: 'label', text: 'Play', x: 105, y: 275 },
    { id: 'rec', kind: 'button', shape: 'square', mode: 'toggle', color: 'signal', x: 165, y: 243 },
    { id: 'rec_lamp', kind: 'led', x: 190, y: 228, size: 8 },
    { id: 'rec_name', kind: 'label', text: 'Rec', x: 165, y: 275 },
    ...jacks.flatMap(({ id, dir, text, x }): ModuleSpec['controls'] => [
      { id, kind: 'jack', dir, x, y: 318 },
      { id: `${id}_name`, kind: 'label', text, x, y: 345, plate: dir === 'out' },
    ]),
  ],
  nodes: [
    { id: 'memory', type: 'buffer', x: 240, y: 20 },
    { id: 'deck', type: 'player', x: 396, y: 20 },
    { id: 'draw', type: 'waveform', x: 396, y: 200 },
  ],
  wires: [
    ['in', 'memory.left'],
    ['rec', 'memory.record'],
    ['rec', 'rec_lamp'],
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
  ],
});
