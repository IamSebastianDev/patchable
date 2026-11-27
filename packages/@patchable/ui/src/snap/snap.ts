import type { Point } from '../layout/point.js';

/**
 * What may line up along one axis: positions on the thing being dragged, and the
 * positions they would be glad to share. Kept in pairs, so that edges only meet
 * edges and pins only meet pins.
 */
export type Lines = readonly {
  readonly moving: readonly number[];
  readonly targets: readonly number[];
}[];

/** The lines something has lined up on, if any. */
export type Guides = {
  readonly x?: number | undefined;
  readonly y?: number | undefined;
};

type Options = {
  readonly x: Lines;
  readonly y: Lines;
  /** How far the drag has gone. */
  readonly by: Point;
  /** How near is near enough to be pulled in. */
  readonly reach: number;
};

/** The smallest correction that lines something up, and where that line is. */
const nearest = (lines: Lines, by: number, reach: number) =>
  lines
    .flatMap(({ moving, targets }) =>
      moving.flatMap((from) =>
        targets.map((target) => ({ target, correction: target - (from + by) })),
      ),
    )
    .filter(({ correction }) => Math.abs(correction) <= reach)
    .toSorted((a, b) => Math.abs(a.correction) - Math.abs(b.correction))[0];

/** Adjusts a drag so that it lines up with what is close, each axis on its own. */
export const snap = ({ x, y, by, reach }: Options) => {
  const across = nearest(x, by.x, reach);
  const down = nearest(y, by.y, reach);

  return {
    by: { x: by.x + (across?.correction ?? 0), y: by.y + (down?.correction ?? 0) },
    guides: { x: across?.target, y: down?.target },
  };
};
