import { manifests, type NodeType } from '@patchable/nodes';
import { factories, type NodeInstance } from '@patchable/nodes/factories';
import { type Issue, type ModuleSpec, validate } from '@patchable/spec';

/** A running module. Callers address it by control id and never see its nodes. */
export interface ModuleInstance {
  /** Sends the signal of an output jack to a destination. */
  connect(jack: string, destination: AudioNode): void;
  /** Stops and disconnects everything the module created. */
  dispose(): void;
}

export class SpecError extends Error {
  override readonly name = 'SpecError';
  readonly issues: readonly Issue[];

  constructor(issues: readonly Issue[]) {
    super(`Invalid module spec: ${issues.map((issue) => issue.message).join(' ')}`);
    this.issues = issues;
  }
}

/** Valid specs that use something the runtime cannot do yet are refused up front. */
function assertSupported(spec: ModuleSpec): void {
  for (const control of spec.controls) {
    if (control.kind !== 'jack' || control.dir !== 'out') {
      throw new Error(`Control "${control.id}": only output jacks are supported so far.`);
    }
  }
}

function isNodeType(type: string): type is NodeType {
  return Object.hasOwn(manifests, type);
}

export function instantiate(input: unknown, context: BaseAudioContext): ModuleInstance {
  const result = validate(input, manifests);
  if (!result.ok) throw new SpecError(result.issues);
  const { spec } = result;
  assertSupported(spec);

  const nodes = new Map<string, NodeInstance>();
  const jacks = new Map<string, GainNode>();
  let disposed = false;

  const dispose = (): void => {
    disposed = true;
    for (const node of nodes.values()) node.dispose();
    for (const jack of jacks.values()) jack.disconnect();
  };

  const wire = (from: string, to: string): void => {
    const [fromId = '', fromPort = ''] = from.split('.');
    const [toId = '', toPort] = to.split('.');
    const source = nodes.get(fromId)?.outputs[fromPort];
    if (!source) throw new Error(`Wire ${from} → ${to}: unsupported source.`);

    if (toPort === undefined) {
      const jack = jacks.get(toId);
      if (jack) source.connect(jack);
      return;
    }
    const target = nodes.get(toId)?.inputs[toPort];
    if (target?.type === 'sig') source.connect(target.node);
    else if (target?.type === 'param') source.connect(target.param);
    else throw new Error(`Wire ${from} → ${to}: unsupported target.`);
  };

  try {
    for (const node of spec.nodes) {
      // Validation has already rejected unknown types; this narrows the string.
      if (!isNodeType(node.type)) continue;
      nodes.set(node.id, factories[node.type](context, node.params));
    }
    for (const control of spec.controls) jacks.set(control.id, context.createGain());
    for (const [from, to] of spec.wires) wire(from, to);
  } catch (error) {
    dispose();
    throw error;
  }

  return {
    connect(jack, destination) {
      if (disposed) throw new Error('The module has been disposed.');
      const outlet = jacks.get(jack);
      if (!outlet) throw new Error(`No output jack "${jack}".`);
      outlet.connect(destination);
    },
    dispose,
  };
}
