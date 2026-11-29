import { grain, readonly } from '@grainular/grains';
import { readFolder } from '../storage/read-folder.js';
import { readStored, type StoredModule } from '../storage/stored-module.js';
import { database } from './database.js';

type Linked = {
  readonly handle: FileSystemDirectoryHandle;
  /** The modules as they were last read, which stand while the folder is closed to us. */
  readonly modules: readonly StoredModule[];
};

const access = { mode: 'read' } as const;
const linked = grain<Linked | undefined>(undefined);
/** What there is to say about the last reading, if anything. */
const note = grain('');

const keep = async (next: Linked) => {
  const record = { id: 'folder', ...next };
  await database.put('state', record);
  linked.set(next);
};

const read = async (handle: FileSystemDirectoryHandle) => {
  const previous = linked()?.modules ?? [];
  try {
    const { modules, skipped } = await readFolder(handle, previous);
    await keep({ handle, modules });
    note.set(skipped.length > 0 ? `Not a module: ${skipped.join(', ')}` : '');
  } catch {
    note.set('The folder could not be read. Its modules are as they were.');
  }
};

/** Asks for the folder. Closing the picker links nothing. */
const link = async () => {
  const handle = await showDirectoryPicker({ id: 'modules' }).catch(() => undefined);
  if (handle) await read(handle);
};

/** Reads the folder again. It may ask to be let in, so it needs a click. */
const refresh = async () => {
  const handle = linked()?.handle;
  if (!handle) return;

  if ((await handle.requestPermission(access)) === 'granted') await read(handle);
};

const unlink = async () => {
  await database.remove('state', 'folder');
  linked.set(undefined);
  note.set('');
};

const restore = async () => {
  const record = await database.get('state', 'folder');
  if (typeof record !== 'object' || !record || !('handle' in record)) return;

  const { handle } = record;
  if (!(handle instanceof FileSystemDirectoryHandle)) return;

  const modules = 'modules' in record && Array.isArray(record.modules) ? record.modules : [];
  linked.set({ handle, modules: modules.flatMap(readStored) });
  if ((await handle.queryPermission(access)) === 'granted') await read(handle);
};

/** A folder of module files on this machine, linked to be read from. */
export const folder = { linked: readonly(linked), note: readonly(note), link, refresh, unlink };

// The rack as it was left may refer to a module of the folder, so this comes first.
await restore();
