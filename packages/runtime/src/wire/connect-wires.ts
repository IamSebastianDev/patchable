import type { InputBinding, NodeInstance } from '@patchable/nodes/factories';
import type { ModuleSpec } from '@patchable/spec';

type Options = {
  readonly spec: ModuleSpec;
  readonly nodes: ReadonlyMap<string, NodeInstance>;
  readonly jacks: ReadonlyMap<string, AudioNode>;
};

/**
 * Wiring in two steps: first name everything that can send or receive the way a
 * spec names it, then every wire is a plain lookup on both ends.
 */
export const connectWires = ({ spec: { wires }, nodes, jacks }: Options) => {
  const sources = new Map<string, AudioNode>(
    [...nodes].flatMap(([id, { outputs }]) =>
      Object.entries(outputs).map(([port, node]) => [`${id}.${port}`, node] as const),
    ),
  );

  const nodeSinks = [...nodes].flatMap(([id, { inputs }]) =>
    Object.entries(inputs).map(([port, { connect }]) => [`${id}.${port}`, connect] as const),
  );
  const jackSinks = [...jacks].map(
    ([id, jack]) => [id, (source: AudioNode) => void source.connect(jack)] as const,
  );
  const sinks = new Map<string, InputBinding['connect']>([...nodeSinks, ...jackSinks]);

  wires.forEach(([from, to]) => sinks.get(to)!(sources.get(from)!));
};
