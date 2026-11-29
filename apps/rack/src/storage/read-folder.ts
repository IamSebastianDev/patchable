import { readModule } from '@patchable/editor';
import type { StoredModule } from './stored-module.js';

const filesIn = async (folder: FileSystemDirectoryHandle) => {
  const files: FileSystemFileHandle[] = [];
  for await (const entry of folder.values()) {
    if (entry.kind === 'file' && entry.name.endsWith('.json')) {
      files.push(entry);
    }
  }

  return files;
};

/**
 * The module files directly in a folder, each known by its file name. A file that
 * cannot be read as a module is named in `skipped`, and the module it last was
 * stays: a half edited file or a merge conflict is not to take it from the rack.
 */
export const readFolder = async (
  folder: FileSystemDirectoryHandle,
  previous: readonly StoredModule[],
) => {
  const read = await Promise.all(
    (await filesIn(folder)).map(async (entry) => {
      const id = `folder:${entry.name}`;
      const file = await entry.getFile();
      const { spec } = readModule(await file.text());
      if (!spec) return { skipped: entry.name, module: previous.find((known) => known.id === id) };

      const module: StoredModule = { id, version: 1, updatedAt: file.lastModified, spec };
      return { skipped: undefined, module };
    }),
  );

  return {
    modules: read
      .flatMap(({ module }) => (module ? [module] : []))
      .toSorted((a, b) => a.spec.name.localeCompare(b.spec.name)),
    skipped: read.flatMap(({ skipped }) => skipped ?? []),
  };
};
