import { factories, type NodeFactory } from '@patchable/nodes/factories';
import type { ModuleSpec } from '@patchable/spec';

// Specs name node types as plain strings. Validation has vouched for them.
const registry: Readonly<Record<string, NodeFactory>> = factories;

type Options = {
  readonly spec: ModuleSpec;
  readonly context: BaseAudioContext;
};

/** One running node per spec node, keyed by node id. */
export const createNodes = ({ spec: { nodes }, context }: Options) =>
  new Map(nodes.map(({ id, type, params, code }) => [id, registry[type]!(context, params, code)]));
