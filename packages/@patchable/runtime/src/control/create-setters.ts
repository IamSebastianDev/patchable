import type { InputBinding, NodeInstance } from '@patchable/nodes/factories';
import { manifests } from '@patchable/nodes';
import { createEndpointResolver, type ModuleSpec } from '@patchable/spec';

type Options = {
  readonly spec: ModuleSpec;
  readonly nodes: ReadonlyMap<string, NodeInstance>;
  readonly context: BaseAudioContext;
  readonly buttons: ReadonlyMap<string, ConstantSourceNode>;
};

/**
 * One setter per knob, slider, switch and button. The first three drive every input
 * they are wired to; a button is a signal of its own, and takes 0 or 1.
 * Knobs and sliders take real units, kept within their range; a switch takes the
 * number of an option, which it gives a `value` input as it is and an `enum` one
 * as the option's name. Each starts at its default.
 *
 * While audio is running a turn glides, so it does not click. Before that there
 * is nothing to hear, and the value applies at once.
 */
export const createSetters = ({ spec, nodes, buttons, context }: Options) => {
  const { controls, wires } = spec;
  const resolve = createEndpointResolver({ spec, manifests });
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
    // A display is wired to as well, but there is nothing in audio to set on it.
    wires.flatMap(([from, to]) => {
      const input = from === id ? inputs.get(to) : undefined;
      return input ? [{ input, numbered: resolve(to)?.type === 'value' }] : [];
    });

  return new Map(
    controls.flatMap((control) => {
      if (control.kind === 'button') {
        const { offset } = buttons.get(control.id)!;
        const set = (value: number) => {
          offset.value = value > 0 ? 1 : 0;
        };

        return [[control.id, set] as const];
      }

      if (control.kind === 'switch') {
        const { id, options, default: initial = options[0]! } = control;
        const targets = wiredTo(id);

        const set = (index: number) =>
          targets.forEach(({ input, numbered }) =>
            numbered ? input.set?.(index) : apply(options[index]!)(input),
          );
        set(options.indexOf(initial));

        return [[id, set] as const];
      }

      if (control.kind !== 'knob' && control.kind !== 'slider') return [];

      const { id, min, max, default: initial } = control;
      const targets = wiredTo(id);

      const set = (value: number) => {
        const clamped = Math.min(max, Math.max(min, value));
        targets.forEach(({ input }) => apply(clamped)(input));
      };
      set(initial);

      return [[id, set] as const];
    }),
  );
};
