import { grain, readonly } from '@grainular/grains';
import type { ModuleSpec } from '@patchable/spec';
import type { Database } from './open-database.js';
import { readStored, type StoredModule } from './stored-module.js';

const byName = (a: StoredModule, b: StoredModule) => a.spec.name.localeCompare(b.spec.name);

type Saving = {
  /** The module's id, or none for one that is not in the library yet. */
  readonly id: string | undefined;
  readonly spec: ModuleSpec;
};

/** The saved modules: what the database holds, kept in a grain by name. */
export const createLibrary = (database: Database) => {
  const modules = grain<readonly StoredModule[]>([]);

  const keep = (entries: readonly StoredModule[]) => {
    const ids = new Set(entries.map(({ id }) => id));
    modules.update((all) => [...all.filter(({ id }) => !ids.has(id)), ...entries].toSorted(byName));
  };

  const ready = database.all('modules').then((records) => keep(records.flatMap(readStored)));

  /** Writes a module and answers with the id it is kept under. */
  const save = async ({ id = crypto.randomUUID(), spec }: Saving) => {
    const entry = { id, version: 1, updatedAt: Date.now(), spec } as const;
    await database.put('modules', entry);
    keep([entry]);

    return id;
  };

  const remove = async (id: string) => {
    await database.remove('modules', id);
    modules.update((all) => all.filter((module) => module.id !== id));
  };

  return { modules: readonly(modules), ready, save, remove };
};
