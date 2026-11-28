import { manifests } from '@patchable/nodes';
import { createValidator, type ModuleSpec, upgradeSpec } from '@patchable/spec';
import * as v from 'valibot';
import { type KeptRack, RackSchema } from './rack-schema.js';

/**
 * A patch as a file. It carries the specs of its modules, by source, so that it
 * opens where some of them are not to be had.
 */
const PatchFileSchema = v.object({
  patchable: v.literal('patch'),
  version: v.literal(1),
  name: v.string(),
  rack: RackSchema,
  modules: v.record(v.string(), v.unknown()),
});

const validate = createValidator(manifests);

type Written = {
  readonly name: string;
  readonly rack: KeptRack;
  readonly modules: Readonly<Record<string, ModuleSpec>>;
};

/** A file name that any system takes, made from the name of the patch. */
const slug = (name: string) =>
  name
    .toLowerCase()
    .replaceAll(/[^a-z0-9]+/g, '-')
    .replaceAll(/^-|-$/g, '') || 'patch';

export const patchFile = ({ name, rack, modules }: Written) => ({
  name: `${slug(name)}.patch.json`,
  text: `${JSON.stringify({ patchable: 'patch', version: 1, name, rack, modules }, null, 2)}\n`,
});

const parse = (text: string) => {
  try {
    return v.safeParse(PatchFileSchema, JSON.parse(text));
  } catch {
    return undefined;
  }
};

/**
 * The boundary for patch files: what comes back can be trusted, and nothing comes
 * back for a file that is not a patch or holds a module that is not one.
 */
export const readPatchFile = (text: string) => {
  const read = parse(text);
  if (!read?.success) return undefined;

  const checked = Object.entries(read.output.modules).map(
    ([source, spec]) => [source, validate(upgradeSpec(spec))] as const,
  );
  const modules = new Map(
    checked.flatMap(([source, result]) => (result.ok ? [[source, result.spec] as const] : [])),
  );

  return modules.size === checked.length ? { rack: read.output.rack, modules } : undefined;
};
