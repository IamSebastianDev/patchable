import { combined, derived, type Grain } from '@grainular/grains';
import type { ModuleSpec } from '@patchable/spec';
import type { ControlHost } from './control-host.js';

type Options = {
  readonly spec: Pick<ModuleSpec, 'controls'>;
  readonly glow: (led: string) => Grain<number>;
};

type Lamps = Required<Pick<ControlHost, 'lamp' | 'inside'>>;

/**
 * Binds a module as written, and answers for its lamps: which LEDs sit inside a
 * part, and what each part's is, as lit as `glow` has it.
 */
export const lampsOf = ({ spec: { controls }, glow }: Options): Lamps => {
  const taken = new Set(
    controls.flatMap((control) => ('lamp' in control && control.lamp ? [control.lamp].flat() : [])),
  );

  return {
    inside: ({ id }) => taken.has(id()),
    lamp: ({ lamp }) => {
      const ids = new Set([lamp()].flat());
      const lights = controls
        .filter((control) => control.kind === 'led')
        .filter(({ id }) => ids.has(id));
      if (lights.length === 0) return undefined;

      // The strongest lamp gives the cap its colour. A channel can fade out as
      // another lights, without changing either lamp's ordinary signal wiring.
      const levels = combined(lights.map(({ id }) => glow(id)));
      const strongest = derived(levels, (values) => values.indexOf(Math.max(...values)));

      return {
        glow: derived(levels, (values) => Math.max(...values)),
        color: derived(strongest, (index) => lights[index]!.color),
      };
    },
  };
};
