import { patchFile } from '../storage/patch-file.js';
import { packText } from './pack-text.js';

/** What a link says before the patch: after the `#`, no server is told of it. */
export const LINK = '#patch=';

type Linked = Parameters<typeof patchFile>[0] & {
  /** Where the app is. */
  readonly origin: string;
};

/**
 * A link that holds a patch, as its file would be but for the sounds. Built-in
 * modules go by name, as whoever opens it has them; only the others are carried.
 */
export const patchLink = async ({ origin, name, rack, modules }: Linked) => {
  const carried = Object.entries(modules).filter(([source]) => !source.startsWith('builtin:'));
  const { text } = patchFile({ name, rack, modules: Object.fromEntries(carried) });

  return `${origin}/${LINK}${await packText(text)}`;
};
