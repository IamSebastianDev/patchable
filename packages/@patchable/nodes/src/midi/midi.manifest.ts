import type { NodeManifest } from '@patchable/spec';

const signal = { type: 'sig' } as const;
const pulse = { type: 'sig', gate: true } as const;

/**
 * What a MIDI device plays, one note at a time, the latest key held winning.
 * `pitch` is 1 per octave from middle C; `gate` is up while a key is down and
 * `trigger` pulses with each new one. `velocity` and `mod` (the wheel) run from
 * 0 to 1, `bend` from -1 to 1, and `control` follows the controller numbered
 * `ccNumber`. `clock` pulses every sixteenth of the device's clock. `view` is
 * a menu to pick the device and channel on a display.
 */
export const midi = {
  type: 'midi',
  draw: 20,
  inputs: {
    ccNumber: { type: 'value', default: 74, min: 0, max: 127 },
  },
  outputs: {
    pitch: signal,
    gate: pulse,
    trigger: pulse,
    velocity: signal,
    bend: signal,
    mod: signal,
    control: signal,
    clock: pulse,
    view: { type: 'view' },
  },
} as const satisfies NodeManifest;
