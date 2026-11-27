import type { ModuleSpec } from '@patchable/spec';

type Options = {
  readonly spec: ModuleSpec;
  readonly context: BaseAudioContext;
};

/**
 * A unity gain per jack. It gives outside cables a fixed point to hold on to,
 * so they never touch the nodes inside.
 */
export const createJacks = ({ spec: { controls }, context }: Options) =>
  new Map(controls.map(({ id }) => [id, context.createGain()]));
