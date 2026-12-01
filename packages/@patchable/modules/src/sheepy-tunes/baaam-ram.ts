import { pen, type Point } from './pen.js';
import { wool } from './wool.js';

/** A curl that winds in on itself, to the left or the right. */
const horn = (side: -1 | 1) => {
  const [start, ...rest] = Array.from({ length: 22 }, (_, index): Point => {
    const angle = index * 0.35;
    const radius = 9 - angle * 1.05;

    return [-side * radius * Math.cos(angle + Math.PI), radius * Math.sin(angle + Math.PI)];
  });

  return pen.written(pen.straight(start!, ...rest));
};

const drawn = (id: string, x: number, y: number, width: number, d: string) =>
  ({ id, kind: 'line', x, y, d, width, color: 'chalk', locked: true }) as const;

/**
 * The big sheep, whose face is the Shape knob: wool, ears and, as it is one that
 * butts, a ram's horns.
 */
export const baaamRam = [
  drawn('wool', 60, 128, 1.4, pen.written(wool({ rx: 34, ry: 34, bumps: 15 }))),
  drawn(
    'ears',
    60,
    128,
    1.2,
    pen.written([
      ...pen.oval({ x: -38, y: 8, rx: 10, ry: 4.6, tilt: -28 }),
      ...pen.oval({ x: 38, y: 8, rx: 10, ry: 4.6, tilt: 28 }),
    ]),
  ),
  drawn('horn_left', 18, 97, 1.2, horn(-1)),
  drawn('horn_right', 102, 97, 1.2, horn(1)),
];
