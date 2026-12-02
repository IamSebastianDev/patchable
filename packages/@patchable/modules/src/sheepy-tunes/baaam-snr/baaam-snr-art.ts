import { chalk } from '../chalk.js';
import { pen, type Point } from '../pen.js';

/** Wool standing on end: out to a tip and back, all the way round. */
const bristles = () => {
  const tips = 18;
  const [start, ...rest] = Array.from({ length: tips * 2 + 1 }, (_, index): Point => {
    const angle = (index * Math.PI) / tips;
    const radius = index % 2 ? 42 : 31;

    return [radius * Math.cos(angle), radius * Math.sin(angle)];
  });

  return pen.written(pen.straight(start!, ...rest));
};

/** A sheep that has had a fright, whose face is the Snap knob. */
export const baaamSnrArt = [
  chalk('wool', 60, 128, 1.4, bristles()),
  chalk(
    'ears',
    60,
    128,
    1.2,
    pen.written([
      ...pen.oval({ x: -40, y: -22, rx: 10, ry: 4.6, tilt: 40 }),
      ...pen.oval({ x: 40, y: -22, rx: 10, ry: 4.6, tilt: -40 }),
    ]),
  ),
];
