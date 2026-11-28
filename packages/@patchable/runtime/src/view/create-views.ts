import type { NodeInstance } from '@patchable/nodes/factories';
import type { ModuleSpec, View } from '@patchable/spec';

type Options = {
  readonly spec: ModuleSpec;
  readonly nodes: ReadonlyMap<string, NodeInstance>;
};

/**
 * What each display is given by the node wired to it: the latest that has to
 * show, and nothing where no node is or it has nothing yet.
 */
export const createViews = ({ spec: { controls, wires }, nodes }: Options) =>
  new Map(
    controls.flatMap((control) => {
      if (control.kind !== 'display') return [];

      const [from = ''] = wires.find(([, to]) => to === control.id) ?? [];
      const [id = '', port] = from.split('.');
      const source = nodes.get(id);

      // A node that is looked into says nothing but views.
      // oxlint-disable-next-line typescript/no-unsafe-type-assertion
      return [[control.id, () => source?.view?.(port) as View | undefined] as const];
    }),
  );
