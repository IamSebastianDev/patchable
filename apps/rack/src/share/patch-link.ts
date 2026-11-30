import { patchFile } from '../storage/patch-file.js';
import { packText } from './pack-text.js';

/** What a link says before the patch: after the `#`, no server is told of it. */
export const LINK = '#patch=';

type Linked = Parameters<typeof patchFile>[0] & {
  /** Where the app is. */
  readonly origin: string;
};

/** A link that holds a patch, as its file would be but for the sounds. */
export const patchLink = async ({ origin, name, rack, modules }: Linked) => {
  const { text } = patchFile({ name, rack, modules });

  return `${origin}/${LINK}${await packText(text)}`;
};
