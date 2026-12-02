import type { ModuleSpec } from '@patchable/spec';
import { type PartTexts, withParts } from '../../parts/with-parts.js';
import { baaamCode } from './baaam-code.js';
import { baaamRam } from './baaam-ram.js';
import { drumPanel } from '../drum-panel.js';
import { drumWires } from '../drum-wires.js';

const parts: PartTexts = {
  shape: ['Shape', 'From a round sine to a hard, nearly square thump.'],
  tune: ['Tune', 'The pitch the kick settles on.'],
  sweep: ['Sweep', 'How far above its pitch each kick starts.'],
  sweep_time: ['Sweep time', 'How long the pitch takes to fall.'],
  decay: ['Decay', 'How long the kick rings.'],
  bonk: ['Bonk', 'Plays a kick by hand.'],
  trig_in: ['Trigger', 'Each rising edge plays a kick.'],
  tune_in: ['V/Oct', 'Moves the pitch: each volt is an octave.'],
  shape_in: ['Shape CV', 'Added to the Shape knob.'],
  decay_in: ['Decay CV', 'Each volt adds a second of ringing.'],
  gain_in: ['Gain', 'Sets the level, from 0 to 1. Full while nothing is patched.'],
  kick_out: ['Kick', 'The kick drum.'],
};

/** A kick drum, after the Kickall by Befaco, and the ram that plays it. */
export const baaam: ModuleSpec = withParts(parts)({
  id: 'Sheepy Tunes:BÄÄÄM',
  name: 'BÄÄÄM',
  manual: `## Getting started

Patch **Kick** to a mixer or output. Press **Bonk** or send a pulse to **Trigger**.

Set **Tune**, **Sweep**, **Sweep time**, and **Decay** for the body, then turn **Shape** from round to hard. The CV inputs can animate pitch, shape, decay, and gain.`,
  creator: 'Sheepy Tunes',
  description: 'Kick drum with a pitch sweep and a shaper from sine to square.',
  label: '',
  category: 'Drums',
  tags: ['kick', 'drum'],
  hp: 8,
  color: 'coal',
  finish: 'moulded',
  controls: drumPanel({
    title: 'BÄÄÄM KICK',
    foot: 'A Sheepy Kick',
    art: baaamRam,
    face: { id: 'shape', text: 'Shape', min: 0, max: 1, default: 0.15 },
    knobs: [
      { id: 'tune', text: 'Tune', min: 27.5, max: 123.5, default: 50, curve: 'exp', format: 'hz' },
      { id: 'sweep', text: 'Sweep', min: 0, max: 1, default: 0.5 },
      {
        id: 'sweep_time',
        text: 'Time',
        min: 0.005,
        max: 1,
        default: 0.06,
        curve: 'exp',
        format: 'time',
      },
    ],
    fader: {
      id: 'decay',
      text: 'Decay',
      min: 0.075,
      max: 4,
      default: 0.45,
      curve: 'exp',
      format: 'time',
    },
    moves: [
      { id: 'tune_in', text: 'V/Oct' },
      { id: 'shape_in', text: 'Shape' },
      { id: 'decay_in', text: 'Decay' },
    ],
    out: { id: 'kick_out', text: 'Kick' },
    heads: ['dead', 'dizzy'],
  }),
  nodes: [{ id: 'drum', type: 'firmware', code: baaamCode }],
  wires: drumWires({
    knobs: ['tune', 'shape', 'decay', 'sweep_time', 'sweep'],
    moves: ['tune_in', 'shape_in', 'decay_in'],
    out: 'kick_out',
  }),
});
