import type { InputBinding, NodeInstance } from '@patchable/nodes/factories';
import type { ModuleSpec } from '@patchable/spec';

type Options = {
  readonly spec: ModuleSpec;
  readonly nodes: ReadonlyMap<string, NodeInstance>;
  readonly context: BaseAudioContext;
};

/**
 * One setter per knob, slider and switch, driving every input it is wired to.
 * Knobs and sliders take real units, kept within their range; a switch takes the
 * number of an option. Each starts at its default.
 *
 * While audio is running a turn glides, so it does not click. Before that there
 * is nothing to hear, and the value applies at once.
 */
export const createSetters = ({ spec: { controls, wires }, nodes, context }: Options) => {
  const inputs = new Map<string, InputBinding>(
    [...nodes].flatMap(([id, node]) =>
      Object.entries(node.inputs).map(([port, input]) => [`${id}.${port}`, input] as const),
    ),
  );

  const apply = (value: number | string) => (input: InputBinding) => {
    if (typeof value === 'number' && context.state === 'running' && input.glide) {
      return input.glide(value, context.currentTime);
    }

    input.set?.(value);
  };

  const wiredTo = (id: string) =>
    wires.filter(([from]) => from === id).map(([, to]) => inputs.get(to)!);

  return new Map(
    controls.flatMap((control) => {
      if (control.kind === 'switch') {
        const { id, options, default: initial = options[0]! } = control;
        const targets = wiredTo(id);

        const set = (index: number) => targets.forEach(apply(options[index]!));
        set(options.indexOf(initial));

        return [[id, set] as const];
      }

      if (control.kind !== 'knob' && control.kind !== 'slider') return [];

      const { id, min, max, default: initial } = control;
      const targets = wiredTo(id);

      const set = (value: number) => {
        const clamped = Math.min(max, Math.max(min, value));
        targets.forEach(apply(clamped));
      };
      set(initial);

      return [[id, set] as const];
    }),
  );
};
