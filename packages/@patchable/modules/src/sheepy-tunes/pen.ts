/* Drawing outlines as steps of a path, which can be sized and turned before it is written. */
export type Point = readonly [x: number, y: number];
export type Step = readonly [command: 'M' | 'L' | 'C', ...points: Point[]];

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

type Placing = { readonly size?: number; readonly turn?: number };

/** The steps as the path of a line. */
const written = (steps: readonly Step[], { size = 1, turn = 0 }: Placing = {}) =>
  steps
    .map(([command, ...points]) => {
      const placed = points.map(([x, y]) => {
        const [px, py] = turned([x * size, y * size], turn);
        return `${px.toFixed(1)} ${py.toFixed(1)}`;
      });

      return `${command} ${placed.join(' ')}`;
    })
    .join(' ');

export const pen = { oval, curve, straight, written };
