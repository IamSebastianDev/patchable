import type { InputBinding, NodeInstance } from '@patchable/nodes/factories';
import type { ModuleSpec } from '@patchable/spec';

type Options = {
  readonly spec: ModuleSpec;
  readonly nodes: ReadonlyMap<string, NodeInstance>;
};

/**
 * One setter per knob and slider, driving every input it is wired to. Values are
 * real units, kept within the control's range. Each starts at its default.
 */
export const createSetters = ({ spec: { controls, wires }, nodes }: Options) => {
  const inputs = new Map<string, InputBinding['set']>(
    [...nodes].flatMap(([id, node]) =>
      Object.entries(node.inputs).map(([port, { set }]) => [`${id}.${port}`, set] as const),
    ),
  );

  return new Map(
    controls.flatMap((control) => {
      if (control.kind !== 'knob' && control.kind !== 'slider') return [];

      const { id, min, max, default: initial } = control;
      const targets = wires.filter(([from]) => from === id).map(([, to]) => inputs.get(to)!);

      const set = (value: number) => {
        const clamped = Math.min(max, Math.max(min, value));
        targets.forEach((target) => target(clamped));
      };
      set(initial);

      return [[id, set] as const];
    }),
  );
};
