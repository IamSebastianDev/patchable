import * as v from 'valibot';
import type { SoundText } from '@patchable/rack';
import { type KeptRack, PatchFileSchema } from '@patchable/spec';

type Written = {
  readonly name: string;
  readonly rack: KeptRack;
  readonly modules: Readonly<Record<string, string>>;
  readonly sounds?: Readonly<Record<string, SoundText>>;
  readonly creator?: string | undefined;
  readonly description?: string | undefined;
  readonly tags?: string[] | undefined;
};

/** A file name that any system takes, made from the name of the patch. */
const slug = (name: string) =>
  name
    .toLowerCase()
    .replaceAll(/[^a-z0-9]+/g, '-')
    .replaceAll(/^-|-$/g, '') || 'patch';

export const patchFile = ({ sounds = {}, ...patch }: Written) => {
  const carried = Object.keys(sounds).length > 0 ? { sounds } : {};
  const file = { patchable: 'patch', version: 3, ...patch, ...carried };

  return { name: `${slug(patch.name)}.patch.json`, text: `${JSON.stringify(file, null, 2)}\n` };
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

  return { ...read.output, sounds: read.output.sounds ?? {} };
};
