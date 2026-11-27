import type { ControlModel, NodeModel } from '@patchable/editor';
import type { Point } from '../layout/point.js';
import { toHalf } from '../shared/to-half.js';

/** Gives a control or node a place of its own. */
export const moveTo = ({ x, y }: ControlModel | NodeModel, to: Point) => {
  x.set(toHalf(to.x));
  y.set(toHalf(to.y));
};
