/*
 * Sheep heads as outlines: scalloped wool around a face with a fringe, droopy
 * ears and whatever eyes it woke up with. Each is drawn about its own middle,
 * ten pixels out, and then sized and turned.
 */
import { pen, type Point, type Step } from './pen.js';
import { wool } from './wool.js';

const shut = (x: number, y: number) =>
  pen.curve([x - 1.5, y], [x - 1, y + 1.4], [x + 1, y + 1.4], [x + 1.5, y]);
const dot = (x: number, y: number) => pen.oval({ x, y, rx: 0.5 });
const ring = (x: number, y: number) => [
  ...pen.oval({ x, y, rx: 1.6 }),
  ...pen.oval({ x, y, rx: 0.4 }),
];
const cross = (x: number, y: number) => [
  ...pen.straight([x - 1.1, y - 1.1], [x + 1.1, y + 1.1]),
  ...pen.straight([x + 1.1, y - 1.1], [x - 1.1, y + 1.1]),
];
const spiral = (x: number, y: number) => {
  const [start, ...rest] = Array.from({ length: 22 }, (_, index): Point => {
    const angle = index * 0.5;
    return [x + angle * 0.19 * Math.cos(angle), y + angle * 0.19 * Math.sin(angle)];
  });

  return pen.straight(start!, ...rest);
};

const eyes = {
  asleep: [...shut(-2.6, 1), ...shut(2.6, 1)],
  wink: [...shut(-2.6, 1), ...ring(2.6, 1)],
  cyclops: [
    ...pen.oval({ x: 0, y: 0.6, rx: 2.6, ry: 2.2 }),
    ...pen.oval({ x: 0.4, y: 0.8, rx: 0.8 }),
  ],
  three: [...dot(-3, 1.4), ...dot(3, 1.4), ...ring(0, -0.6)],
  dead: [...cross(-2.6, 1), ...cross(2.6, 1)],
  dizzy: [...spiral(-2.6, 0.8), ...dot(2.8, 1.2)],
  stare: [...ring(-2.4, 0.8), ...pen.oval({ x: 2.8, y: 0.6, rx: 2.2 }), ...dot(2.8, 0.6)],
};

const nose = [
  ...pen.curve([-1, 3.4], [-0.6, 4.4], [0, 4.4], [0, 4.4]),
  ...pen.curve([1, 3.4], [0.6, 4.4], [0, 4.4], [0, 4.4]),
  ...pen.straight([0, 4.4], [0, 5.4]),
];

const tongue = [
  ...pen.curve([-1.2, 5.8], [-1.2, 9], [1.4, 9], [1.2, 5.8]),
  ...pen.straight([0, 5.8], [0, 7.6]),
];

const head = (face: keyof typeof eyes, cheeky: boolean): Step[] => [
  ...wool({ rx: 10, ry: 8.6, bumps: 11 }),
  ...pen.oval({ x: 0, y: 1.8, rx: 6.2, ry: 5.6 }),
  // The fringe, hanging over the face.
  ...pen.curve([-5.4, -1], [-5.4, -5], [-1.8, -5], [-1.8, -2.6]),
  ...pen.curve([-1.8, -2.6], [-1.6, -5.4], [2.2, -5.4], [2, -2.8]),
  ...pen.curve([2, -2.8], [2.4, -5], [5.6, -4.6], [5.4, -1]),
  ...pen.oval({ x: -8.6, y: 1.4, rx: 3.6, ry: 1.7, tilt: -22 }),
  ...pen.oval({ x: 8.6, y: 1.4, rx: 3.6, ry: 1.7, tilt: 22 }),
  ...eyes[face],
  ...nose,
  ...(cheeky ? tongue : []),
];

type Sheep = {
  readonly id: string;
  readonly x: number;
  readonly y: number;
  readonly size: number;
  readonly turn: number;
  readonly face: keyof typeof eyes;
  /** Whether its tongue is out. */
  readonly cheeky?: boolean;
};

/** One head as a part of a panel. */
export const sheep = ({ id, x, y, size, turn, face, cheeky = false }: Sheep) => ({
  kind: 'line' as const,
  id,
  x,
  y,
  locked: true,
  d: pen.written(head(face, cheeky), { size, turn }),
  width: 0.7,
  color: 'chalk' as const,
});
