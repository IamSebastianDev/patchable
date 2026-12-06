import type { NodeManifest } from '@patchable/spec';

const signal = { type: 'sig' } as const;
const gate = { type: 'sig', gate: true } as const;

/**
 * A game controller. The sticks (`lx`, `ly`, `rx`, `ry`) run from -1 to 1, up
 * and right being above zero, with the middle `deadZone` of each stick reading as
 * zero. The triggers `l2` and `r2` run from 0 to 1, both smoothed a little, and
 * every other button is a gate. Face buttons are named by where they sit: `a` at
 * the bottom, `b` right, `x` left and `y` on top. `view` is a menu to pick the
 * controller on a display. What arrives at `strong` and `weak` shakes the motors
 * of the controller, 0 to 1, as loud as the signal is: the strong one is the heavy,
 * low motor and the weak one the light, high motor.
 */
export const gamepad = {
  type: 'gamepad',
  draw: 10,
  inputs: {
    deadZone: { type: 'value', default: 0.1, min: 0, max: 0.9 },
    strong: signal,
    weak: signal,
  },
  outputs: {
    lx: signal,
    ly: signal,
    rx: signal,
    ry: signal,
    l2: signal,
    r2: signal,
    l1: gate,
    r1: gate,
    l3: gate,
    r3: gate,
    a: gate,
    b: gate,
    x: gate,
    y: gate,
    up: gate,
    down: gate,
    left: gate,
    right: gate,
    view: { type: 'view' },
  },
} as const satisfies NodeManifest;
