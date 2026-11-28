import type { NodeInstance } from '@patchable/nodes/factories';
import type { ModuleSpec } from '@patchable/spec';
import type { Inlet } from '../jack/create-inlet.js';

type Options = {
  readonly spec: ModuleSpec;
  readonly nodes: ReadonlyMap<string, NodeInstance>;
  readonly inlets: ReadonlyMap<string, Inlet>;
};

/**
 * Returns the function that tells each node that asks which of its inputs have
 * something patched to them, as things stand: a cable in a jack wired there, or
 * in the one that jack is normalled to, or another node. A button is no patch.
 */
export const tellPatched = ({ spec: { controls, wires }, nodes, inlets }: Options) => {
  const normals = new Map(
    controls.flatMap((control) =>
      control.kind === 'jack' && control.normal ? [[control.id, control.normal] as const] : [],
    ),
  );

  // What has been looked at is not looked at again, so normals may go in a ring.
  const live = (from: string, seen: ReadonlySet<string> = new Set()): boolean => {
    if (from.includes('.')) return true;
    if (seen.has(from)) return false;
    if (inlets.get(from)?.occupied()) return true;

    const normal = normals.get(from);
    return normal !== undefined && live(normal, new Set([...seen, from]));
  };

  return () =>
    nodes.forEach((node, id) => {
      node.tellPatched?.(
        Object.fromEntries(
          Object.keys(node.inputs).map((port) => [
            port,
            wires.some(([from, to]) => to === `${id}.${port}` && live(from)),
          ]),
        ),
      );
    });
};
