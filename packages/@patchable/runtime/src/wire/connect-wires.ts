import type { InputBinding, NodeInstance } from '@patchable/nodes/factories';
import type { ModuleSpec } from '@patchable/spec';

type Options = {
  readonly spec: ModuleSpec;
  readonly nodes: ReadonlyMap<string, NodeInstance>;
  readonly jacks: ReadonlyMap<string, AudioNode>;
  /** What only sends: wires start there and none end. */
  readonly buttons: ReadonlyMap<string, AudioNode>;
  /** What only listens: wires end there and none start. */
  readonly lamps: ReadonlyMap<string, AudioNode>;
};

/**
 * Wires up the signals. Everything that can send or receive is first named the
 * way a spec names it; a wire is then a plain lookup on both ends. Wires from
 * knobs carry no signal and are left to the setters.
 */
export const connectWires = ({ spec: { wires }, nodes, jacks, buttons, lamps }: Options) => {
  // Seen from inside, an input jack is a source like any node output.
  const sources = new Map<string, AudioNode>([
    ...jacks,
    ...buttons,
    ...[...nodes].flatMap(([id, { outputs }]) =>
      Object.entries(outputs).map(([port, node]) => [`${id}.${port}`, node] as const),
    ),
  ]);

  const nodeSinks = [...nodes].flatMap(([id, { inputs }]) =>
    Object.entries(inputs).map(([port, { connect }]) => [`${id}.${port}`, connect] as const),
  );
  const plainSinks = [...jacks, ...lamps].map(
    ([id, jack]) => [id, (source: AudioNode) => void source.connect(jack)] as const,
  );
  const sinks = new Map<string, InputBinding['connect']>([...nodeSinks, ...plainSinks]);

  // What ends on a screen or a display is no signal, and has nothing to connect to.
  wires.forEach(([from, to]) => {
    const source = sources.get(from);
    if (source) sinks.get(to)?.(source);
  });
};
