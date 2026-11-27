import { oscillator, output } from '@patchable/modules';
import type { RackPatch } from '@patchable/rack';
import type { ModuleSpec } from '@patchable/spec';

const jacks = (spec: ModuleSpec, dir: 'in' | 'out') =>
  spec.controls.flatMap((control) =>
    control.kind === 'jack' && control.dir === dir ? [control.id] : [],
  );

type Options = {
  readonly spec: ModuleSpec;
  readonly values?: RackPatch['modules'][number]['values'];
};

/**
 * A small rack for trying a module out: its first two outputs go to the left and
 * right of an output module, and if it has an input, an oscillator feeds it. A
 * module that reaches the speakers itself needs neither.
 */
export const benchPatch = ({ spec, values }: Options): RackPatch => {
  const heard = jacks(spec, 'out')
    .slice(0, 2)
    .map((jack, index) => ({
      from: { module: 'draft', jack },
      to: { module: 'monitor', jack: index === 0 ? 'l' : 'r' },
    }));

  const fed = jacks(spec, 'in')
    .slice(0, 1)
    .map((jack) => ({ from: { module: 'feed', jack: 'out' }, to: { module: 'draft', jack } }));

  return {
    modules: [
      { id: 'draft', spec, ...(values && { values }) },
      { id: 'feed', spec: oscillator },
      { id: 'monitor', spec: output },
    ],
    cables: [...fed, ...heard],
  };
};
