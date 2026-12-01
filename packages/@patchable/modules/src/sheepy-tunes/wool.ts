import type { Point, Step } from './pen.js';

type Wool = { readonly rx: number; readonly ry: number; readonly bumps: number };

/** A cloud: round bumps one after another around an oval. */
export const wool = ({ rx, ry, bumps }: Wool): Step[] => {
  const step = (2 * Math.PI) / bumps;
  const on = (angle: number, grow = 1): Point => [
    rx * grow * Math.cos(angle),
    ry * grow * Math.sin(angle),
  ];

  return [
    ['M', on(0)],
    ...Array.from({ length: bumps }, (_, index): Step => {
      const [from, to] = [index * step, (index + 1) * step];
      return ['C', on(from - step * 0.08, 1.34), on(to + step * 0.08, 1.34), on(to)];
    }),
  ];
};
