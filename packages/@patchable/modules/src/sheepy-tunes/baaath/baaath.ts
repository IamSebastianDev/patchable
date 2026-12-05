import type { ModuleSpec } from '@patchable/spec';
import { type PartTexts, withParts } from '../../parts/with-parts.js';
import { baaathCode } from './baaath-code.js';
import { baaathPanel } from './baaath-panel.js';
import { baaathStagesCode } from './baaath-stages-code.js';

const stages = ['attack', 'decay', 'sustain', 'release'] as const;
const parts: PartTexts = {
  attack: ['Attack', 'Seconds to rise to full level.'],
  decay: ['Decay', 'Seconds to fall from full level to Sustain.'],
  sustain: ['Sustain', 'The level held while Gate stays high.'],
  release: ['Release', 'Seconds to fade from the current level to silence.'],
  curve: [
    'Curve',
    'Left bends a stage towards its target sooner; noon is linear; right bends it later. Stage duration stays the same.',
  ],
  mode: [
    'Mode',
    'Gate releases as soon as the gate ends. Trigger finishes the attack before releasing.',
  ],
  breathe: ['Breathe', 'Holds the gate by hand. Combines with the Gate input.'],
  gate: [
    'Gate',
    'A high gate starts and holds the envelope. Each new gate attacks from the current level.',
  ],
  out: ['Envelope', 'The envelope, from 0 to 1, for an amplifier or modulation input.'],
  ...Object.fromEntries(
    stages.flatMap((stage) => [
      [
        `${stage}_gate`,
        [
          `${stage[0]!.toUpperCase()}${stage.slice(1)} gate`,
          `High only while ${stage} is active; use it to start or control another module.`,
        ],
      ],
      [
        `${stage}_cv`,
        [
          `${stage[0]!.toUpperCase()}${stage.slice(1)} CV`,
          stage === 'sustain'
            ? 'Adds directly to the Sustain level, held between 0 and 1.'
            : 'Positive CV lengthens this stage; negative CV shortens it. Each 0.125 signal unit doubles its time.',
        ],
      ],
    ]),
  ),
};

/** An original ADSR with the patching vocabulary of Befaco's VC ADSR. */
export const baaath: ModuleSpec = withParts(parts)({
  id: 'Sheepy Tunes:BÄÄÄTH',
  name: 'BÄÄÄTH',
  creator: 'Sheepy Tunes',
  description:
    'A voltage-controlled ADSR with four stage gates, a curve control and Gate/Trigger modes. Inspired by Befaco VC ADSR.',
  category: 'Modulation',
  tags: ['adsr', 'envelope', 'eg', 'voltage controlled', 'stage gates'],
  hp: 8,
  color: 'coal',
  finish: 'moulded',
  label: '',
  controls: baaathPanel,
  manual: `## First breath

Patch **Envelope** to an amplifier's CV input and hold **Breathe!**, or patch a sequencer or keyboard to **Gate**. Set **A**, **D**, **S** and **R** for the shape of the note. The four sheep light as their stages become active.

## Hold or strike

In **Gate** mode, releasing the gate starts Release immediately, including halfway through Attack or Decay. In **Trigger** mode, even a short pulse completes Attack before Release. A longer gate still plays Decay and holds Sustain. A new gate restarts Attack from the level already reached.

The manual button and external gate combine: releasing one does not end a gate still held by the other. The input reads high above 0.5; gates and stage outputs use 0 and 1.

## Bend and move

Attack, Decay and Release faders show seconds, from 3 ms to 10 s. Their CV inputs stretch time exponentially: +0.125 doubles the time, −0.125 halves it. CV can shorten a stage to 0.2 ms; the upper limit remains 10 s. Sustain is a level from 0 to 1, and its CV adds directly.

**Curve** bends each timed stage towards its destination sooner on the left, stays linear at noon, and bends later on the right. It changes the contour without changing the selected duration.

## Patch the stages

The four **A / D / S / R** outputs go high while their corresponding stages are active. Patch **R** to another envelope's Gate for a second gesture as the first note ends. Use **S** to bring in another voice while the note is held. The outputs remain independent of the Envelope connection.

## About this instrument

Inspired by the controls and patching possibilities of [Befaco VC ADSR](https://www.befaco.org/vc-adsr/). Its firmware, curve model and Sheepy panel are original Patchable work under the repository's AGPL-3.0-or-later licence. This is a functional interpretation, with Patchable signal levels and time modulation, rather than a circuit model or a port of the VCV implementation.`,
  nodes: [
    { id: 'breath', type: 'firmware', code: baaathCode, x: 20, y: 20 },
    { id: 'stages', type: 'firmware', code: baaathStagesCode, x: 220, y: 20 },
  ],
  wires: [
    ['gate', 'breath.in1'],
    ['breathe', 'breath.in6'],
    ...stages.flatMap((stage, index): ModuleSpec['wires'] => [
      [stage, `breath.p${index + 1}`],
      [`${stage}_cv`, `breath.in${index + 2}`],
      [`stages.out${index + 1}`, `${stage}_gate`],
      [`stages.out${index + 1}`, `${stage}_lamp`],
    ]),
    ['curve', 'breath.p5'],
    ['mode', 'breath.p6'],
    ['breath.out1', 'out'],
    ['breath.out2', 'stages.in1'],
    ['breath.out3', 'gate_lamp'],
  ],
});
