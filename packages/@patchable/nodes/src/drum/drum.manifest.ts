import type { NodeManifest } from '@patchable/spec';

/** The eight sounds, in the order a switch steps through them. */
const sounds = ['kick', 'snare', 'hat', 'open', 'clap', 'tom', 'rim', 'bell'] as const;

/**
 * One drum, made rather than sampled. Each rise of `trigger` strikes it with the
 * sound it is set to. `attack` is how long it takes to swell, in seconds, and
 * `decay` stretches or shortens how that sound dies away, 1 being its own.
 * `attackCv` adds up to half a second to the attack; each 1 at `decayCv` makes
 * the decay four times as long. `tune` is in semitones.
 */
export const drum = {
  type: 'drum',
  draw: 25,
  inputs: {
    trigger: { type: 'sig', gate: true },
    attackCv: { type: 'sig' },
    decayCv: { type: 'sig' },
    sound: { type: 'enum', options: sounds, default: 'kick' },
    attack: { type: 'value', cv: true, default: 0, min: 0, max: 0.5 },
    decay: { type: 'value', cv: true, default: 1, min: 0.1, max: 5 },
    tune: { type: 'value', cv: true, default: 0, min: -24, max: 24 },
  },
  outputs: { out: { type: 'sig' } },
} as const satisfies NodeManifest;
