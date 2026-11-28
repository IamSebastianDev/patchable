import { grain } from '@grainular/grains';
import type { PatchFiles, SavedPatch } from '../../src/rack/patch-files.js';

/** Patches kept in memory, remembering what was asked to be opened. */
export const memoryPatches = () => {
  const patches = grain<readonly SavedPatch[]>([]);
  const current = grain<string | undefined>(undefined);
  const unsaved = grain(false);
  const opened: (string | undefined)[] = [];
  const intros: true[] = [];

  const files: PatchFiles = {
    patches,
    current,
    unsaved,
    onSave: async ({ id = `patch${patches().length + 1}`, name }) => {
      patches.update((all) => [...all.filter((patch) => patch.id !== id), { id, name }]);
      current.set(id);
      unsaved.set(false);
    },
    onOpen: (id) => {
      opened.push(id);
      current.set(id);
    },
    onIntro: () => void intros.push(true),
  };

  return { files, patches, current, unsaved, opened, intros };
};
