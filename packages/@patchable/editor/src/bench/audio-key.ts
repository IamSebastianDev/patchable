import type { ModuleSpec } from '@patchable/spec';

/** Everything about a spec that can be heard. Looks are left out. */
export const audioKey = ({ controls, nodes, wires }: ModuleSpec) =>
  JSON.stringify({
    controls: controls.map(({ label: _label, x: _x, y: _y, ...heard }) => heard),
    nodes: nodes.map(({ x: _x, y: _y, ...heard }) => heard),
    wires,
  });
