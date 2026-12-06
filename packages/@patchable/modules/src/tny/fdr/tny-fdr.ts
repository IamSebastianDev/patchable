import type { ModuleSpec } from '@patchable/spec';
import { withParts } from '../../parts/with-parts.js';
import { tnyPanel } from '../tny-panel.js';

/** A single signal's level, played with a fader. */
export const tnyFdr: ModuleSpec = withParts({
  slider1: ['Level', 'Sets the signal level from silence to full strength.'],
  in: ['In', 'The audio or CV signal to attenuate.'],
  out: ['Out', 'The input signal at the level set by the fader.'],
})({
  id: 'TNY:FDR',
  name: 'FDR',
  description: 'Attenuates one audio or CV signal with a tactile fader.',
  category: 'Utilities',
  tags: ['attenuator', 'fader', 'gain'],
  manual: `## Getting started

Patch a signal to **In**, take **Out** onward, and move **Level** to set its strength.

Use it for a hands-on level control over audio or CV.`,
  creator: 'TNY',
  hp: 2,
  color: 'aluminium',
  finish: 'machined',
  controls: [
    ...tnyPanel({
      title: 'FDR',
      jacks: [
        { id: 'in', dir: 'in', text: 'IN', y: 276 },
        { id: 'out', dir: 'out', text: 'OUT', y: 322 },
      ],
    }),
    {
      kind: 'slider',
      id: 'slider1',
      x: 15,
      y: 156.5,
      min: 0,
      max: 1,
      default: 0,
      size: 160,
      cap: 'graphite',
      style: 'upright',
    },
  ],
  nodes: [{ id: 'scale', type: 'gain', params: { gain: 0 } }],
  wires: [
    ['in', 'scale.in'],
    ['scale.out', 'out'],
    ['slider1', 'scale.gain'],
  ],
});
