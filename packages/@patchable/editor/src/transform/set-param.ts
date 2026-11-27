import { updateNode } from './update-node.js';

type Options = {
  readonly id: string;
  readonly name: string;
  /** `undefined` goes back to the default of the node. */
  readonly value: number | string | undefined;
};

export const setParam = ({ id, name, value }: Options) =>
  updateNode({
    id,
    change: ({ params = {}, ...node }) => {
      const { [name]: _, ...others } = params;
      const next = value === undefined ? others : { ...others, [name]: value };

      return Object.keys(next).length > 0 ? { ...node, params: next } : node;
    },
  });
