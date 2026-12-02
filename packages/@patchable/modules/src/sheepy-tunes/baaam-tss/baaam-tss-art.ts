import { chalk } from '../chalk.js';
import { pen } from '../pen.js';
import { wool } from '../wool.js';

/** A top hat: its brim, its crown and the band around it. */
const hat = [
  ...pen.oval({ x: 0, y: 0, rx: 14, ry: 3 }),
  ...pen.straight([-8, -2], [-9, -17], [9, -17], [8, -2]),
  ...pen.straight([-8.4, -7], [8.4, -7]),
];

/** A sheep in a hat, whose face is the Metal knob. */
export const baaamTssArt = [
  chalk('wool', 60, 130, 1.4, pen.written(wool({ rx: 32, ry: 30, bumps: 13 }))),
  chalk(
    'ears',
    60,
    130,
    1.2,
    pen.written([
      ...pen.oval({ x: -36, y: 10, rx: 10, ry: 4.6, tilt: -34 }),
      ...pen.oval({ x: 36, y: 10, rx: 10, ry: 4.6, tilt: 34 }),
    ]),
  ),
  chalk('hat', 88, 98, 1.2, pen.written(hat, { turn: 28 })),
];
