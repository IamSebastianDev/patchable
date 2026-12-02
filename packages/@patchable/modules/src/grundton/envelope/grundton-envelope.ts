import type { ModuleSpec } from '@patchable/spec';
import { type PartTexts, withParts } from '../../parts/with-parts.js';
import { grundtonPanel } from '../grundton-panel.js';

/*
 * An ADSR that lands like a ball. Each fall, down to Sustain or down to nothing,
 * can spring back up: lower each time and sooner, with a pulse for every bounce.
 */
const code = `// @in1 Gate
// @p1 Attack
// @p2 Decay
// @p3 Sustain
// @p4 Release
// @p5 Bounce
// @out1 Envelope
// @out2 Hit

// How much of the way is covered each sample to all but arrive after a time.
const towards = (seconds) => 1 - Math.exp(-4.6 / (Math.max(0.001, seconds) * sampleRate));

let level = 0;
let attacking = false;
let climbing = false;
let hit = 0;
let fall;

// A fall of some height, which the first landing comes a time after.
const drop = (height, seconds) => {
  fall = { height, seconds, left: seconds * sampleRate };
};

return () => {
  const on = inputs[0] > 0.5;
  const was = state.on ?? false;
  state.on = on;
  const sustain = Math.min(1, Math.max(0, p[2]));
  const bounce = Math.min(0.85, Math.max(0, p[4]));

  if (on && !was) {
    attacking = true;
    climbing = false;
    fall = undefined;
  }
  if (!on && was) {
    attacking = false;
    climbing = false;
    drop(level, p[3]);
  }

  const floor = on ? sustain : 0;

  if (attacking) {
    level = Math.min(1, level + 1 / (Math.max(0.001, p[0]) * sampleRate));
    if (level >= 1) {
      attacking = false;
      drop(1 - sustain, p[1]);
    }
  } else if (climbing) {
    // Up again in 2 ms: quick, without a click.
    level = Math.min(fall.peak, level + 1 / (0.002 * sampleRate));
    climbing = level < fall.peak;
  } else {
    level += (floor - level) * towards(fall ? fall.seconds : on ? p[1] : p[3]);

    // It has landed. Springs back while there is enough left to hear.
    if (fall && (fall.left -= 1) <= 0) {
      const height = fall.height * bounce;
      const seconds = fall.seconds * Math.sqrt(bounce);
      if (height >= 0.02 && seconds >= 0.01) {
        drop(height, seconds);
        fall.peak = floor + height;
        climbing = true;
        hit = Math.round(0.005 * sampleRate);
      }
    }
  }

  out[1] = hit > 0 ? 1 : 0;
  hit -= 1;
  return level;
};
`;

const parts: PartTexts = {
  attack: ['Attack', 'Seconds to rise to the top.'],
  decay: ['Decay', 'Seconds to fall to the sustain level.'],
  sustain: ['Sustain', 'The level held while the gate stays on.'],
  release: ['Release', 'Seconds to die away after the gate ends.'],
  bounce: ['Bounce', 'How high it springs back up after each fall, like a dropped ball.'],
  play: ['Play', 'Plays the envelope while held.'],
  gate: ['Gate', 'Plays the envelope while on.'],
  bounce_cv: ['Bounce CV', 'Added to Bounce.'],
  hit: ['Hit', 'A pulse for every bounce, to play something else with.'],
  out: ['Out', 'The envelope, to patch into a VCA or filter.'],
};

const knob = { kind: 'knob', cap: 'chalk' } as const;
const time = { ...knob, size: 28, min: 0.001, max: 5, curve: 'exp' } as const;
const jack = { size: 7, color: 'chalk' } as const;

/** The shape a note takes, which may bounce. Its overtones are lit by it. */
export const grundtonEnvelope: ModuleSpec = withParts(parts)({
  id: 'Grundton:Envelope',
  name: 'Envelope',
  manual: `## Getting started

Send a gate to **Gate** and patch **Out** to an amplifier’s CV input. Set **Attack**, **Decay**, **Sustain**, and **Release** to shape each note.

Raise **Bounce** to make the envelope spring back after falling. **Hit** sends a pulse on each bounce.`,
  creator: 'Grundton',
  description: 'ADSR envelope that can bounce like a dropped ball.',
  category: 'Modulation',
  tags: ['envelope', 'adsr', 'eg', 'bounce'],
  hp: 8,
  color: 'graphite',
  finish: 'machined',
  controls: [
    ...grundtonPanel({ hp: 8, title: 'Envelope' }),
    { ...time, id: 'attack', x: 24, y: 105, default: 0.01 },
    { ...time, id: 'decay', x: 60, y: 105, default: 0.2 },
    { ...knob, id: 'sustain', x: 96, y: 105, size: 28, min: 0, max: 1, default: 0.5 },
    { ...time, id: 'release', x: 28, y: 188, default: 0.3 },
    { ...knob, id: 'bounce', x: 84, y: 185, min: 0, max: 0.85, default: 0 },
    { kind: 'label', id: 'attack_name', x: 24, y: 138, text: 'A' },
    { kind: 'label', id: 'decay_name', x: 60, y: 138, text: 'D' },
    { kind: 'label', id: 'sustain_name', x: 96, y: 138, text: 'S' },
    { kind: 'label', id: 'release_name', x: 28, y: 224, text: 'R' },
    { kind: 'label', id: 'bounce_name', x: 84, y: 224, text: 'Bounce' },
    { kind: 'button', id: 'play', x: 24, y: 278, cap: 'chalk' },
    { kind: 'jack', id: 'hit', x: 96, y: 278, dir: 'out', gate: true },
    { kind: 'jack', id: 'gate', x: 24, y: 331, dir: 'in', gate: true },
    { kind: 'jack', id: 'bounce_cv', x: 60, y: 331, dir: 'in' },
    { kind: 'jack', id: 'out', x: 96, y: 331, dir: 'out' },
    { kind: 'label', id: 'play_name', x: 24, y: 301, text: 'Play', ...jack },
    { kind: 'label', id: 'hit_name', x: 96, y: 301, text: 'Hit', plate: true, ...jack },
    { kind: 'label', id: 'gate_name', x: 24, y: 354, text: 'Gate', ...jack },
    { kind: 'label', id: 'bounce_cv_name', x: 60, y: 354, text: 'CV', ...jack },
    { kind: 'label', id: 'out_name', x: 96, y: 354, text: 'Out', plate: true, ...jack },
  ],
  nodes: [{ id: 'ball', type: 'firmware', code }],
  wires: [
    ['play', 'ball.in1'],
    ['gate', 'ball.in1'],
    ['attack', 'ball.p1'],
    ['decay', 'ball.p2'],
    ['sustain', 'ball.p3'],
    ['release', 'ball.p4'],
    ['bounce', 'ball.p5'],
    ['bounce_cv', 'ball.p5'],
    ['ball.out1', 'out'],
    ['ball.out2', 'hit'],
    ['ball.out1', 'lamp_left'],
    ['ball.out1', 'lamp_right'],
  ],
});
