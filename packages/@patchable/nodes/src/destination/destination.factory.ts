import type { NodeFactory } from '../instance/node-instance.factory.js';
import { signalInput } from '../instance/signal-input.factory.js';

/**
 * The node belongs to the context, so there is nothing to create or dispose.
 * Whatever feeds it disconnects itself.
 */
export const createDestination: NodeFactory = (context) => ({
  inputs: { in: signalInput(context.destination) },
  outputs: {},
  dispose: () => undefined,
});
