import type { Point } from '../layout/point.js';

type Options = {
  /** Where the control being moved is. */
  readonly at: Point;
  readonly others: readonly Point[];
  readonly panel: { readonly width: number; readonly height: number };
};

/** A control lines up by its centre: with other controls, and the panel's middle. */
export const controlLines = ({ at, others, panel }: Options) => ({
  x: [{ moving: [at.x], targets: [panel.width / 2, ...others.map(({ x }) => x)] }],
  y: [{ moving: [at.y], targets: [panel.height / 2, ...others.map(({ y }) => y)] }],
});
