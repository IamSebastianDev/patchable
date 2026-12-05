import type { ModuleSpec } from '@patchable/spec';
import { createInlet } from './create-inlet.js';
import { createOutlet } from './create-outlet.js';

type Options = {
  readonly spec: ModuleSpec;
  readonly context: BaseAudioContext;
  /** Told as a cable comes or goes at any input. */
  readonly changed?: () => void;
};

/**
 * A unity gain per jack. It gives outside cables a fixed point to hold on to,
 * so they never touch the nodes inside.
 */
export const createJacks = ({ spec: { controls }, context, changed }: Options) => {
  const jacks = controls.flatMap((control) => (control.kind === 'jack' ? [control] : []));
  const nodes = new Map(jacks.map(({ id }) => [id, context.createGain()]));

  // Inputs and outputs are used from outside in different ways.
  const inlets = new Map(
    jacks
      .filter(({ dir }) => dir === 'in')
      .map(({ id, normal = '' }) => [
        id,
        createInlet({ node: nodes.get(id)!, normal: nodes.get(normal), changed }),
      ]),
  );
  const outlets = new Map(
    jacks
      .filter(({ dir }) => dir === 'out')
      .map(({ id, normal = '' }) => [
        id,
        createOutlet({ node: nodes.get(id)!, normal: nodes.get(normal) }),
      ]),
  );

  return { nodes, inlets, outlets };
};
