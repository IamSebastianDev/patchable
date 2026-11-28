import type { DecalShape } from '@patchable/spec';

type Rectangle = {
  /** Half its height within the square of 100; all are as wide as the square. */
  readonly half: number;
  /** How thick its edge is, where it is cut out. */
  readonly edge?: number;
};

/** The shapes that are rectangles, and so can have their corners rounded. */
export const decalRectangles: Readonly<Partial<Record<DecalShape, Rectangle>>> = {
  square: { half: 50 },
  frame: { half: 50, edge: 18 },
  bar: { half: 11 },
};
