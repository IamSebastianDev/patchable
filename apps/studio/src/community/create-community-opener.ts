import type { createPatches } from '../storage/create-patches.js';
import { readPatchFile } from '../storage/patch-file.js';

type Sounds = NonNullable<ReturnType<typeof readPatchFile>>['sounds'];

type Options = {
  readonly patches: ReturnType<typeof createPatches>;
  readonly origin: string;
  readonly takeSounds: (sounds: Sounds) => Promise<unknown>;
};

/** Opening again uses the saved copy, including the listener's edits and name. */
export const createCommunityOpener =
  ({ patches, origin, takeSounds }: Options) =>
  async (file: string) => {
    await patches.ready;
    const source = `community:${file}`;
    const copy = patches.patches().find((patch) => patch.source === source);
    if (copy) return copy.id;

    const response = await fetch(new URL(`/downloads/patches/${file}`, origin), {
      credentials: 'omit',
    });
    if (!response.ok) throw new Error('The community patch could not be downloaded.');
    const read = readPatchFile(await response.text());
    if (!read) throw new Error('The downloaded file is not a patch.');
    await takeSounds(read.sounds);
    const { name, rack, modules, creator, description, tags } = read;

    // Keep the full dependency list, even where a definition is not here yet.
    return patches.save({
      name,
      rack,
      modules,
      source,
      ...(creator !== undefined && { creator }),
      ...(description !== undefined && { description }),
      ...(tags !== undefined && { tags }),
    });
  };
