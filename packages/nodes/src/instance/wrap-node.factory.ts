import type { InputBinding } from './input-binding.factory.js';
import type { Params } from './node-instance.factory.js';
import { startNode } from './start-node.factory.js';

type Wrapped = {
  readonly node: AudioNode;
  readonly inputs: Readonly<Record<string, InputBinding>>;
  readonly params?: Params | undefined;
};

/** Turns a single Web Audio node into a running instance with its starting values. */
export const wrapNode = ({ node, inputs, params = {} }: Wrapped) => {
  Object.entries(params).forEach(([name, value]) => inputs[name]?.set?.(value));

  return { inputs, outputs: { out: node }, dispose: startNode(node) };
};
