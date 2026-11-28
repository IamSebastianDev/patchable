import { HP } from '../layout/panel-size.js';
import type { Point } from '../layout/point.js';
import { gridLines } from './grid-lines.js';

type Options = {
  /** Where the control being moved is. */
  readonly at: Point;
  readonly others: readonly Point[];
  readonly panel: { readonly width: number; readonly height: number };
  /** The space between the grid's horizontal lines, while it shows. */
  readonly grid?: number | undefined;
};

/**
 * A control lines up by its centre: with other controls, the panel's middle and,
 * while it shows, the grid, whose vertical lines are 1 HP apart.
 */
export const controlLines = ({ at, others, panel, grid }: Options) => ({
  x: [
    {
      moving: [at.x],
      targets: [
        panel.width / 2,
        ...others.map(({ x }) => x),
        ...(grid ? gridLines(panel.width, HP) : []),
      ],
    },
  ],
  y: [
    {
      moving: [at.y],
      targets: [
        panel.height / 2,
        ...others.map(({ y }) => y),
        ...(grid ? gridLines(panel.height, grid) : []),
      ],
    },
  ],
});
