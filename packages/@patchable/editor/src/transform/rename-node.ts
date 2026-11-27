import { IdSchema, type ModuleSpec } from '@patchable/spec';
import * as v from 'valibot';

type Options = {
  readonly from: string;
  readonly to: string;
};

/** Like renaming a control: wires follow, and a bad or taken name changes nothing. */
export const renameNode =
  ({ from, to }: Options) =>
  (spec: ModuleSpec) => {
    const taken = spec.nodes.some(({ id }) => id === to);
    if (taken || !v.is(IdSchema, to)) return spec;

    const renamed = (endpoint: string) =>
      endpoint.startsWith(`${from}.`) ? `${to}${endpoint.slice(from.length)}` : endpoint;

    return {
      ...spec,
      nodes: spec.nodes.map((node) => (node.id === from ? { ...node, id: to } : node)),
      wires: spec.wires.map(([a, b]) => [renamed(a), renamed(b)] satisfies [string, string]),
    };
  };
