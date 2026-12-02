import type { ModuleSpec } from '@patchable/spec';
import { type PartTexts, withParts } from '../../parts/with-parts.js';
import { baaamTssArt } from './baaam-tss-art.js';
import { baaamTssCode } from './baaam-tss-code.js';
import { drumPanel } from '../drum-panel.js';
import { drumWires } from '../drum-wires.js';

const parts: PartTexts = {
  metal: ['Metal', 'From hissing noise to ringing metal.'],
  tune: ['Tune', 'Moves the pitch of the metal.'],
  closed: ['Closed', 'How long a closed hit rings: one with the Open gate low.'],
  tone: ['Tone', 'How much of the low end is cut away.'],
  open: ['Open', 'How long an open hit rings: one with the Open gate high.'],
  bonk: ['Bonk', 'Plays a hat by hand.'],
  trig_in: ['Trigger', 'Each rising edge plays a hat.'],
  open_in: ['Open gate', 'High as the hat is struck makes it open. A pulse will do.'],
  tune_in: ['V/Oct', 'Moves the pitch of the metal: each volt is an octave.'],
  metal_in: ['Metal CV', 'Added to the Metal knob.'],
  gain_in: ['Gain', 'Sets the level, from 0 to 1. Full while nothing is patched.'],
  hats_out: ['Hats', 'The hi-hat, open or closed.'],
};

/** A hi-hat, open and closed, worn by a sheep. */
export const baaamTss: ModuleSpec = withParts(parts)({
  id: 'Sheepy Tunes:BÄÄÄM TSS',
  name: 'BÄÄÄM TSS',
  manual: `## Getting started

Patch **Hats** to a mixer or output. Press **Bonk** or send a pulse to **Trigger**.

Set **Metal**, **Tone**, and **Tune** for the character. A high **Open gate** when struck selects the Open decay; otherwise the Closed decay is used.`,
  creator: 'Sheepy Tunes',
  description: 'Hi-hat with open and closed decays, which a gate picks between.',
  label: '',
  category: 'Drums',
  tags: ['hihat', 'drum'],
  hp: 8,
  color: 'coal',
  finish: 'moulded',
  controls: drumPanel({
    title: 'BÄÄÄM TSS',
    foot: 'A Sheepy Hat',
    art: baaamTssArt,
    face: { id: 'metal', text: 'Metal', min: 0, max: 1, default: 0.7 },
    knobs: [
      { id: 'tune', text: 'Tune', min: 0.5, max: 2, default: 1, curve: 'exp' },
      {
        id: 'closed',
        text: 'Closed',
        min: 0.01,
        max: 0.4,
        default: 0.06,
        curve: 'exp',
        format: 'time',
      },
      { id: 'tone', text: 'Tone', min: 0, max: 1, default: 0.6 },
    ],
    fader: {
      id: 'open',
      text: 'Open',
      min: 0.1,
      max: 3,
      default: 0.6,
      curve: 'exp',
      format: 'time',
    },
    moves: [
      { id: 'open_in', text: 'Gate' },
      { id: 'tune_in', text: 'V/Oct' },
      { id: 'metal_in', text: 'Metal' },
    ],
    out: { id: 'hats_out', text: 'Hats' },
    heads: ['wink', 'three'],
  }),
  nodes: [{ id: 'drum', type: 'firmware', code: baaamTssCode }],
  wires: drumWires({
    knobs: ['tune', 'metal', 'open', 'closed', 'tone'],
    moves: ['open_in', 'tune_in', 'metal_in'],
    out: 'hats_out',
  }),
});
