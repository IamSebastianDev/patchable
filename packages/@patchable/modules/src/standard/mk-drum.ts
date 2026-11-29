import type { ModuleSpec } from '@patchable/spec';
import { type PartTexts, withParts } from '../parts/with-parts.js';

const parts: PartTexts = {
  sound: ['Sound', 'Which of the eight drums it is.'],
  hit: ['Trigger', 'Strikes the drum by hand.'],
  tune: ['Tune', 'Pitches the drum up or down, in semitones.'],
  attack: ['Attack', 'How long the sound takes to swell.'],
  decay: ['Decay', 'Shortens or stretches how it dies away; 1 is the drum’s own.'],
  attack_cv: ['Attack CV', 'Adds to the attack, up to half a second more.'],
  decay_cv: ['Decay CV', 'Each 1 makes the decay four times as long.'],
  gate_in: ['Gate in', 'Strikes the drum as it goes on.'],
  gate_out: ['Gate out', 'Gate in, passed on to the next drum.'],
  out: ['Out', 'The drum.'],
};

/** The three along the bottom: what comes in, what goes on, what is heard. */
const sockets = [
  { id: 'gate_in', dir: 'in', text: 'Gate', x: 24 },
  { id: 'gate_out', dir: 'out', text: 'Thru', x: 60 },
  { id: 'out', dir: 'out', text: 'Out', x: 96 },
] as const;

/** Voltage over the two halves of the envelope. */
const cvs = [
  { id: 'attack_cv', text: 'Att CV', x: 32 },
  { id: 'decay_cv', text: 'Dec CV', x: 88 },
];

/** One drum of eight kinds: use as many as a beat needs. */
export const mkDrum: ModuleSpec = withParts(parts)({
  name: 'MK DRUM',
  creator: 'Make Krach',
  description: 'One drum voice with eight sounds, attack and decay.',
  label: 'MK DRUM',
  category: 'Drums',
  tags: ['drum', 'percussion'],
  hp: 8,
  color: 'coal',
  finish: 'machined',
  controls: [
    { id: 'screen', kind: 'display', x: 60, y: 52, size: 84, height: 24, style: 'segment' },
    {
      id: 'sound',
      kind: 'switch',
      appearance: 'rotary',
      style: 'pointer',
      options: ['kick', 'snare', 'hat', 'open', 'clap', 'tom', 'rim', 'bell'],
      labels: ['Kick', 'Snare', 'Hat', 'Open', 'Clap', 'Tom', 'Rim', 'Bell'],
      default: 'kick',
      x: 60,
      y: 98,
    },
    { id: 'hit', kind: 'button', shape: 'square', x: 32, y: 150 },
    { id: 'tune', kind: 'knob', x: 88, y: 150, min: -24, max: 24, default: 0, size: 30 },
    {
      id: 'attack',
      kind: 'knob',
      x: 32,
      y: 208,
      min: 0,
      max: 0.5,
      default: 0,
      size: 30,
      curve: 'square',
      format: 'time',
    },
    {
      id: 'decay',
      kind: 'knob',
      x: 88,
      y: 208,
      min: 0.1,
      max: 5,
      default: 1,
      size: 30,
      curve: 'exp',
    },
    { id: 'hit_name', kind: 'label', text: 'Hit', x: 32, y: 174 },
    { id: 'tune_name', kind: 'label', text: 'Tune', x: 88, y: 174 },
    { id: 'attack_name', kind: 'label', text: 'Attack', x: 32, y: 232 },
    { id: 'decay_name', kind: 'label', text: 'Decay', x: 88, y: 232 },
    ...cvs.flatMap(({ id, text, x }): ModuleSpec['controls'] => [
      { id, kind: 'jack', dir: 'in', x, y: 264 },
      { id: `${id}_name`, kind: 'label', text, x, y: 289 },
    ]),
    ...sockets.flatMap(({ id, dir, text, x }): ModuleSpec['controls'] => [
      { id, kind: 'jack', dir, x, y: 328 },
      { id: `${id}_name`, kind: 'label', text, x, y: 354, plate: dir === 'out' },
    ]),
  ],
  nodes: [{ id: 'voice', type: 'drum' }],
  wires: [
    ['sound', 'voice.sound'],
    ['sound', 'screen'],
    ['hit', 'voice.trigger'],
    ['gate_in', 'voice.trigger'],
    ['gate_in', 'gate_out'],
    ['tune', 'voice.tune'],
    ['attack', 'voice.attack'],
    ['decay', 'voice.decay'],
    ['attack_cv', 'voice.attackCv'],
    ['decay_cv', 'voice.decayCv'],
    ['voice.out', 'out'],
  ],
});
