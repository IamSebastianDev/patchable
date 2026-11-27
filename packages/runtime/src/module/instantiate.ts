import { createJacks } from '../jack/create-jacks.js';
import { createNodes } from '../node/create-nodes.js';
import { connectWires } from '../wire/connect-wires.js';
import { assertSupported } from './assert-supported.js';
import { parseSpec } from './parse-spec.js';

/**
 * Turns a spec into running Web Audio. The returned handle is addressed by
 * control id, and never exposes the nodes behind it.
 */
export const instantiate = (input: unknown, context: BaseAudioContext) => {
  // Everything that can be refused is refused before anything is created.
  const spec = parseSpec(input);
  assertSupported(spec);

  const nodes = createNodes({ spec, context });
  const jacks = createJacks({ spec, context });
  connectWires({ spec, nodes, jacks });

  let disposed = false;

  /** Sends the signal of an output jack to a destination. */
  const connect = (jack: string, destination: AudioNode) => {
    if (disposed) throw new Error('The module has been disposed.');

    const outlet = jacks.get(jack);
    if (!outlet) throw new Error(`No output jack "${jack}".`);

    outlet.connect(destination);
  };

  /** Stops and disconnects everything the module created. */
  const dispose = () => {
    disposed = true;
    nodes.forEach((node) => node.dispose());
    jacks.forEach((jack) => jack.disconnect());
  };

  return { connect, dispose };
};

export type ModuleInstance = ReturnType<typeof instantiate>;
