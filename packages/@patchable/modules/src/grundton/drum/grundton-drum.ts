import type { Control, ModuleSpec } from '@patchable/spec';
import { type PartTexts, withParts } from '../../parts/with-parts.js';
import { grundtonPanel } from '../grundton-panel.js';

const parts: PartTexts = {
  sound: ['Sound', 'Which of the eight drums it is.'],
  hit: ['Hit', 'Strikes the drum by hand.'],
  tune: ['Tune', 'Pitches the drum up or down, in semitones.'],
  attack: ['Attack', 'How long the sound takes to swell.'],
  decay: ['Decay', 'Shortens or stretches how it dies away; 1 is the drum’s own.'],
  attack_cv: ['Attack CV', 'Adds to the attack, up to half a second more.'],
  decay_cv: ['Decay CV', 'Each 1 makes the decay four times as long.'],
  gate_in: ['Gate in', 'Strikes the drum as it goes on.'],
  gate_out: ['Thru', 'Gate in, passed on to the next drum.'],
  out: ['Out', 'The drum.'],
};

const knobs = [
  { id: 'tune', text: 'Tune', x: 88, y: 146, min: -24, max: 24, default: 0, format: 'whole' },
  {
    id: 'attack',
    text: 'Attack',
    x: 32,
    y: 204,
    min: 0,
    max: 0.5,
    default: 0,
    curve: 'square',
    format: 'time',
  },
  { id: 'decay', text: 'Decay', x: 88, y: 204, min: 0.1, max: 5, default: 1, curve: 'exp' },
] as const;

/** Inputs in the upper row of jacks, outputs on their plates below. */
const jacks = [
  { id: 'gate_in', dir: 'in', text: 'Gate', x: 22, y: 284, gate: true },
  { id: 'attack_cv', dir: 'in', text: 'Att', x: 60, y: 284, gate: false },
  { id: 'decay_cv', dir: 'in', text: 'Dec', x: 98, y: 284, gate: false },
  { id: 'gate_out', dir: 'out', text: 'Thru', x: 36, y: 332, gate: true },
  { id: 'out', dir: 'out', text: 'Out', x: 84, y: 332, gate: false },
] as const;

/**
 * One drum of eight kinds: use as many as a beat needs. Its overtones are lit by
 * what strikes it on the left, and by what it plays on the right.
 */
export const grundtonDrum: ModuleSpec = withParts(parts)({
  id: 'Grundton:Drum',
  name: 'Drum',
  manual: `## Getting started

Patch **Out** to a mixer or output. Press **Hit** or send a gate to **Gate in**, then choose a drum with **Sound**.

Shape the hit with **Tune**, **Attack**, and **Decay**. **Thru** passes the incoming gate to another drum.`,
  creator: 'Grundton',
  description: 'One drum voice with eight sounds, attack and decay.',
  category: 'Drums',
  tags: ['drum', 'percussion'],
  hp: 8,
  color: 'graphite',
  finish: 'machined',
  controls: [
    ...grundtonPanel({ hp: 8, title: 'Drum' }),
    {
      kind: 'switch',
      id: 'sound',
      appearance: 'rotary',
      options: ['kick', 'snare', 'hat', 'open', 'clap', 'tom', 'rim', 'bell'],
      labels: ['Kick', 'Snare', 'Hat', 'Open', 'Clap', 'Tom', 'Rim', 'Bell'],
      default: 'kick',
      x: 24,
      y: 94,
      size: 28,
      cap: 'chalk',
    },
    { kind: 'display', id: 'screen', x: 78, y: 94, size: 68, height: 20 },
    { kind: 'button', id: 'hit', x: 32, y: 146, shape: 'square', cap: 'chalk', color: 'chalk' },
    { kind: 'label', id: 'hit_name', x: 32, y: 170, text: 'Hit', size: 7 },
    ...knobs.flatMap(({ text, ...knob }): Control[] => [
      { ...knob, kind: 'knob', size: 30, cap: 'chalk' },
      { kind: 'label', id: `${knob.id}_name`, x: knob.x, y: knob.y + 24, text, size: 7 },
    ]),
    ...jacks.flatMap(({ id, dir, text, x, y, gate }): Control[] => [
      { kind: 'jack', id, dir, x, y, gate },
      {
        kind: 'label',
        id: `${id}_name`,
        x,
        y: y + 23,
        text,
        size: 7,
        color: 'chalk',
        plate: dir === 'out',
      },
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
    ['hit', 'lamp_left'],
    ['gate_in', 'lamp_left'],
    ['voice.out', 'lamp_right'],
  ],
});
