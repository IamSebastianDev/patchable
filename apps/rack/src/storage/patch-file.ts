import * as v from 'valibot';
import type { SoundText } from '@patchable/rack';
import { type KeptRack, RackSchema } from './rack-schema.js';

const SoundSchema = v.object({ name: v.string(), rate: v.number(), data: v.string() });

/**
 * A patch as a file. It names its modules and does not carry them: whoever opens
 * it has them or goes without. It does carry the sounds they play.
 */
const PatchFileSchema = v.object({
  patchable: v.literal('patch'),
  version: v.literal(2),
  name: v.string(),
  rack: RackSchema,
  // What each module of the rack is called, by its source.
  modules: v.record(v.string(), v.string()),
  // The sounds its samplers play, by what the rack knows them by.
  sounds: v.optional(v.record(v.string(), SoundSchema)),
});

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
