import { toHalf } from './to-half.js';
import { updateNode } from './update-node.js';

type Options = {
  readonly id: string;
  readonly x: number;
  readonly y: number;
};

/** Places a node on the board by hand, on half pixels. */
export const moveNode = ({ id, x, y }: Options) =>
  updateNode({ id, change: (node) => ({ ...node, x: toHalf(x), y: toHalf(y) }) });
