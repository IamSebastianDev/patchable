export type InputBinding =
  | { readonly type: 'sig'; readonly node: AudioNode }
  | { readonly type: 'param'; readonly param: AudioParam }
  | { readonly type: 'value'; readonly set: (value: number) => void }
  | { readonly type: 'enum'; readonly set: (value: string) => void };

/** A created node, addressed by the port names of its manifest. */
export interface NodeInstance {
  readonly inputs: Readonly<Record<string, InputBinding>>;
  readonly outputs: Readonly<Record<string, AudioNode>>;
  /** Stops and disconnects the node. */
  dispose(): void;
}

/** Starting values for `param`, `value` and `enum` inputs. */
export type Params = Readonly<Record<string, number | string>>;

export type NodeFactory = (context: BaseAudioContext, params?: Params) => NodeInstance;

export const sig = (node: AudioNode): InputBinding => ({ type: 'sig', node });

export const param = (target: AudioParam): InputBinding => ({ type: 'param', param: target });

export function enumeration<T extends string>(
  options: readonly T[],
  assign: (value: T) => void,
): InputBinding {
  return {
    type: 'enum',
    set(value) {
      const option = options.find((candidate) => candidate === value);
      if (option === undefined) throw new RangeError(`Unknown option "${value}".`);
      assign(option);
    },
  };
}

function applyParam(binding: InputBinding | undefined, name: string, value: number | string): void {
  if (binding?.type === 'param' && typeof value === 'number') binding.param.value = value;
  else if (binding?.type === 'value' && typeof value === 'number') binding.set(value);
  else if (binding?.type === 'enum' && typeof value === 'string') binding.set(value);
  else throw new TypeError(`Cannot set input "${name}" to ${JSON.stringify(value)}.`);
}

/** Wraps a single Web Audio node and applies its starting values. */
export function wrap(
  node: AudioNode,
  inputs: Record<string, InputBinding>,
  params: Params = {},
): NodeInstance {
  for (const [name, value] of Object.entries(params)) {
    applyParam(Object.hasOwn(inputs, name) ? inputs[name] : undefined, name, value);
  }
  const source = node instanceof AudioScheduledSourceNode ? node : undefined;
  source?.start();
  let disposed = false;
  return {
    inputs,
    outputs: { out: node },
    dispose() {
      if (disposed) return;
      disposed = true;
      source?.stop();
      node.disconnect();
    },
  };
}
