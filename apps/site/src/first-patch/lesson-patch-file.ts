import type { RackPatch } from '@patchable/rack';
import { standardModules } from '@patchable/modules';
import { screwHeads } from '@patchable/spec';

type Options = {
  readonly name: string;
  readonly patch: RackPatch;
};

/** Studio patch files carry the current settings and cables, with modules named separately. */
export const lessonPatchFile = ({ name, patch }: Options) => {
  const builtIn = new Set(standardModules.map(({ id }) => id));
  const sourceOf = (id: string) => (builtIn.has(id) ? `builtin:${id}` : id);
  const modules = patch.modules.map(
    ({ spec, source = sourceOf(spec.id), values = {}, ...module }) => ({
      ...module,
      source,
      values,
    }),
  );
  const names = Object.fromEntries(
    patch.modules.map(({ spec, source = sourceOf(spec.id) }) => [source, spec.id]),
  );
  const file = {
    patchable: 'patch',
    version: 3,
    name,
    rack: { ...patch, screws: patch.screws ?? screwHeads[0], modules },
    modules: names,
  };
  const slug = name
    .toLowerCase()
    .replaceAll(/[^a-z0-9]+/g, '-')
    .replaceAll(/^-|-$/g, '');

  return {
    name: `${slug}.patch.json`,
    text: `${JSON.stringify(file, null, 2)}\n`,
  };
};
