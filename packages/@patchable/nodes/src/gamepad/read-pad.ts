import type { Pad } from './gamepad-source.js';

/** Where each button sits in the browser's standard layout. */
const GATES = {
  a: 0,
  b: 1,
  x: 2,
  y: 3,
  l1: 4,
  r1: 5,
  l3: 10,
  r3: 11,
  up: 12,
  down: 13,
  left: 14,
  right: 15,
} as const;

/** Where the triggers sit, which say how far they are pulled. */
const TRIGGERS = { l2: 6, r2: 7 } as const;

type Options = {
  /** Left out when there is none, which reads as nothing touched. */
  readonly pad: Pad | undefined;
  readonly deadZone: number;
};

/**
 * A stick with the middle of its travel taken out, round rather than square, and
 * the rest stretched so that it still starts at zero and reaches all the way. The
 * browser counts down as above zero, which is turned over here.
 */
const stick = ([across = 0, down = 0]: readonly number[], deadZone: number) => {
  const far = Math.hypot(across, down);
  if (far <= deadZone) return [0, 0] as const;

  const scale = Math.min(1, (far - deadZone) / (1 - deadZone)) / far;

  return [across * scale, -down * scale] as const;
};

/** What each smooth output and each gate of a gamepad node stands at. */
export const readPad = ({ pad, deadZone }: Options) => {
  const { axes = [], buttons = [] } = pad ?? {};
  const [lx, ly] = stick(axes.slice(0, 2), deadZone);
  const [rx, ry] = stick(axes.slice(2, 4), deadZone);
  const pulled = (at: number) => buttons[at] ?? 0;

  return {
    smooth: { lx, ly, rx, ry, l2: pulled(TRIGGERS.l2), r2: pulled(TRIGGERS.r2) },
    gates: Object.fromEntries(
      Object.entries(GATES).map(([name, at]) => [name, Number(pulled(at) > 0.5)]),
    ),
  };
};
