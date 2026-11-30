import * as v from 'valibot';
import type { SoundText } from '@patchable/rack';
import { type KeptRack, PatchFileSchema } from '@patchable/spec';

type Written = {
  readonly name: string;
  readonly rack: KeptRack;
  readonly modules: Readonly<Record<string, string>>;
  readonly sounds?: Readonly<Record<string, SoundText>>;
};

/** A file name that any system takes, made from the name of the patch. */
const slug = (name: string) =>
  name
    .toLowerCase()
    .replaceAll(/[^a-z0-9]+/g, '-')
    .replaceAll(/^-|-$/g, '') || 'patch';

export const patchFile = ({ name, rack, modules, sounds = {} }: Written) => {
  const carried = Object.keys(sounds).length > 0 ? { sounds } : {};
  const file = { patchable: 'patch', version: 2, name, rack, modules, ...carried };

  return { name: `${slug(name)}.patch.json`, text: `${JSON.stringify(file, null, 2)}\n` };
};

const parse = (text: string) => {
  try {
    return v.safeParse(PatchFileSchema, JSON.parse(text));
  } catch {
    return undefined;
  }
};

/**
 * The boundary for patch files: what comes back can be trusted, and nothing comes
 * back for a file that is not a patch.
 */
export const readPatchFile = (text: string) => {
  const read = parse(text);
  if (!read?.success) return undefined;

  const { rack, modules, sounds = {} } = read.output;

  return { rack, modules, sounds };
};
