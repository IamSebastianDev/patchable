import type { ModuleSpec } from '@patchable/spec';
import { type PartTexts, withParts } from '../../parts/with-parts.js';
import { baaamSnrArt } from './baaam-snr-art.js';
import { baaamSnrCode } from './baaam-snr-code.js';
import { drumPanel } from '../drum-panel.js';
import { drumWires } from '../drum-wires.js';

const parts: PartTexts = {
  snap: ['Snap', 'From all drum head to all snare wires.'],
  tune: ['Tune', 'The pitch of the drum head.'],
  body: ['Body', 'How long the drum head rings.'],
  tone: ['Tone', 'How bright the snare wires are.'],
  decay: ['Decay', 'How long the snare wires rattle.'],
  bonk: ['Bonk', 'Plays a snare by hand.'],
  trig_in: ['Trigger', 'Each rising edge plays a snare.'],
  tune_in: ['V/Oct', 'Moves the pitch of the head: each volt is an octave.'],
  snap_in: ['Snap CV', 'Added to the Snap knob.'],
  decay_in: ['Decay CV', 'Each volt adds a second of rattling.'],
  gain_in: ['Gain', 'Sets the level, from 0 to 1. Full while nothing is patched.'],
  snare_out: ['Snare', 'The snare drum.'],
};

/** A snare drum, and the sheep it startles. */
export const baaamSnr: ModuleSpec = withParts(parts)({
  id: 'Sheepy Tunes:BÄÄÄM SNR',
  name: 'BÄÄÄM SNR',
  manual: `## Getting started

Patch **Snare** to a mixer or output. Press **Bonk** or send a pulse to **Trigger**.

Blend head and wires with **Snap**; shape the head with **Tune** and **Body**, and the wires with **Tone** and **Decay**.`,
  creator: 'Sheepy Tunes',
  description: 'Snare drum, mixed from a tuned head and its wires of noise.',
  label: '',
  category: 'Drums',
  tags: ['snare', 'drum'],
  hp: 8,
  color: 'coal',
  finish: 'moulded',
  controls: drumPanel({
    title: 'BÄÄÄM SNR',
    foot: 'A Sheepy Snare',
    art: baaamSnrArt,
    face: { id: 'snap', text: 'Snap', min: 0, max: 1, default: 0.55 },
    knobs: [
      { id: 'tune', text: 'Tune', min: 100, max: 400, default: 185, curve: 'exp', format: 'hz' },
      { id: 'body', text: 'Body', min: 0.03, max: 1, default: 0.18, curve: 'exp', format: 'time' },
      { id: 'tone', text: 'Tone', min: 0, max: 1, default: 0.5 },
    ],
    fader: {
      id: 'decay',
      text: 'Decay',
      min: 0.05,
      max: 2,
      default: 0.25,
      curve: 'exp',
      format: 'time',
    },
    moves: [
      { id: 'tune_in', text: 'V/Oct' },
      { id: 'snap_in', text: 'Snap' },
      { id: 'decay_in', text: 'Decay' },
    ],
    out: { id: 'snare_out', text: 'Snare' },
    heads: ['stare', 'asleep'],
  }),
  nodes: [{ id: 'drum', type: 'firmware', code: baaamSnrCode }],
  wires: drumWires({
    knobs: ['tune', 'snap', 'decay', 'body', 'tone'],
    moves: ['tune_in', 'snap_in', 'decay_in'],
    out: 'snare_out',
  }),
});
