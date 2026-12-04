import { combined, derived, grain } from '@grainular/grains';
import type { PatchFiles, SavedPatch } from '../../src/rack/patch-files.js';

/** Patches kept in memory, remembering what was asked to be opened. */
export const memoryPatches = () => {
  const patches = grain<readonly SavedPatch[]>([]);
  const current = grain<string | undefined>(undefined);
  const unsaved = grain(false);
  const opened: (string | undefined)[] = [];
  const imported: string[] = [];

  const title = derived(
    combined([patches, current]),
    ([all, id]) => all.find((patch) => patch.id === id)?.name ?? 'Unnamed patch',
  );

  const files: PatchFiles = {
    title,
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
    onRename: async (id, name) => {
      patches.update((all) => all.map((patch) => (patch.id === id ? { ...patch, name } : patch)));
    },
    onDelete: async (id) => {
      patches.update((all) => all.filter((patch) => patch.id !== id));
    },
    onFavorite: async (id) => {
      patches.update((all) =>
        all.map((patch) => (patch.id === id ? { ...patch, favorite: !patch.favorite } : patch)),
      );
    },
    text: grain('{ "patchable": "patch" }'),
    onExport: () => ({ name: 'patch.patch.json', text: '{}' }),
    onImport: async (text) => {
      imported.push(text);
      return text === 'nonsense' ? 'That file is not a patch.' : undefined;
    },
  };

  return { files, patches, current, unsaved, opened, imported };
};
