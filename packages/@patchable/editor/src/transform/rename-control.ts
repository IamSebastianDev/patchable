import { IdSchema, type Control, type ModuleSpec } from '@patchable/spec';
import * as v from 'valibot';

type Options = {
  readonly from: string;
  readonly to: string;
};

/**
 * Renames a control along with the wires and normals that use it. A name that is
 * malformed or taken leaves the spec as it was: merging two ids could not be
 * undone by renaming again.
 */
export const renameControl =
  ({ from, to }: Options) =>
  (spec: ModuleSpec) => {
    const taken = spec.controls.some(({ id }) => id === to);
    if (taken || !v.is(IdSchema, to)) return spec;

    const renamed = (name: string) => (name === from ? to : name);
    const rename = (control: Control) => {
      const next = { ...control, id: renamed(control.id) };

      return next.kind === 'jack' && next.normal !== undefined
        ? { ...next, normal: renamed(next.normal) }
        : next;
    };

    return {
      ...spec,
      controls: spec.controls.map(rename),
      wires: spec.wires.map(([a, b]) => [renamed(a), renamed(b)] satisfies [string, string]),
    };
  };
