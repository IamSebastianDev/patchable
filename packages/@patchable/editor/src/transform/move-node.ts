import { updateNode } from './update-node.js';

type Options = {
  readonly id: string;
  readonly x: number;
  readonly y: number;
};

/** Places a node on the board by hand, on whole pixels. */
export const moveNode = ({ id, x, y }: Options) =>
  updateNode({ id, change: (node) => ({ ...node, x: Math.round(x), y: Math.round(y) }) });
