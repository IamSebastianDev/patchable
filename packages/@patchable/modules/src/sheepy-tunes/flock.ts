/*
 * Sheep heads as outlines: scalloped wool around a face with a fringe, droopy
 * ears and whatever eyes it woke up with. Each is drawn about its own middle,
 * ten pixels out, and then sized and turned.
 */
type Point = readonly [x: number, y: number];
type Step = readonly [command: 'M' | 'L' | 'C', ...points: Point[]];

/** How far a cubic's handles reach to round a quarter circle. */
const ROUND = 0.5523;

const radians = (degrees: number) => (degrees * Math.PI) / 180;

const turned = ([x, y]: Point, degrees: number): Point => {
  const cos = Math.cos(radians(degrees));
  const sin = Math.sin(radians(degrees));

  return [x * cos - y * sin, x * sin + y * cos];
};

type Oval = { x: number; y: number; rx: number; ry?: number; tilt?: number };

const oval = ({ x, y, rx, ry = rx, tilt = 0 }: Oval): Step[] => {
  const at = (across: number, down: number): Point => {
    const [dx, dy] = turned([across, down], tilt);
    return [x + dx, y + dy];
  };
  const [kx, ky] = [rx * ROUND, ry * ROUND];

  return [
    ['M', at(rx, 0)],
    ['C', at(rx, ky), at(kx, ry), at(0, ry)],
    ['C', at(-kx, ry), at(-rx, ky), at(-rx, 0)],
    ['C', at(-rx, -ky), at(-kx, -ry), at(0, -ry)],
    ['C', at(kx, -ry), at(rx, -ky), at(rx, 0)],
  ];
};

const curve = (from: Point, a: Point, b: Point, to: Point): Step[] => [
  ['M', from],
  ['C', a, b, to],
];

const straight = (from: Point, ...to: Point[]): Step[] => [
  ['M', from],
  ...to.map((point): Step => ['L', point]),
];

/** A place on the wool's oval, or past it. */
const onWool = (angle: number, grow = 1): Point => [
  10 * grow * Math.cos(angle),
  8.6 * grow * Math.sin(angle),
];

/** A cloud: round bumps one after another around an oval. */
const wool = (): Step[] => {
  const bumps = 11;
  const step = (2 * Math.PI) / bumps;

  return [
    ['M', onWool(0)],
    ...Array.from({ length: bumps }, (_, index): Step => {
      const [from, to] = [index * step, (index + 1) * step];
      return ['C', onWool(from - step * 0.08, 1.34), onWool(to + step * 0.08, 1.34), onWool(to)];
    }),
  ];
};

const shut = (x: number, y: number) =>
  curve([x - 1.5, y], [x - 1, y + 1.4], [x + 1, y + 1.4], [x + 1.5, y]);
const dot = (x: number, y: number) => oval({ x, y, rx: 0.5 });
const ring = (x: number, y: number) => [...oval({ x, y, rx: 1.6 }), ...oval({ x, y, rx: 0.4 })];
const cross = (x: number, y: number) => [
  ...straight([x - 1.1, y - 1.1], [x + 1.1, y + 1.1]),
  ...straight([x + 1.1, y - 1.1], [x - 1.1, y + 1.1]),
];
const spiral = (x: number, y: number) => {
  const [start, ...rest] = Array.from({ length: 22 }, (_, index): Point => {
    const angle = index * 0.5;
    return [x + angle * 0.19 * Math.cos(angle), y + angle * 0.19 * Math.sin(angle)];
  });

  return straight(start!, ...rest);
};

const eyes = {
  asleep: [...shut(-2.6, 1), ...shut(2.6, 1)],
  wink: [...shut(-2.6, 1), ...ring(2.6, 1)],
  cyclops: [...oval({ x: 0, y: 0.6, rx: 2.6, ry: 2.2 }), ...oval({ x: 0.4, y: 0.8, rx: 0.8 })],
  three: [...dot(-3, 1.4), ...dot(3, 1.4), ...ring(0, -0.6)],
  dead: [...cross(-2.6, 1), ...cross(2.6, 1)],
  dizzy: [...spiral(-2.6, 0.8), ...dot(2.8, 1.2)],
  stare: [...ring(-2.4, 0.8), ...oval({ x: 2.8, y: 0.6, rx: 2.2 }), ...dot(2.8, 0.6)],
};

const nose = [
  ...curve([-1, 3.4], [-0.6, 4.4], [0, 4.4], [0, 4.4]),
  ...curve([1, 3.4], [0.6, 4.4], [0, 4.4], [0, 4.4]),
  ...straight([0, 4.4], [0, 5.4]),
];

const tongue = [
  ...curve([-1.2, 5.8], [-1.2, 9], [1.4, 9], [1.2, 5.8]),
  ...straight([0, 5.8], [0, 7.6]),
];

const head = (face: keyof typeof eyes, cheeky: boolean): Step[] => [
  ...wool(),
  ...oval({ x: 0, y: 1.8, rx: 6.2, ry: 5.6 }),
  // The fringe, hanging over the face.
  ...curve([-5.4, -1], [-5.4, -5], [-1.8, -5], [-1.8, -2.6]),
  ...curve([-1.8, -2.6], [-1.6, -5.4], [2.2, -5.4], [2, -2.8]),
  ...curve([2, -2.8], [2.4, -5], [5.6, -4.6], [5.4, -1]),
  ...oval({ x: -8.6, y: 1.4, rx: 3.6, ry: 1.7, tilt: -22 }),
  ...oval({ x: 8.6, y: 1.4, rx: 3.6, ry: 1.7, tilt: 22 }),
  ...eyes[face],
  ...nose,
  ...(cheeky ? tongue : []),
];

type Sheep = {
  readonly x: number;
  readonly y: number;
  readonly size: number;
  readonly turn: number;
  readonly face: keyof typeof eyes;
  /** Whether its tongue is out. */
  readonly cheeky?: boolean;
};

const outline = ({ size, turn, face, cheeky = false }: Sheep) =>
  head(face, cheeky)
    .map(([command, ...points]) => {
      const placed = points.map(([x, y]) => {
        const [px, py] = turned([x * size, y * size], turn);
        return `${px.toFixed(1)} ${py.toFixed(1)}`;
      });

      return `${command} ${placed.join(' ')}`;
    })
    .join(' ');

/** Where there is room between the hardware. */
const sheep: readonly Sheep[] = [
  { x: 11, y: 29, size: 0.75, turn: -18, face: 'asleep' },
  { x: 109, y: 28, size: 0.7, turn: 24, face: 'dead' },
  { x: 51, y: 137, size: 0.9, turn: -10, face: 'cyclops' },
  { x: 108, y: 141, size: 0.8, turn: 16, face: 'dizzy', cheeky: true },
  { x: 11, y: 212, size: 0.6, turn: 90, face: 'wink' },
  { x: 17, y: 259, size: 1, turn: 12, face: 'three' },
  { x: 60, y: 258, size: 0.85, turn: 180, face: 'asleep' },
  { x: 101, y: 257, size: 1.05, turn: -14, face: 'stare', cheeky: true },
];

/** The flock as parts of a panel, one line to a head. */
export const flock = sheep.map((one, index) => ({
  kind: 'line' as const,
  id: `sheep${index + 1}`,
  x: one.x,
  y: one.y,
  locked: true,
  d: outline(one),
  width: 0.7,
  color: 'chalk' as const,
}));
