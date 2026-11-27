import type { Cable, Plug } from '@patchable/spec';
import type { PatchModule } from '../patch/rack-patch.js';

type Options = {
  readonly modules: readonly Pick<PatchModule, 'id' | 'spec'>[];
  readonly cables: readonly Cable[];
};

const jacksAt = (modules: Options['modules'], dir: 'in' | 'out') =>
  new Set(
    modules.flatMap(({ id, spec }) =>
      spec.controls.flatMap((control) =>
        control.kind === 'jack' && control.dir === dir ? [`${id}.${control.id}`] : [],
      ),
    ),
  );

const named = ({ module, jack }: Plug) => `${module}.${jack}`;

/**
 * The cables that still have somewhere to go: from an output that exists to an
 * input that exists, one to an input. A module may have changed since it was
 * patched.
 */
export const fittingCables = ({ modules, cables }: Options) => {
  const outputs = jacksAt(modules, 'out');
  const inputs = jacksAt(modules, 'in');

  return cables.filter(
    ({ from, to }, index) =>
      outputs.has(named(from)) &&
      inputs.has(named(to)) &&
      cables.findIndex((other) => named(other.to) === named(to)) === index,
  );
};
