import type { NodeFactory } from '../instance/node-instance.factory.js';
import { signalInput } from '../instance/signal-input.factory.js';
import { outputBus } from './output-bus.js';

/**
 * The bus belongs to the context and is shared, so there is nothing to dispose.
 * Whatever feeds it disconnects itself.
 */
export const createDestination: NodeFactory = (context) => ({
  inputs: { in: signalInput(outputBus(context).input) },
  outputs: {},
  dispose: () => undefined,
});
