import type { NodeInstance } from '@patchable/nodes/factories';
import type { ModuleSpec } from '@patchable/spec';

type Options = {
  readonly spec: ModuleSpec;
  readonly nodes: ReadonlyMap<string, NodeInstance>;
};

/**
 * What each screen is to draw: the latest the node wired to it has seen, and
 * nothing where none is or it has seen nothing yet.
 */
export const createScreens = ({ spec: { controls, wires }, nodes }: Options) =>
  new Map(
    controls.flatMap((control) => {
      if (control.kind !== 'screen') return [];

      const [from = ''] = wires.find(([, to]) => to === control.id) ?? [];
      const watcher = nodes.get(from.split('.')[0]!);

      return [[control.id, () => watcher?.frame?.()] as const];
    }),
  );
