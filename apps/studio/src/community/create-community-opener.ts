import type { createPatches } from '../storage/create-patches.js';
import type { readPatchFile } from '../storage/patch-file.js';
import { readPublishedPatch } from './read-published-patch.js';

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

    const read = await readPublishedPatch({ file, origin });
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
