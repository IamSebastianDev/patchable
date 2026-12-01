import type { ModuleSpec } from '@patchable/spec';

/** A file name that any system takes, made from the name of the module. */
const slug = (name: string) =>
  name
    // An accented letter keeps its letter.
    .normalize('NFD')
    .replaceAll(/\p{M}/gu, '')
    .toLowerCase()
    .replaceAll(/[^a-z0-9]+/g, '-')
    .replaceAll(/^-|-$/g, '') || 'module';

export const moduleFile = (spec: ModuleSpec) => ({
  name: `${slug(spec.name)}.json`,
  text: `${JSON.stringify(spec, null, 2)}\n`,
});
